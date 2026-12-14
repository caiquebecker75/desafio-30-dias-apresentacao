#!/bin/bash
# Atualiza a cópia do app que roda dentro da apresentação. Antes: npm run build:demo no projeto do app.
set -e
A="$(cd "$(dirname "$0")/../../desafio-30-dias-dpa" && pwd)"; R="$(cd "$(dirname "$0")/.." && pwd)"
rm -rf "$R/app"; cp -R "$A/dist-demo" "$R/app"; rm -f "$R/app/sw.js" "$R/app/manifest.webmanifest"
cp "$R/src/cabine.js" "$R/app/cabine.js"
python3 - "$R/app" <<'P'
import sys,re
for f in ("index.html","painel.html"):
    p=sys.argv[1]+"/"+f; s=open(p).read(); s=re.sub(r'\s*<link rel="manifest"[^>]*>','',s)
    topo='<style>:root{--topo:56px!important;--base:20px!important}</style>' if f=="index.html" else ''
    s=s.replace('<meta charset="utf-8" />','<meta charset="utf-8" /><script src="./cabine.js"></script>',1).replace('</head>',topo+'</head>'); open(p,"w").write(s)
P
cd "$A" && APP_DIR="$A" npx vite build --config "$R/fonte/lib.config.mjs" 2>&1 | tail -2
