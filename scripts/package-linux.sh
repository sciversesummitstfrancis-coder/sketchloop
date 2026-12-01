#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ "$(uname -s):$(uname -m)" != Linux:x86_64 ]]; then
  echo "Build this package on Linux x86-64." >&2
  exit 1
fi

npm run build
stage="$(mktemp -d)"
trap 'rm -rf -- "$stage"' EXIT
app="$stage/Sketchloop"
mkdir -p "$app/.next" "$app/public" dist
# Copy the traced runtime only. Next.js can copy environment files into standalone.
cp .next/standalone/server.js .next/standalone/package.json "$app/"
cp -R .next/standalone/node_modules "$app/"
cp -R .next/standalone/.next/. "$app/.next/"
cp -R .next/static "$app/.next/static"
find public -mindepth 1 -maxdepth 1 ! -name downloads -exec cp -R -t "$app/public" -- {} +
cp "$(command -v node)" "$app/node"
cp scripts/start-linux.sh "$app/Start-Sketchloop.sh"
cp .env.example "$app/.env.example"
node node_modules/electron/install.js
electron="$(node -p 'require("electron")')"
cp -a "$(dirname "$electron")" "$app/desktop-runtime"
cp -a desktop "$app/desktop-runtime/resources/app"
cp scripts/launch-linux.sh "$app/Launch-Sketchloop.sh"
chmod +x "$app/Start-Sketchloop.sh" "$app/Launch-Sketchloop.sh"
tar -czf dist/sketchloop-linux-x64.tar.gz -C "$stage" Sketchloop
if [[ "${1:-}" == --native ]]; then
  bash scripts/package-linux-native.sh "$app" "$PWD/dist"
fi
mkdir -p public/downloads
cp dist/sketchloop-linux-x64.tar.gz public/downloads/
if [[ "${1:-}" == --native ]]; then
  for native in deb rpm; do
    [[ -f "dist/sketchloop-linux-x64.$native" ]] && cp "dist/sketchloop-linux-x64.$native" public/downloads/
  done
fi
