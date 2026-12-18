#!/bin/sh
set -eu
npm run build:lib
mkdir -p .tmp/consumer
cp tests/consumer/* .tmp/consumer/
npm pack ./packages/ui --pack-destination .tmp/consumer --silent
cd .tmp/consumer
# The local tarball can change without a version bump. Remove the installed
# copy before re-resolving and compare its actual payload before benchmarking.
set -- --ignore-scripts --no-audit --no-fund --package-lock=false --prefer-offline
if test -d node_modules/papple-ui; then
  npm uninstall "$@" --no-save papple-ui
fi
npm install "$@"
cmp ../../packages/ui/styles.css node_modules/papple-ui/styles.css
diff -qr ../../packages/ui/lib node_modules/papple-ui/lib
../../node_modules/.bin/tsc --ignoreConfig --noEmit --strict --skipLibCheck --jsx react-jsx --target es2022 --module esnext --moduleResolution bundler --noUncheckedSideEffectImports false index.tsx
../../node_modules/.bin/vite build
git rev-parse HEAD > build-head
git status --porcelain > build-dirty
