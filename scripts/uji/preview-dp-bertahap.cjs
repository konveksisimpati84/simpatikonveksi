// Preview: DP bertahap di Sales Order (DP 1 sebelum produksi, DP 2 sebelum kirim, dst).
// Form SO, Detail SO (kasir), link customer (HP), pesan WA. Layar asli aplikasi + bagian BARU. Data contoh. Belum dikerjakan.
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-dp-bertahap'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const T = (d) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const TOKEN = 'SOL-5a3c9e10b2d47f6681ce';
const dasar = (extra) => ({ id: 'SO-s1', nomor: `SO-${YYMM}-0001`, tanggal: T(4), deadline: '2027-01-20', pemesan: 'Andris (contoh)', clientId: 'C1', instansi: 'AMM Sepanjang (contoh)', marketing: 'Rina (contoh)', hpCustomer: '0800-0000-0000',
  items: [{ id: 'a', tipe: 'satuan', jenis: 'Bawahan Kemeja HW', sizes: [...sz({ S: 5, M: 5, L: 5 }, 10000), ...sz({ XL: 10 }, 40000)] },
    { id: 'b', tipe: 'paket', judul: 'Setelan Olah Raga', satuan: 'setel', jumlahSetel: 30, hargaSetelManual: false, isi: [{ id: 'i1', jenis: 'Kaos Olahraga', perSetel: 1, harga: 15000, sizes: sz({ S: 10, M: 10, L: 10 }, 0) }, { id: 'i2', jenis: 'Training Olahraga', perSetel: 1, harga: 20000, sizes: sz({ S: 10, M: 10, L: 10 }, 0) }] }],
  dpMode: 'persen', dpPersen: 30, shareToken: TOKEN, disetujuiAt: iso, disetujuiOleh: 'Admin', riwayat: [{ at: iso, oleh: 'Admin', aksi: 'Dibuat' }], isDeleted: false, _syncUpdatedAt: iso, ...extra });
const templates = { companyName: 'Simpati Konveksi', paymentBank1: 'BANK CONTOH', paymentBank1No: '000 000 0000', paymentBank1Name: 'Simpati Konveksi', companyContact: 'WA admin (contoh)' };
const data = (so) => ({ accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }], clients: [{ id: 'C1', name: 'Andris (contoh)', clientDpPayments: [] }], templates, salesOrders: [so], soBukti: [], _timestamps: { salesOrders: iso, soBukti: iso, clients: iso } });
const BARU = 'outline:2.5px dashed #3b82f6;outline-offset:2px;';
const TAG = '<span style="background:#2563eb;color:#fff;font:800 10px Inter,sans-serif;padding:1px 7px;border-radius:5px;margin-left:6px;vertical-align:middle">BARU</span>';
const foto = async (p, nama) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 82 }); };
const keSO = (p) => p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith('Sales Order')).click());
// tabel tahap DP (dipakai di beberapa layar)
const tahapHtml = (mode) => {
  const st = (s) => s === 'ok' ? '<span style="background:#dcfce7;color:#166534;border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:800">✅ Diterima</span>'
    : s === 'tagih' ? '<span style="background:#fef3c7;color:#92400e;border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:800">⏳ Sedang ditagih</span>'
    : '<span style="background:#f1f5f9;color:#64748b;border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:700">Belum waktunya</span>';
  const td = 'padding:8px 10px;border-top:1px solid #e5e7eb';
  const r = (n, ps, rp, kapan, s) => `<tr><td style="${td};font-weight:800">DP ${n}</td><td style="${td}">${ps}</td><td style="${td};text-align:right;font-weight:800">${rp}</td><td style="${td}">${kapan}</td><td style="${td}">${st(s)}</td></tr>`;
  const a = mode === 'form' ? ['-', '-'] : ['ok', mode === 'tagih' ? 'tagih' : '-'];
  return `<table style="width:100%;border-collapse:collapse;font:13.5px Inter,sans-serif;margin-top:8px"><thead><tr style="background:#f8fafc;color:#64748b;font-size:11.5px;text-align:left"><th style="padding:7px 10px">Tahap</th><th style="padding:7px 10px">Persen</th><th style="padding:7px 10px;text-align:right">Nominal</th><th style="padding:7px 10px">Ditagih</th><th style="padding:7px 10px">${mode === 'form' ? '' : 'Status'}</th></tr></thead><tbody>
    ${r(1, '30%', 'Rp 480.000', '<b>Sebelum produksi</b>', a[0])}${r(2, '30%', 'Rp 480.000', 'Sebelum kirim', a[1])}</tbody></table>`;
};

