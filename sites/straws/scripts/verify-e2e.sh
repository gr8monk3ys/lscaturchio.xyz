#!/bin/sh
# Serve the built site and drive it end to end (run `npm run build` first).
# verify-3d.js runs even when verify.js fails, so one run reports everything.
python3 -m http.server 8317 --bind 127.0.0.1 --directory dist >/dev/null 2>&1 &
server=$!
trap 'kill $server' EXIT
sleep 1
status=0
node scripts/verify.js || status=1
node scripts/verify-3d.js || status=1
exit $status
