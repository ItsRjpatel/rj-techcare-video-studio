#!/usr/bin/env bash
set -euo pipefail
STUDIO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND_PORT="${BACKEND_PORT:-8765}"
FRONTEND_PORT="${FRONTEND_PORT:-5173}"

echo "Starting RJ TechCare AI Video Studio..."
echo "  Backend:  http://127.0.0.1:${BACKEND_PORT}"
echo "  Frontend: http://127.0.0.1:${FRONTEND_PORT}"

cd "${STUDIO_ROOT}/backend"
python3 -m uvicorn app.main:app --host 127.0.0.1 --port "${BACKEND_PORT}" &
BACK_PID=$!

cd "${STUDIO_ROOT}/frontend"
npm run dev -- --host 127.0.0.1 --port "${FRONTEND_PORT}" &
FRONT_PID=$!

trap 'kill ${BACK_PID} ${FRONT_PID} 2>/dev/null || true' EXIT INT TERM
wait
