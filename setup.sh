#!/bin/bash
set -e

# ==============================================================================
# AI Therapist - Setup Script
#
# This script sets up the backend for local development.
# Run from the repo root: ./setup.sh
# ==============================================================================

echo "============================================"
echo "  AI Therapist - Setup"
echo "============================================"
echo ""

# ---------------------------------------------------
# 1. Check prerequisites
# ---------------------------------------------------
echo "[1/5] Checking prerequisites..."

if ! command -v uv &> /dev/null; then
    echo "  ERROR: 'uv' is not installed."
    echo "  Install it: curl -LsSf https://astral.sh/uv/install.sh | sh"
    exit 1
fi
echo "  uv .......... OK"

if ! command -v python3 &> /dev/null; then
    echo "  ERROR: python3 is not installed."
    exit 1
fi

PYTHON_VERSION=$(python3 -c 'import sys; print(f"{sys.version_info.major}.{sys.version_info.minor}")')
echo "  python3 ...... OK (v$PYTHON_VERSION)"
echo ""

# ---------------------------------------------------
# 2. Install backend dependencies
# ---------------------------------------------------
echo "[2/5] Installing backend dependencies..."
cd backend
uv sync
echo "  Dependencies installed."
echo ""

# ---------------------------------------------------
# 3. Set up environment file
# ---------------------------------------------------
echo "[3/5] Setting up environment..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "  Created .env from .env.example"
    echo ""
    echo "  *** IMPORTANT: Edit backend/.env and fill in your API keys: ***"
    echo "    - LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET"
    echo "    - OPENAI_API_KEY"
    echo "    - ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID"
    echo "    - DEEPGRAM_API_KEY"
    echo "    - AUTH_SECRET_KEY (change from default)"
    echo ""
else
    echo "  .env already exists, skipping."
fi
echo ""

# ---------------------------------------------------
# 4. Run database migrations
# ---------------------------------------------------
echo "[4/5] Setting up database..."
uv run alembic upgrade head
echo "  Database ready."
echo ""

# ---------------------------------------------------
# 5. Summary
# ---------------------------------------------------
echo "[5/5] Setup complete!"
echo ""
echo "============================================"
echo "  How to run"
echo "============================================"
echo ""
echo "  Option A: Run both servers with one command:"
echo "    cd backend && chmod +x start_servers.sh && ./start_servers.sh"
echo ""
echo "  Option B: Run servers separately (2 terminals):"
echo "    Terminal 1 (API):   cd backend && uv run uvicorn api.app:app --host 0.0.0.0 --port 8000 --reload"
echo "    Terminal 2 (Agent): cd backend && uv run python main.py dev"
echo ""
echo "  Option C: Docker:"
echo "    docker build -t ai-therapist ."
echo "    docker run --env-file backend/.env -p 8000:8000 -p 8081:8081 ai-therapist"
echo ""
echo "  API docs: http://localhost:8000/docs"
echo "============================================"
