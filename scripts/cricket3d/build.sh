#!/bin/sh
# Builds kids/js/cricket3d.js from scripts/cricket3d/cricket3d.src.js and three.js (MIT licence).
# Usage: scripts/cricket3d/build.sh DIR   where DIR has "npm install three@0.188.0 esbuild" done in it.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); NM=${1:?give the folder that has node_modules/three and esbuild}
BANNER="/* Cricket Match 3D for oceanofwisdom.site. Includes three.js (https://threejs.org), MIT licence, Copyright (c) 2010-2026 three.js authors. See /kids/js/three-LICENSE.txt */"
cp "$HERE/cricket3d.src.js" "$NM/cricket3d.src.js"
cd "$NM" && npx esbuild cricket3d.src.js --bundle --minify --format=iife --target=es2017 --legal-comments=none --banner:js="$BANNER" --outfile="$HERE/../../kids/js/cricket3d.js"
