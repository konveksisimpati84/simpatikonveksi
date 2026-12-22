#!/usr/bin/env bash
# Pasang pustaka yang dipakai index.html (versi sama dengan CDN di src/index.template.html) ke scripts/uji/.libs
# Diambil dari npm karena CDN jsdelivr sering diblokir di lingkungan uji.
set -e
cd "$(dirname "$0")"
mkdir -p .libs && cd .libs
[ -f package.json ] || echo '{"name":"uji-libs","private":true}' > package.json
npm install --no-audit --no-fund react@18.3.1 react-dom@18.3.1 @supabase/supabase-js@2.117.3 qrcode-generator@1.4.4 >/dev/null
echo "Pustaka siap di scripts/uji/.libs"
