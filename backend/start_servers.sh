#!/bin/bash
set -e

# ==============================================================================
# AI Therapist - Start all backend servers
# Starts: FastAPI API server + LiveKit Agent server
# ==============================================================================

# Detect if running in Docker or locally
if [ -d "/app" ] && [ -f "/app/main.py" ]; then
    MAIN_SCRIPT="/app/main.py"
    PYTHON_CMD="python"
    UVICORN_CMD="uvicorn"
    WORK_DIR="/app"
    export PYTHONPATH="/app:$PYTHONPATH"
elif [ -f "main.py" ]; then
    MAIN_SCRIPT="main.py"
    WORK_DIR="$(pwd)"
    if command -v uv &> /dev/null; then
        PYTHON_CMD="uv run python"
        UVICORN_CMD="uv run uvicorn"
    else
        PYTHON_CMD="python"
        UVICORN_CMD="uvicorn"
    fi
    export PYTHONPATH="$WORK_DIR:$PYTHONPATH"
else
    echo "Error: Cannot find main.py. Run this from the backend/ directory."
    exit 1
fi

# Cleanup background processes on exit
cleanup() {
    echo "Cleaning up..."
    if [ -n "$AGENT_PID" ] && kill -0 "$AGENT_PID" 2>/dev/null; then
        echo "Stopping LiveKit agent (PID: $AGENT_PID)..."
        kill "$AGENT_PID" 2>/dev/null
        wait "$AGENT_PID" 2>/dev/null || true
    fi
    echo "Cleanup complete."
}

trap cleanup EXIT INT TERM

# Run database migrations
echo "Running database migrations..."
cd "$WORK_DIR"
if command -v uv &> /dev/null && [ ! -d "/app" ]; then
    uv run alembic upgrade head
else
    alembic upgrade head
fi

# Start LiveKit agent server in background
echo "Starting LiveKit agent server..."
cd "$WORK_DIR"
$PYTHON_CMD $MAIN_SCRIPT start &
AGENT_PID=$!

sleep 2

if ! kill -0 "$AGENT_PID" 2>/dev/null; then
    echo "Error: LiveKit agent failed to start"
    exit 1
fi

echo "LiveKit agent started (PID: $AGENT_PID)"

# Start FastAPI server in foreground
echo "Starting FastAPI server on port 8000..."
cd "$WORK_DIR"
$UVICORN_CMD api.app:app \
    --host 0.0.0.0 \
    --port 8000 \
    --timeout-keep-alive 120
