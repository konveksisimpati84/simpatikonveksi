#!/usr/bin/env bash
# [UMSA] Membuat zip deploy Netlify yang LENGKAP (14 file, sama seperti isi situs UMSA Garment). Netlify Drop mengganti SELURUH situs,
# jadi zip yang hanya berisi index.html + sw.js akan menghapus ikon, manifest, _redirects, netlify.toml & kartu-wa.jpg.
# Pakai: bash scripts/buat-zip-deploy.sh   → umsa-deploy-<versi>.zip di folder utama
set -euo pipefail
cd "$(dirname "$0")/.."
FILES=(index.html sw.js _redirects netlify.toml manifest.webmanifest favicon.ico favicon-32.png apple-touch-icon.png
  icon-192.png icon-512.png icon-maskable-192.png icon-maskable-512.png kartu-wa.jpg logo-umsa.png)
for f in "${FILES[@]}"; do [ -s "$f" ] || { echo "GAGAL: file $f tidak ada / kosong"; exit 1; }; done
VERSI=$(grep -o 'v20[0-9][0-9]\.[0-9][0-9]\.[0-9][0-9]-[0-9]*' index.html | head -1)
[ -n "$VERSI" ] || { echo "GAGAL: versi tidak ditemukan di index.html"; exit 1; }
grep -q "rwxfupwpbrzzjqutdexx.supabase.co" index.html || { echo "GAGAL: index.html tidak tersambung ke database UMSA"; exit 1; }
# Alamat Simpati hanya boleh ada 1x: sumber baca (GET) fitur "Salin dari Simpati". Lebih dari itu = salah sambung.
[ "$(grep -o "rnmbsjntfdamuhkejpxx" index.html | wc -l)" -le 1 ] || { echo "GAGAL: index.html memuat alamat database Simpati lebih dari 1x"; exit 1; }
ZIP="umsa-deploy-$VERSI.zip"
rm -f "$ZIP"
zip -q -X "$ZIP" "${FILES[@]}"
N=$(unzip -Z1 "$ZIP" | wc -l)
[ "$N" -eq "${#FILES[@]}" ] || { echo "GAGAL: isi zip $N file, seharusnya ${#FILES[@]}"; exit 1; }
echo "OK: $ZIP berisi $N file ($VERSI)"
