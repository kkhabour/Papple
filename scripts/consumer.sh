#!/bin/sh
set -eu
npm run build:lib
mkdir -p .tmp/consumer
cp tests/consumer/* .tmp/consumer/
npm pack ./packages/ui --pack-destination .tmp/consumer --silent
cd .tmp/consumer
npm install --ignore-scripts --no-audit --no-fund --package-lock=false
../../node_modules/.bin/tsc --ignoreConfig --noEmit --strict --skipLibCheck --jsx react-jsx --target es2022 --module esnext --moduleResolution bundler --noUncheckedSideEffectImports false index.tsx
../../node_modules/.bin/vite build
