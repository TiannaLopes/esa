#!/usr/bin/env sh
# Build the web version for a host that serves it from an unknown sub-folder
# (a private preview link). Output: .output/public
set -e
rm -rf .output
HASH_ROUTER=1 NUXT_APP_BASE_URL=./ npx nuxt generate
rm -f .output/public/200.html .output/public/404.html