(async () => {
  // 1. Form SO: pilih DP bertahap
  { const { b, p } = await buka({ data: data(dasar({ status: 'draf', shareToken: '', disetujuiAt: '' })), dpr: 2, viewport: { width: 1366, height: 900 } });
    await keSO(p); await p.waitForTimeout(600); await p.click(`[data-so-baris="SO-${YYMM}-0001"]`); await p.waitForTimeout(500);
    await p.click('[data-so-ubah]'); await p.waitForTimeout(600);
    await p.evaluate(([BARU, TAG, tabel]) => {
      const kartu = document.querySelector('[data-so-dp="kosong"]').closest('.p-4');
      const baris = kartu.querySelector('[data-so-dp="kosong"]').parentElement;
      baris.querySelectorAll('button').forEach(x => { x.className = x.className.replace(/bg-blue-600|text-white|border-blue-600/g, '') + ' bg-white text-gray-600'; });
      baris.insertAdjacentHTML('beforeend', `<span style="background:#2563eb;color:#fff;border-radius:999px;padding:8px 14px;font:800 13.5px Inter,sans-serif;${BARU}">🪜 Bertahap${TAG}</span>`);
      const hasil = kartu.querySelector('p'); if (hasil) hasil.remove();
      kartu.insertAdjacentHTML('beforeend', `<div style="background:#fff;border:1px solid #bfdbfe;border-radius:10px;padding:10px 12px;margin-top:12px;${BARU}">
        <div style="font:800 14px Inter,sans-serif;color:#1e3a8a">Tahap DP ${TAG}</div>${tabel}
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;font:13px Inter,sans-serif"><span style="color:#1d4ed8;font-weight:700">＋ Tambah tahap (DP 3…)</span><span>Total DP <b>Rp 960.000</b> (60%) · sisa <b>Rp 640.000</b> ditagih lewat invoice</span></div>
        <div style="font:12px Inter,sans-serif;color:#64748b;margin-top:6px">Pilihan “Ditagih”: Sebelum produksi (DP 1, wajib) · Sebelum kirim · Tanggal tertentu. Produksi mulai setelah DP 1 diterima.</div></div>`);
      kartu.scrollIntoView({ block: 'center' });
    }, [BARU, TAG, tahapHtml('form')]);
    await foto(p, '1-form-so-dp-bertahap'); await b.close(); }

  // 2. Detail SO (kasir): DP 1 diterima, DP 2 ditagih
  const so2 = dasar({ status: 'produksi', dpDiterima: 480000, dpKeputusan: [{ id: 'k1', status: 'diterima', nominal: 480000, tanggal: T(15), metode: 'Transfer', oleh: 'Admin', at: iso }] });
  { const { b, p } = await buka({ data: data(so2), dpr: 2, viewport: { width: 1366, height: 900 } });
    await keSO(p); await p.waitForTimeout(600); await p.click(`[data-so-baris="SO-${YYMM}-0001"]`); await p.waitForTimeout(600);
    await p.evaluate(([BARU, TAG, tabel]) => {
      const k = document.querySelector('[data-so-cek-dp]') || [...document.querySelectorAll('b,h3,div,span')].find(x => x.children.length === 0 && /DP & bukti transfer/.test(x.textContent)).closest('.p-4');
      k.insertAdjacentHTML('afterbegin', `<div style="background:#fff;border:1px solid #bfdbfe;border-radius:10px;padding:10px 12px;margin-bottom:12px;${BARU}">
        <div style="display:flex;justify-content:space-between;align-items:center"><b style="font:800 15px Inter,sans-serif;color:#1e3a8a">🪜 DP bertahap ${TAG}</b><span style="font:13px Inter,sans-serif">Diterima <b style="color:#047857">Rp 480.000</b> dari Rp 960.000</span></div>${tabel}
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><span style="background:#16a34a;color:#fff;border-radius:8px;padding:8px 13px;font:800 13px Inter,sans-serif">📲 Tagih DP 2 lewat WA</span><span style="border:1px solid #cbd5e1;border-radius:8px;padding:8px 13px;font:700 13px Inter,sans-serif;color:#334155">Salin pesan</span>
        <span style="font:12px Inter,sans-serif;color:#64748b;align-self:center">Link customer otomatis menampilkan DP 2 + tempat upload bukti.</span></div></div>`);
      k.scrollIntoView({ block: 'start' }); window.scrollBy(0, -80);
    }, [BARU, TAG, tahapHtml('tagih')]);
    await foto(p, '2-detail-so-tagih-dp2'); await b.close(); }

  // 3. Link customer (HP): DP 1 lunas, DP 2 ditagih + upload
  { const so3 = dasar({ status: 'tungguDp', dpDiterima: 480000, dpKeputusan: [{ id: 'k1', status: 'diterima', nominal: 480000, tanggal: T(15), metode: 'Transfer', oleh: 'Admin', at: iso }] });
    const { b, p } = await buka({ tamu: true, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2, hash: '#so=' + TOKEN, data: data(so3) });
    await p.waitForTimeout(1300);
    await p.evaluate(([BARU, TAG]) => {
      const pill = document.querySelector('[data-sos-pill]'); if (pill) pill.textContent = '⏳ MENUNGGU DP 2';
      const lk = document.querySelector('[data-sos-langkah]');
      if (lk) [...lk.querySelectorAll('div')].filter(d => d.children.length === 0 && d.textContent.trim() === 'Bayar DP').forEach(d => { d.textContent = 'DP 1 ✓'; });
      const bayar = document.querySelector('[data-sos-bayar]');
      const r = (n, rp, ket, s) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-top:1px solid #e2e8f0"><span><b>DP ${n}</b> · ${rp}<br><span style="font-size:11.5px;color:#64748b">${ket}</span></span>${s}</div>`;
      bayar.insertAdjacentHTML('beforebegin', `<div style="background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:12px 14px;margin-top:14px;font:14px Inter,sans-serif;${BARU}">
        <div style="font-weight:800;color:#334155;font-size:12px;letter-spacing:.05em">PEMBAYARAN DP ${TAG}</div>
        ${r(1, 'Rp 480.000', 'sebelum produksi · diterima 15 Des', '<span style="color:#15803d;font-weight:800">✅ Lunas</span>')}
        ${r(2, 'Rp 480.000', 'sebelum barang dikirim', '<span style="color:#b45309;font-weight:800">⏳ Ditagih</span>')}
        <div style="font-size:12px;color:#64748b;margin-top:4px">Sisa Rp 640.000 ditagih lewat invoice setelah barang dikirim.</div></div>`);
      const dp = bayar.querySelector('[data-sos-dp]'); if (dp) { dp.textContent = 'Rp 480.000'; dp.parentElement.firstChild.textContent = '1️⃣ Transfer DP 2 '; }
      const info = [...bayar.querySelectorAll('div')].find(d => /mulai kami produksi/.test(d.textContent) && d.children.length < 3); if (info) info.innerHTML = 'ℹ️ Barang <b>kami kirim setelah DP 2 kami cek</b>.';
      bayar.style.cssText += BARU;
      document.querySelector('[data-sos-pill]').scrollIntoView({ block: 'start' });
    }, [BARU, TAG]);
    await foto(p, '3-link-customer-dp2');
    await p.evaluate(() => document.querySelector('[data-sos-bayar]').scrollIntoView({ block: 'start' }));
    await foto(p, '4-link-customer-upload-dp2'); await b.close(); }

  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const wa = `Halo Andris (contoh) 🙏\n\nPesanan SO-${YYMM}-0001 sudah dalam produksi.\nMohon pembayaran *DP 2: Rp 480.000* sebelum barang kami kirim.\n\nDP 1 Rp 480.000 sudah kami terima ✅\nTransfer & kirim bukti lewat link berikut:\nhttps://…/#so=SOL-…\n\nTerima kasih 🙏`;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview: DP bertahap di Sales Order</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:18px;margin:0 0 10px}img{max-width:100%;border:1px solid #e5e7eb;border-radius:10px;display:block}.ket{background:#eff6ff;border-left:4px solid #3b82f6;padding:9px 13px;border-radius:8px;font-size:14px;margin-bottom:10px}.saran{background:#f0fdf4;border:2px solid #16a34a;border-radius:12px;padding:12px 16px}.hp{display:grid;grid-template-columns:1fr 1fr;gap:14px;max-width:820px}.wa{background:#dcf8c6;border-radius:12px;padding:12px 14px;white-space:pre-wrap;font-size:14px;max-width:420px}table.m{border-collapse:collapse;width:100%;font-size:14px}table.m td,table.m th{border:1px solid #e5e7eb;padding:7px 10px;text-align:left}table.m th{background:#f8fafc}@media(max-width:700px){.hp{grid-template-columns:1fr}}</style></head><body><div class="w">
<h1>🪜 DP bertahap di Sales Order</h1><div class="t">Tampilan asli aplikasi v2026.12.15-3 · data contoh · garis biru putus-putus = usulan BARU (belum dikerjakan)</div>
<div class="k saran"><b>Sekarang:</b> DP diminta hanya 1 angka. Kasir sudah bisa mencatat DP berkali-kali, tapi customer hanya bisa upload bukti sekali (sebelum produksi).<br>
<b>Usulan:</b> pilihan DP <b>🪜 Bertahap</b>: DP 1 (wajib, sebelum produksi), DP 2 (sebelum kirim / tanggal tertentu), bisa ditambah DP 3. Contoh total Rp 1.600.000: DP 1 30% Rp 480.000 → produksi mulai · DP 2 30% Rp 480.000 → sebelum kirim · sisa Rp 640.000 lewat invoice.</div>
<div class="k"><h2>1. Form SO: pilih “Bertahap” lalu atur tahapnya</h2><div class="ket">Tiap tahap: persen atau nominal, dan kapan ditagih. Pilihan lama (Kosong, 10/20/30%, Nominal) tetap ada.</div>${img('1-form-so-dp-bertahap')}</div>
<div class="k"><h2>2. Detail SO (kasir): status tiap tahap + tombol tagih</h2><div class="ket">DP 1 sudah diterima → produksi berjalan. Saat waktunya, kasir tekan <b>Tagih DP 2 lewat WA</b>. Cek &amp; terima bukti sama seperti sekarang; tiap DP masuk Saldo DP + kwitansi.</div>${img('2-detail-so-tagih-dp2')}</div>
<div class="k"><h2>3. Link customer (HP): DP 2 ditagih, customer upload sendiri</h2><div class="hp"><div>${img('3-link-customer-dp2')}</div><div>${img('4-link-customer-upload-dp2')}</div></div></div>
<div class="k"><h2>4. Contoh pesan WA tagih DP 2</h2><div class="wa">${wa}</div></div>
<div class="k"><h2>Aturan</h2><table class="m"><tr><th>Hal</th><th>Usulan</th></tr>
<tr><td>Mulai produksi</td><td>Setelah DP 1 diterima (seperti sekarang). “Izinkan produksi tanpa DP” (Tahap 4) tetap bisa oleh Super Admin.</td></tr>
<tr><td>DP 2 “sebelum kirim”</td><td>Di Pengiriman (Tahap 5) muncul peringatan bila DP 2 belum diterima; Super Admin bisa mengizinkan kirim.</td></tr>
<tr><td>DP 2 “tanggal tertentu”</td><td>Muncul pengingat di daftar SO saat tanggalnya tiba.</td></tr>
<tr><td>Uang</td><td>Tiap DP masuk Saldo DP klien (bukan pendapatan), dipotong saat invoice — sama seperti sekarang.</td></tr>
<tr><td>Supabase</td><td>Fungsi upload bukti perlu diperbarui (SQL dijalankan ulang sekali) supaya customer bisa upload DP 2 saat produksi. Biaya tidak naik.</td></tr>
<tr><td>SO lama</td><td>Tidak berubah (tetap 1 DP).</td></tr></table></div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'preview-dp-bertahap.html'), html);
  console.log('selesai', OUT);
})();
