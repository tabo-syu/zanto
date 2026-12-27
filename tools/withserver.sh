#!/bin/bash
# runs a command with the project served on port 8123 for exactly as long as the command takes (uses a server that is already there)
cd "$(dirname "$0")/.."; P=${PORT:-8123}; if ! (exec 3<>/dev/tcp/127.0.0.1/$P) 2>/dev/null; then node tools/serve.js $P >/dev/null 2>&1 & S=$!; sleep .6; fi; "$@"; R=$?; [ -n "$S" ] && kill $S 2>/dev/null; exit $R
