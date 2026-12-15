// Preview: rincian harga per ukuran (dikelompokkan per harga) di Detail SO, halaman link customer, dan Cetak SO.
// Layar asli aplikasi + bagian BARU (garis biru putus-putus). Data contoh. Belum dikerjakan.
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-rincian-harga-ukuran'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const T = (d) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const TOKEN = 'SOL-5a3c9e10b2d47f6681ce';
const SO = { id: 'SO-s1', nomor: `SO-${YYMM}-0001`, tanggal: T(4), deadline: '2027-01-20', pemesan: 'Andris (contoh)', clientId: 'C1', instansi: 'AMM Sepanjang (contoh)', marketing: 'Rina (contoh)', hpCustomer: '0800-0000-0000',
  items: [{ id: 'a', tipe: 'satuan', jenis: 'Bawahan Kemeja HW', sizes: [...sz({ S: 5, M: 5, L: 5 }, 10000), ...sz({ XL: 10 }, 40000)] },
    { id: 'b', tipe: 'paket', judul: 'Setelan Olah Raga', satuan: 'setel', jumlahSetel: 30, hargaSetelManual: false,
      isi: [{ id: 'i1', jenis: 'Kaos Olahraga', perSetel: 1, harga: 15000, sizes: sz({ S: 10, M: 10, L: 10 }, 0) }, { id: 'i2', jenis: 'Training Olahraga', perSetel: 1, harga: 20000, sizes: sz({ S: 10, M: 10, L: 10 }, 0) }] }],
  dpMode: '', status: 'siap', shareToken: TOKEN, dpDiterima: 600000, disetujuiAt: iso, disetujuiOleh: 'Admin',
  dpKeputusan: [{ id: 'k1', status: 'diterima', nominal: 600000, tanggal: T(15), metode: 'Transfer', oleh: 'Admin', at: iso }],
  riwayat: [{ at: iso, oleh: 'Admin', aksi: 'Dibuat' }], isDeleted: false, _syncUpdatedAt: iso };
const templates = { companyName: 'Simpati Konveksi', paymentBank1: 'BANK CONTOH', paymentBank1No: '000 000 0000', paymentBank1Name: 'Simpati Konveksi', companyContact: 'WA admin (contoh)' };
const DATA = { accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }], clients: [{ id: 'C1', name: 'Andris (contoh)', clientDpPayments: [] }], templates, salesOrders: [SO], soBukti: [], _timestamps: { salesOrders: iso, soBukti: iso, clients: iso } };
const BARU = 'outline:2.5px dashed #3b82f6;outline-offset:-2px;';
const TAG = '<span style="background:#2563eb;color:#fff;font:800 10px Inter,sans-serif;padding:1px 7px;border-radius:5px;margin-left:6px;vertical-align:middle">BARU</span>';
const foto = async (p, nama) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 82 }); };

