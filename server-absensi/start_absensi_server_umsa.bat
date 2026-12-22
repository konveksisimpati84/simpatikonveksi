@echo off
title Server Absensi UMSA Garment
REM [UMSA] Menyalakan server absensi finger UMSA (data dikirim ke database UMSA, bukan Simpati)
cd /d "%~dp0"
if not exist node_modules (
  echo Memasang program pendukung pertama kali, perlu internet...
  call npm install --omit=dev --no-audit --no-fund
)
node backend_terpadu_absensi_konveksi.js
pause
