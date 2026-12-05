#!/bin/bash
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null; then
  echo 'Install Node.js 24 LTS, then open this file again.'
  read -r -p 'Press Enter to close.'
  exit 1
fi
node -e 'const [a,b]=process.versions.node.split(".").map(Number);if(a<22||(a===22&&b<13)){console.error("Node.js 22.13 or newer required. Node.js 24 LTS recommended.");process.exit(1)}' || exit 1
npm ci || exit 1
npm run build || exit 1
npm run seed || exit 1
(sleep 2; open http://localhost:3000) &
npm start
