# UMSA Garment: membuat logo & ikon aplikasi dari logo pemilik (src/umsa-logo-sumber.jpg, latar putih).
#   logo-umsa.png            → logo latar transparan (login, menu samping, kop bawaan)
#   icon-192/512.png, apple-touch-icon.png (180) → logo utuh di atas putih
#   icon-maskable-192/512.png → logo diperkecil (aman dipotong bulat/kotak oleh HP)
#   favicon-32.png, favicon.ico, src/ikon-16.png → tanda "A + jarum emas" (logo utuh tidak terbaca di 16–32 px)
#   kartu-wa.jpg (1200×630)  → gambar kartu link WhatsApp
# Jalankan bila logo berubah: python3 scripts/buat-aset-umsa.py  (butuh Pillow)
import os, struct, io
from PIL import Image, ImageChops
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
src = Image.open(os.path.join(R, 'src', 'umsa-logo-sumber.jpg')).convert('RGB')

def transparan(im):
    """Putih → tembus pandang dengan tepi halus; warna asli logo dipertahankan."""
    im = im.convert('RGB'); px = im.load(); w, h = im.size
    out = Image.new('RGBA', (w, h)); po = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]; mn = min(r, g, b)
            a = max(0.0, min(1.0, (245 - mn) / 60.0))
            if a <= 0: po[x, y] = (255, 255, 255, 0); continue
            # kembalikan warna asli sebelum dicampur putih
            f = lambda c: int(max(0, min(255, round((c - 255 * (1 - a)) / a))))
            po[x, y] = (f(r), f(g), f(b), int(round(a * 255)))
    return out.crop(out.getbbox())

logo = transparan(src)
# Untuk layar cukup lebar 640 px (tajam di layar HP/komputer resolusi tinggi), file kecil agar login cepat
logo.resize((640, int(logo.height * 640 / logo.width)), Image.LANCZOS).save(os.path.join(R, 'logo-umsa.png'), optimize=True)

def di_atas(latar, gambar, S, skala):
    kanvas = Image.new('RGBA', (S, S), latar)
    lw = int(S * skala); lh = int(gambar.height * lw / gambar.width)
    if lh > S * skala: lh = int(S * skala); lw = int(gambar.width * lh / gambar.height)
    g = gambar.resize((lw, lh), Image.LANCZOS)
    kanvas.alpha_composite(g, ((S - lw) // 2, (S - lh) // 2))
    return kanvas

PUTIH = (255, 255, 255, 255)
for nama, S, sk in [('icon-192.png', 192, 0.86), ('icon-512.png', 512, 0.86), ('apple-touch-icon.png', 180, 0.86),
                    ('icon-maskable-192.png', 192, 0.68), ('icon-maskable-512.png', 512, 0.68)]:
    di_atas(PUTIH, logo, S, sk).convert('RGB').save(os.path.join(R, nama), optimize=True)

# Tanda kecil: huruf "A" + jarum emas (bagian kanan logo), dipotong dari gambar sumber
w, h = src.size
tanda = transparan(src.crop((int(w * 0.69), int(h * 0.12), int(w * 0.885), int(h * 0.72))))
def kecil(S):
    return di_atas(PUTIH, tanda, S, 0.94)
kecil(32).save(os.path.join(R, 'favicon-32.png'), optimize=True)
kecil(16).save(os.path.join(R, 'src', 'ikon-16.png'), optimize=True)
# favicon.ico berisi PNG 16 & 32
gambar_ico = []
for S in (16, 32):
    b = io.BytesIO(); kecil(S).save(b, 'PNG'); gambar_ico.append((S, b.getvalue()))
head = struct.pack('<HHH', 0, 1, len(gambar_ico)); off = 6 + 16 * len(gambar_ico); ent = b''; data = b''
for S, d in gambar_ico:
    ent += struct.pack('<BBBBHHII', S, S, 0, 0, 1, 32, len(d), off + len(data)); data += d
open(os.path.join(R, 'favicon.ico'), 'wb').write(head + ent + data)

# Kartu WhatsApp 1200×630: logo di zona tengah 630 px (tetap utuh bila dipotong kotak)
kartu = Image.new('RGBA', (1200, 630), PUTIH)
lw = 600; lh = int(logo.height * lw / logo.width)
kartu.alpha_composite(logo.resize((lw, lh), Image.LANCZOS), ((1200 - lw) // 2, (630 - lh) // 2))
kartu.convert('RGB').save(os.path.join(R, 'kartu-wa.jpg'), quality=88, optimize=True)
print('logo', logo.size, '· ikon & kartu WA dibuat')
