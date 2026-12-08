#!/usr/bin/env sh
set -e
cd "$(dirname "$0")"

if command -v node >/dev/null 2>&1; then
  ( command -v xdg-open >/dev/null 2>&1 && xdg-open http://127.0.0.1:8765/ ) \
    || ( command -v open >/dev/null 2>&1 && open http://127.0.0.1:8765/ ) || true
  exec node scripts/serve.js
fi

if command -v python3 >/dev/null 2>&1; then
  ( command -v xdg-open >/dev/null 2>&1 && xdg-open http://127.0.0.1:8765/ ) \
    || ( command -v open >/dev/null 2>&1 && open http://127.0.0.1:8765/ ) || true
  exec python3 -m http.server 8765 --bind 127.0.0.1
fi

echo "Node and Python not found; opening lianji.html"
( command -v xdg-open >/dev/null 2>&1 && xdg-open lianji.html ) \
  || ( command -v open >/dev/null 2>&1 && open lianji.html ) || true
