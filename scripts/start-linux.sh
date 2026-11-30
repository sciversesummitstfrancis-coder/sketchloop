#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

export HOSTNAME=127.0.0.1
export PORT="${PORT:-3131}"
state="${XDG_DATA_HOME:-$HOME/.local/share}/sketchloop"
mkdir -p "$state"
export DB_PATH="${DB_PATH:-$state/lessons.sqlite}"
echo "Sketchloop: http://127.0.0.1:$PORT/"
exec ./node --env-file-if-exists="$state/.env" server.js
