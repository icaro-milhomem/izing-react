#!/bin/bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT/frontend-react"
exec "$ROOT/frontend-react/node_modules/.bin/serve" -s dist -l "tcp://127.0.0.1:${FRONTEND_PORT:-4444}"
