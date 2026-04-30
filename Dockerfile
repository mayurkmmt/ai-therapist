# ==============================================================================
# AI Therapist - Dockerfile
# Place at repo root. Builds and runs the backend (FastAPI + LiveKit Agent).
# Frontend can add its own Dockerfile inside the frontend/ folder if needed.
# ==============================================================================

# ---- Stage 1: Build ----
FROM ghcr.io/astral-sh/uv:python3.13-bookworm-slim AS builder
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy
ENV UV_PYTHON_DOWNLOADS=0

WORKDIR /app

# Install dependencies first (cache-friendly)
RUN --mount=type=cache,target=/root/.cache/uv \
    --mount=type=bind,source=backend/uv.lock,target=uv.lock \
    --mount=type=bind,source=backend/pyproject.toml,target=pyproject.toml \
    uv sync --locked --no-install-project --no-dev

# Copy backend source
COPY backend/ /app/
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --locked --no-dev


# ---- Stage 2: Runtime ----
FROM python:3.13-slim-bookworm

COPY --from=builder --chown=app:app /app /app

WORKDIR /app

ENV PATH="/app/.venv/bin:$PATH"
ENV PYTHONPATH="/app"

# Make startup script executable
RUN chmod +x /app/start_servers.sh

# FastAPI on 8000, LiveKit agent on 8081
EXPOSE 8000 8081

CMD ["/app/start_servers.sh"]
