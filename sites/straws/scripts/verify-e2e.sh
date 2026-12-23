#!/bin/sh
# Serve the built site and drive it end to end (run `npm run build` first).
# With no argument, both the site's checks and the 3D table's run. CI passes
# one script at a time, so they run side by side.
python3 -m http.server 8317 --bind 127.0.0.1 --directory dist >/dev/null 2>&1 &
server=$!
trap 'kill $server' EXIT
sleep 1
status=0
for script in ${1:-scripts/verify.js scripts/verify-3d.js}; do
  node "$script" || status=1
done
exit $status
