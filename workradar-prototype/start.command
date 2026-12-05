#!/bin/bash
# Double-click to run the WorkRadar prototype at http://localhost:5173
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.nvm/versions/node/$(ls $HOME/.nvm/versions/node 2>/dev/null | tail -1)/bin:$PATH"
if command -v node >/dev/null 2>&1; then
  node server.js
else
  echo "Node not found, using Python instead..."
  (sleep 1; open http://localhost:5173) &
  python3 -m http.server 5173
fi