(async () => {
  // 1. Detail SO (admin)
  { const { b, p } = await buka({ data: DATA, dpr: 2, viewport: { width: 1366, height: 900 } });
    await p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith('Sales Order')).click()); await p.waitForTimeout(600);
    await p.click(`[data-so-baris="SO-${YYMM}-0001"]`); await p.waitForTimeout(600);
    await p.evaluate(([BARU, TAG]) => {
      const tbl = document.querySelector('[data-so-detail-total]').closest('table');
      const trs = [...tbl.querySelectorAll('tbody tr')];
      const sat = trs.find(t => t.textContent.includes('Bawahan Kemeja HW'));
      const c = sat.children; c[3].innerHTML = '<span style="color:#64748b;font-size:12px">2 harga ↓</span>';
      const sub = (uk, qty, h, st) => `<tr style="border-top:1px solid #e0e7ff;background:#f8fbff;${BARU}"><td class="p-2 pl-8 text-gray-700" style="padding:8px 12px 8px 32px">${uk}</td><td class="p-2 text-xs" style="padding:8px 12px;font-size:12px">${qty}</td><td style="padding:8px 12px;text-align:right">${st.pcs} pcs</td><td style="padding:8px 12px;text-align:right;font-weight:700">${h}<span style="color:#64748b;font-weight:400">/pcs</span></td><td style="padding:8px 12px;text-align:right;font-weight:700">${st.sub}</td></tr>`;
      sat.insertAdjacentHTML('afterend', sub(`↳ Harga 1 ${TAG}`, 'S:5 · M:5 · L:5', 'Rp 10.000', { pcs: 15, sub: 'Rp 150.000' }) + sub(`↳ Harga 2 ${TAG}`, 'XL:10', 'Rp 40.000', { pcs: 10, sub: 'Rp 400.000' }));
      // komponen paket: tambah subtotal per komponen
      trs.filter(t => /Kaos Olahraga|Training Olahraga/.test(t.textContent) && !t.textContent.includes('Setelan')).forEach(t => {
        const k = t.textContent.includes('Kaos') ? ['Rp 15.000', 'Rp 450.000'] : ['Rp 20.000', 'Rp 600.000'];
        const td = t.children; td[3].innerHTML = `<b>${k[0]}</b>/pcs`; td[4].innerHTML = `<span style="color:#475569">${k[1]}</span>${TAG}`; td[4].style.cssText += 'text-align:right;' + BARU;
      });
      tbl.scrollIntoView({ block: 'start' }); window.scrollBy(0, -20);
    }, [BARU, TAG]);
    await foto(p, '1-detail-so-admin'); await b.close(); }

  // 2. Halaman link customer (HP)
  { const { b, p } = await buka({ tamu: true, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2, hash: '#so=' + TOKEN, data: DATA });
    await p.waitForTimeout(1200);
    await p.evaluate(([BARU, TAG]) => {
      const total = document.querySelector('[data-sos-total]'); const kotak = total.closest('.bg-slate-50') || total.parentElement.parentElement;
      const rows = [...kotak.children].filter(x => /Bawahan Kemeja HW|Setelan Olah Raga/.test(x.textContent) && x.children.length === 2);
      const g = (uk, n, h, s) => `<div style="display:flex;justify-content:space-between;gap:8px;font-size:12.5px;color:#334155;padding:3px 0 3px 20px"><span>${uk}<br><span style="color:#64748b">${n} pcs × ${h}</span></span><b style="white-space:nowrap">${s}</b></div>`;
      rows[0].outerHTML = `<div style="margin-top:10px;border-radius:10px;padding:6px 8px;${BARU}"><div style="display:flex;justify-content:space-between;font-size:14px"><span>👕 <b>Bawahan Kemeja HW</b>${TAG}</span><span>25 pcs</span></div>
        ${g('S 5 · M 5 · L 5', 15, 'Rp 10.000', 'Rp 150.000')}${g('XL 10', 10, 'Rp 40.000', 'Rp 400.000')}
        <div style="display:flex;justify-content:space-between;font-size:13.5px;border-top:1px dashed #cbd5e1;margin-top:3px;padding-top:4px"><span>Subtotal</span><b>Rp 550.000</b></div></div>`;
      rows[1].outerHTML = `<div style="margin-top:10px;border-radius:10px;padding:6px 8px;${BARU}"><div style="display:flex;justify-content:space-between;font-size:14px"><span>📦 <b style="color:#5b21b6">Setelan Olah Raga</b>${TAG}</span><span>30 setel</span></div>
        ${g('Kaos Olahraga', 30, 'Rp 15.000', 'Rp 450.000')}${g('Training Olahraga', 30, 'Rp 20.000', 'Rp 600.000')}<div style="font-size:11.5px;color:#64748b;padding-left:20px">Ukuran: S 10 · M 10 · L 10 (tiap barang)</div>
        <div style="display:flex;justify-content:space-between;font-size:13.5px;border-top:1px dashed #cbd5e1;margin-top:3px;padding-top:4px"><span>Subtotal <span style="color:#64748b;font-size:12px">(30 setel × Rp 35.000)</span></span><b style="white-space:nowrap">Rp 1.050.000</b></div></div>`;
      kotak.scrollIntoView({ block: 'start' }); window.scrollBy(0, -10);
    }, [BARU, TAG]);
    await foto(p, '2-link-customer-hp'); await b.close(); }

  // 3. Cetak SO (dirapikan sama: per kelompok harga + subtotal)
  { const { b, p } = await buka({ data: DATA, dpr: 2, viewport: { width: 1366, height: 900 } });
    await p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith('Sales Order')).click()); await p.waitForTimeout(600);
    await p.click(`[data-so-baris="SO-${YYMM}-0001"]`); await p.waitForTimeout(600);
    const [pop] = await Promise.all([p.waitForEvent('popup'), p.click('[data-so-cetak]')]);
    await pop.setViewportSize({ width: 900, height: 760 }); await pop.waitForTimeout(600);
    await pop.evaluate(([BARU, TAG]) => {
      window.print = () => {};
      const tr = [...document.querySelectorAll('tr')].find(t => t.textContent.includes('Bawahan Kemeja HW'));
      const td = tr.children;
      td[2].innerHTML = `<div style="${BARU};padding:4px 6px;border-radius:6px;line-height:1.6"><b>S: 5 · M: 5 · L: 5</b><br/>15 pcs × Rp 10.000 = <b>Rp 150.000</b><br/><b>XL: 10</b><br/>10 pcs × Rp 40.000 = <b>Rp 400.000</b></div>`;
      td[4].innerHTML = '<span style="font-size:11px;color:#475569">2 harga<br/>(lihat rincian)</span>';
      const trP = [...document.querySelectorAll('tr')].find(t => t.textContent.includes('Setelan Olah Raga'));
      const isi = trP.querySelector('.isi'); if (isi) isi.innerHTML = 'Isi per setel:<br/>1. Kaos Olahraga · Rp 15.000<br/>2. Training Olahraga · Rp 20.000';
      const ukP = trP.children[2]; ukP.innerHTML = `<div style="${BARU};padding:4px 6px;border-radius:6px;line-height:1.6"><b>Kaos Olahraga</b> · S: 10 · M: 10 · L: 10<br/>30 pcs × Rp 15.000 = <b>Rp 450.000</b><br/><b>Training Olahraga</b> · S: 10 · M: 10 · L: 10<br/>30 pcs × Rp 20.000 = <b>Rp 600.000</b></div>`;
    }, [BARU, TAG]);
    await pop.screenshot({ path: `${OUT}/3-cetak-so.jpg`, type: 'jpeg', quality: 85 }); await b.close(); }

  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview: rincian harga per ukuran di Sales Order</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:18px;margin:0 0 10px}img{max-width:100%;border:1px solid #e5e7eb;border-radius:10px;display:block;margin:auto}.ket{background:#eff6ff;border-left:4px solid #3b82f6;padding:9px 13px;border-radius:8px;font-size:14px;margin-bottom:10px}.saran{background:#f0fdf4;border:2px solid #16a34a;border-radius:12px;padding:12px 16px}.hp{max-width:420px}</style></head><body><div class="w">
<h1>💰 Rincian harga per ukuran di Sales Order</h1><div class="t">Tampilan asli aplikasi v2026.12.15-3 · data contoh · garis biru putus-putus = usulan BARU (belum dikerjakan)</div>
<div class="k saran"><b>Masalah:</b> Detail SO hanya menulis “Rp 10.000 / Rp 40.000”, dan link customer tidak menampilkan harga sama sekali — tidak jelas ukuran mana harga berapa.<br>
<b>Usulan:</b> ukuran dikelompokkan <b>per harga</b>, tiap kelompok ada jumlah pcs × harga = subtotal. Bila semua ukuran harganya sama, cukup 1 baris. Paket: tiap isi paket ditampilkan harga &amp; subtotalnya. Dipakai sama di <b>Detail SO, link customer, dan Cetak SO</b>.<br>
Contoh: S 5 · M 5 · L 5 → 15 pcs × Rp 10.000 = Rp 150.000 · XL 10 → 10 pcs × Rp 40.000 = Rp 400.000 · total Rp 550.000.</div>
<div class="k"><h2>1. Detail SO (admin / kasir / marketing)</h2><div class="ket">Baris barang diberi rincian “Harga 1, Harga 2”. Isi paket diberi subtotal per komponen.</div>${img('1-detail-so-admin')}</div>
<div class="k"><h2>2. Halaman link customer (HP)</h2><div class="ket">Customer bisa mengecek sendiri hitungannya sebelum transfer DP.</div><div class="hp">${img('2-link-customer-hp')}</div></div>
<div class="k"><h2>3. Cetak SO</h2><div class="ket">Cetak SO sekarang sudah menulis harga per ukuran; dirapikan sama: dikelompokkan per harga + subtotal.</div>${img('3-cetak-so')}</div>
<div class="k"><p style="margin:0;font-size:13.5px;color:#4b5563">Hanya tampilan — angka total tidak berubah, data SO lama tidak diubah. Tidak menambah biaya Supabase.</p></div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'preview-rincian-harga-ukuran.html'), html);
  console.log('selesai', OUT);
})();
