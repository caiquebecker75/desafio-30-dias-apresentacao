#!/bin/bash
# Gera assets/lib/aparelhos.js (iPhone e MacBook em 3D). Primeira vez: npm install nesta pasta.
cd "$(dirname "$0")" && npx esbuild aparelhos.js --bundle --minify --format=iife --target=es2022 --outfile=../../assets/lib/aparelhos.js
