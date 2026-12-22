// [UMSA] Membuat 1 file pemasang untuk HP Android (Termux): pasang-absensi-umsa.sh
// Folder & tombol sendiri (~/absensi-umsa, "Ambil Absensi UMSA"), jadi tidak menimpa server Simpati bila ada di HP yang sama.
// Isinya: program server absensi + package.json (base64) + tombol widget "Ambil Data Absensi" (mode --sesekali).
// Pakai: node scripts/buat-paket-android.cjs [folder-tujuan]   (bawaan: kirim/)
const fs = require('fs'); const path = require('path');
const akar = path.join(__dirname, '..');
const tujuan = path.resolve(process.argv[2] || path.join(akar, 'kirim'));
const server = fs.readFileSync(path.join(akar, 'server-absensi', 'backend_terpadu_absensi_konveksi.js'));
const paket = JSON.parse(fs.readFileSync(path.join(akar, 'server-absensi', 'package.json'), 'utf8'));
const b64 = (buf) => Buffer.from(buf).toString('base64').replace(/(.{76})/g, '$1\n');

const isi = `#!/data/data/com.termux/files/usr/bin/bash
# [UMSA] Pemasang Server Absensi Finger UMSA Garment untuk HP Android (Termux) — versi server ${paket.version}
# Scan dikirim ke database UMSA. Tidak menyentuh server Simpati (~/absensi) bila ada di HP ini.
# Cara pakai (di Termux):  bash ~/storage/downloads/pasang-absensi-umsa.sh
# Aman dijalankan ulang (untuk memperbarui): absensi_logs.json tidak disentuh, file server lama dicadangkan.
set -e
TUJUAN="$HOME/absensi-umsa"

echo "[1/4] Memasang Node.js ..."
if command -v node >/dev/null 2>&1 && [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 18 ]; then
  echo "      Node.js $(node -v) sudah ada"
else
  pkg install -y nodejs-lts
fi

echo "[2/4] Menyalin program server ke $TUJUAN ..."
mkdir -p "$TUJUAN"
if [ -f "$TUJUAN/backend_terpadu_absensi_konveksi.js" ]; then
  cp "$TUJUAN/backend_terpadu_absensi_konveksi.js" "$TUJUAN/backend_terpadu_absensi_konveksi.lama.js"
fi
base64 -d > "$TUJUAN/backend_terpadu_absensi_konveksi.js" <<'__SERVER__'
${b64(server)}
__SERVER__
base64 -d > "$TUJUAN/package.json" <<'__PAKET__'
${b64(JSON.stringify(paket, null, 2) + '\n')}
__PAKET__

echo "[3/4] npm install ..."
cd "$TUJUAN"
npm install --omit=dev --no-audit --no-fund --loglevel=error

echo "[4/4] Membuat tombol widget \\"Ambil Absensi UMSA\\" ..."
mkdir -p "$HOME/.shortcuts"
cat > "$HOME/.shortcuts/Ambil Absensi UMSA" <<'__TOMBOL__'
#!/data/data/com.termux/files/usr/bin/bash
# Tombol widget: ambil data dari mesin finger lalu berhenti sendiri setelah terkirim ke cloud
termux-wake-lock 2>/dev/null || true
cd "$HOME/absensi-umsa" && node backend_terpadu_absensi_konveksi.js --sesekali
termux-wake-unlock 2>/dev/null || true
echo ""
echo "Tekan Enter untuk menutup."
read -r _ || true
__TOMBOL__
chmod 700 "$HOME/.shortcuts"
chmod 700 "$HOME/.shortcuts/Ambil Absensi UMSA"

echo ""
echo "✅ Pemasangan selesai — server absensi UMSA (server ${paket.version})."
echo "Langkah berikut: atur baterai Termux (Tidak dibatasi) & pasang widget Termux:Widget di layar utama."
`;
fs.mkdirSync(tujuan, { recursive: true });
const file = path.join(tujuan, 'pasang-absensi-umsa.sh');
fs.writeFileSync(file, isi.replace(/\r\n/g, '\n'), { mode: 0o755 });
console.log('Dibuat: ' + file);
