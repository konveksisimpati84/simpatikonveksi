// Preview: harga SETELAN/PAKET beda per ukuran (mis. S–XL Rp 35.000/setel, 2XL Rp 45.000/setel)
// di Form SO, Detail SO, link customer, Cetak SO. Layar asli aplikasi + bagian BARU. Data contoh. Belum dikerjakan.
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-harga-setel-per-ukuran'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const T = (d) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const TOKEN = 'SOL-5a3c9e10b2d47f6681ce';
// 24 setel × 35.000 + 6 setel × 45.000 = 1.110.000 (= 30 × 37.000, supaya total di layar asli sama)
const UK = { S: 6, M: 6, L: 6, XL: 6, '2XL': 6 };
const SO = { id: 'SO-s1', nomor: `SO-${YYMM}-0001`, tanggal: T(4), deadline: '2027-01-20', pemesan: 'Andris (contoh)', clientId: 'C1', instansi: 'AMM Sepanjang (contoh)', marketing: 'Rina (contoh)', hpCustomer: '0800-0000-0000',
  items: [{ id: 'a', tipe: 'satuan', jenis: 'Bawahan Kemeja HW', sizes: [...sz({ S: 5, M: 5, L: 5 }, 10000), ...sz({ XL: 10 }, 40000)] },
    { id: 'b', tipe: 'paket', judul: 'Setelan Olah Raga', satuan: 'setel', jumlahSetel: 30, hargaSetelManual: true, hargaSetel: 37000,
      isi: [{ id: 'i1', jenis: 'Kaos Olahraga', perSetel: 1, harga: 15000, sizes: sz(UK, 0) }, { id: 'i2', jenis: 'Training Olahraga', perSetel: 1, harga: 20000, sizes: sz(UK, 0) }] }],
  dpMode: '', status: 'siap', shareToken: TOKEN, dpDiterima: 600000, disetujuiAt: iso, disetujuiOleh: 'Admin',
  dpKeputusan: [{ id: 'k1', status: 'diterima', nominal: 600000, tanggal: T(15), metode: 'Transfer', oleh: 'Admin', at: iso }],
  riwayat: [{ at: iso, oleh: 'Admin', aksi: 'Dibuat' }], isDeleted: false, _syncUpdatedAt: iso };
const templates = { companyName: 'Simpati Konveksi', paymentBank1: 'BANK CONTOH', paymentBank1No: '000 000 0000', paymentBank1Name: 'Simpati Konveksi', companyContact: 'WA admin (contoh)' };
const DATA = { accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }], clients: [{ id: 'C1', name: 'Andris (contoh)', clientDpPayments: [] }], templates, salesOrders: [SO], soBukti: [], _timestamps: { salesOrders: iso, soBukti: iso, clients: iso } };
const BARU = 'outline:2.5px dashed #3b82f6;outline-offset:-2px;';
const TAG = '<span style="background:#2563eb;color:#fff;font:800 10px Inter,sans-serif;padding:1px 7px;border-radius:5px;margin-left:6px;vertical-align:middle">BARU</span>';
const foto = async (p, nama) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 82 }); };
const keSO = (p) => p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith('Sales Order')).click());

(async () => {
  // 1. Form SO: paket dengan harga beda per ukuran
  { const { b, p } = await buka({ data: DATA, dpr: 2, viewport: { width: 1366, height: 1000 } });
    await keSO(p); await p.waitForTimeout(600); await p.click('[data-so-baru]'); await p.waitForTimeout(500);
    await p.click('[data-so-tambah-paket]'); await p.waitForTimeout(300);
    const pk = '[data-so-item="paket"]';
    await p.fill(`${pk} [data-so-paket-judul]`, 'Setelan Olah Raga'); await p.fill(`${pk} [data-so-paket-jumlah]`, '30');
    const jenis = await p.$$(`${pk} [data-so-isi-jenis]`); const harga = await p.$$(`${pk} [data-so-isi-harga]`);
    await jenis[0].fill('Kaos Olahraga'); await harga[0].fill('15000'); await jenis[1].fill('Training Olahraga'); await harga[1].fill('20000');
    await p.evaluate(([BARU, TAG]) => {
      const box = document.querySelector('[data-so-item="paket"]');
      const h = box.querySelector('[data-so-paket-harga]').parentElement;
      h.className = ''; h.innerHTML = `<label style="display:flex;align-items:center;gap:6px;font:700 12.5px Inter,sans-serif;color:#1d4ed8;background:#eff6ff;border:1px solid #93c5fd;border-radius:8px;padding:9px 10px;${BARU}">☑ Harga beda per ukuran${TAG}</label>`;
      const ket = box.querySelector('p.text-\\[11px\\]'); if (ket) ket.remove();
      const cel = (u, q, hg, beda) => `<div style="border:1px solid ${beda ? '#f59e0b' : '#d1d5db'};background:${beda ? '#fffbeb' : '#fff'};border-radius:8px;padding:6px;width:118px;text-align:center"><div style="font-weight:800;font-size:13px;border-bottom:1px solid #e5e7eb;padding-bottom:3px">${u}</div><div style="border:1px solid #d1d5db;border-radius:6px;margin-top:5px;padding:4px;font-size:13px">${q}</div><div style="border:1px solid ${beda ? '#f59e0b' : '#d1d5db'};border-radius:6px;margin-top:4px;padding:3px;font-size:12px;font-weight:${beda ? 800 : 400}">${hg}</div></div>`;
      box.children[0].insertAdjacentHTML('afterend', `<div style="background:#fff;border:1px solid #c4b5fd;border-radius:10px;padding:10px 12px;margin-top:8px;font:13px Inter,sans-serif;${BARU}">
        <div style="font-weight:800;color:#5b21b6;margin-bottom:6px">Ukuran &amp; harga per setel ${TAG}<span style="font-weight:500;color:#6b7280;font-size:12px;margin-left:6px">baris atas: jumlah setel · baris bawah: harga per setel</span></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">${cel('S', 6, '35.000')}${cel('M', 6, '35.000')}${cel('L', 6, '35.000')}${cel('XL', 6, '35.000')}${cel('2XL', 6, '45.000', true)}<div style="border:1px dashed #93c5fd;border-radius:8px;width:90px;display:flex;align-items:center;justify-content:center;color:#1d4ed8;font-weight:700">＋ Ukuran</div></div>
        <div style="margin-top:8px;background:#f5f3ff;border-radius:8px;padding:7px 10px;line-height:1.7">S · M · L · XL: <b>24 setel × Rp 35.000 = Rp 840.000</b><br>2XL: <b>6 setel × Rp 45.000 = Rp 270.000</b></div></div>`);
      box.querySelectorAll('[data-so-isi]').forEach(isi => {
        const ed = isi.querySelector('.mt-2'); if (ed) ed.outerHTML = `<div style="margin-top:6px;background:#f8fafc;border-radius:6px;padding:6px 9px;font-size:12.5px;color:#475569;${BARU}">Ukuran mengikuti setel: S 6 · M 6 · L 6 · XL 6 · 2XL 6 <span style="color:#1d4ed8;font-weight:700">(ubah)</span>${TAG}</div>`;
        const pp = isi.querySelector('p'); if (pp) pp.remove();
        const lh = isi.querySelector('[data-so-isi-harga]'); if (lh) lh.previousElementSibling.textContent = 'Harga per pcs (info internal)';
      });
      const tot = box.querySelector('[data-so-item-total]').parentElement; tot.innerHTML = `30 setel (2 harga) = <b>Rp 1.110.000</b>`; tot.style.cssText += BARU + 'padding:4px 6px;border-radius:6px';
      [...document.querySelectorAll('span,b,div')].filter(x => x.children.length === 0 && x.textContent.replace(/\s/g, ' ').trim() === 'Rp 1.050.000').forEach(x => { x.textContent = 'Rp 1.110.000'; });
      box.scrollIntoView({ block: 'start' }); window.scrollBy(0, -12);
    }, [BARU, TAG]);
    await foto(p, '1-form-so-paket-harga-per-ukuran'); await b.close(); }

  // 2. Detail SO (admin)
  { const { b, p } = await buka({ data: DATA, dpr: 2, viewport: { width: 1366, height: 900 } });
    await keSO(p); await p.waitForTimeout(600); await p.click(`[data-so-baris="SO-${YYMM}-0001"]`); await p.waitForTimeout(600);
    await p.evaluate(([BARU, TAG]) => {
      const tbl = document.querySelector('[data-so-detail-total]').closest('table');
      const trs = [...tbl.querySelectorAll('tbody tr')];
      const sub = (uk, qty, n, h, st, sat) => `<tr style="border-top:1px solid #e0e7ff;background:#f8fbff;${BARU}"><td style="padding:8px 12px 8px 32px">${uk}</td><td style="padding:8px 12px;font-size:12px">${qty}</td><td style="padding:8px 12px;text-align:right">${n}</td><td style="padding:8px 12px;text-align:right;font-weight:700">${h}<span style="color:#64748b;font-weight:400">/${sat}</span></td><td style="padding:8px 12px;text-align:right;font-weight:700">${st}</td></tr>`;
      const sat = trs.find(t => t.textContent.includes('Bawahan Kemeja HW'));
      sat.children[3].innerHTML = '<span style="color:#64748b;font-size:12px">2 harga ↓</span>';
      sat.insertAdjacentHTML('afterend', sub(`↳ Harga 1 ${TAG}`, 'S:5 · M:5 · L:5', '15 pcs', 'Rp 10.000', 'Rp 150.000', 'pcs') + sub(`↳ Harga 2 ${TAG}`, 'XL:10', '10 pcs', 'Rp 40.000', 'Rp 400.000', 'pcs'));
      const pk = trs.find(t => t.textContent.includes('Setelan Olah Raga'));
      pk.children[2].innerHTML = '<span style="color:#64748b;font-size:12px">2 harga ↓</span>';
      pk.insertAdjacentHTML('afterend', sub(`↳ Harga 1 ${TAG}`, 'S:6 · M:6 · L:6 · XL:6', '24 setel', 'Rp 35.000', 'Rp 840.000', 'setel') + sub(`↳ Harga 2 ${TAG}`, '2XL:6', '6 setel', 'Rp 45.000', 'Rp 270.000', 'setel'));
      tbl.scrollIntoView({ block: 'start' }); window.scrollBy(0, -20);
    }, [BARU, TAG]);
    await foto(p, '2-detail-so-admin'); await b.close(); }

  // 3. Link customer (HP)
  { const { b, p } = await buka({ tamu: true, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2, hash: '#so=' + TOKEN, data: DATA });
    await p.waitForTimeout(1200);
    await p.evaluate(([BARU, TAG]) => {
      const total = document.querySelector('[data-sos-total]'); const kotak = total.closest('.bg-slate-50') || total.parentElement.parentElement;
      const rows = [...kotak.children].filter(x => /Bawahan Kemeja HW|Setelan Olah Raga/.test(x.textContent) && x.children.length === 2);
      const g = (uk, n, h, s) => `<div style="display:flex;justify-content:space-between;gap:8px;font-size:12.5px;color:#334155;padding:3px 0 3px 20px"><span>${uk}<br><span style="color:#64748b">${n} × ${h}</span></span><b style="white-space:nowrap">${s}</b></div>`;
      const subt = (s) => `<div style="display:flex;justify-content:space-between;font-size:13.5px;border-top:1px dashed #cbd5e1;margin-top:3px;padding-top:4px"><span>Subtotal</span><b>${s}</b></div>`;
      rows[0].outerHTML = `<div style="margin-top:10px;border-radius:10px;padding:6px 8px;${BARU}"><div style="display:flex;justify-content:space-between;font-size:14px"><span>👕 <b>Bawahan Kemeja HW</b>${TAG}</span><span>25 pcs</span></div>
        ${g('S 5 · M 5 · L 5', '15 pcs', 'Rp 10.000', 'Rp 150.000')}${g('XL 10', '10 pcs', 'Rp 40.000', 'Rp 400.000')}${subt('Rp 550.000')}</div>`;
      rows[1].outerHTML = `<div style="margin-top:10px;border-radius:10px;padding:6px 8px;${BARU}"><div style="display:flex;justify-content:space-between;font-size:14px"><span>📦 <b style="color:#5b21b6">Setelan Olah Raga</b>${TAG}</span><span>30 setel</span></div>
        <div style="font-size:12.5px;color:#64748b;padding:2px 0 2px 20px">Isi: Kaos Olahraga + Training Olahraga</div>
        ${g('S 6 · M 6 · L 6 · XL 6', '24 setel', 'Rp 35.000', 'Rp 840.000')}${g('2XL 6', '6 setel', 'Rp 45.000', 'Rp 270.000')}${subt('Rp 1.110.000')}</div>`;
      kotak.scrollIntoView({ block: 'start' }); window.scrollBy(0, -10);
    }, [BARU, TAG]);
    await foto(p, '3-link-customer-hp'); await b.close(); }

  // 4. Cetak SO
  { const { b, p } = await buka({ data: DATA, dpr: 2, viewport: { width: 1366, height: 900 } });
    await keSO(p); await p.waitForTimeout(600); await p.click(`[data-so-baris="SO-${YYMM}-0001"]`); await p.waitForTimeout(600);
    const [pop] = await Promise.all([p.waitForEvent('popup'), p.click('[data-so-cetak]')]);
    await pop.setViewportSize({ width: 900, height: 760 }); await pop.waitForTimeout(600);
    await pop.evaluate(([BARU]) => {
      const tr = [...document.querySelectorAll('tr')].find(t => t.textContent.includes('Bawahan Kemeja HW'));
      tr.children[2].innerHTML = `<div style="${BARU};padding:4px 6px;border-radius:6px;line-height:1.6"><b>S: 5 · M: 5 · L: 5</b><br/>15 pcs × Rp 10.000 = <b>Rp 150.000</b><br/><b>XL: 10</b><br/>10 pcs × Rp 40.000 = <b>Rp 400.000</b></div>`;
      tr.children[4].innerHTML = '<span style="font-size:11px;color:#475569">2 harga<br/>(lihat rincian)</span>';
      const trP = [...document.querySelectorAll('tr')].find(t => t.textContent.includes('Setelan Olah Raga'));
      const isi = trP.querySelector('.isi'); if (isi) isi.innerHTML = 'Isi per setel:<br/>1. Kaos Olahraga<br/>2. Training Olahraga';
      trP.children[2].innerHTML = `<div style="${BARU};padding:4px 6px;border-radius:6px;line-height:1.6"><b>S: 6 · M: 6 · L: 6 · XL: 6</b><br/>24 setel × Rp 35.000 = <b>Rp 840.000</b><br/><b>2XL: 6</b><br/>6 setel × Rp 45.000 = <b>Rp 270.000</b></div>`;
      trP.children[4].innerHTML = '<span style="font-size:11px;color:#475569">2 harga<br/>(lihat rincian)</span>';
    }, [BARU]);
    await pop.screenshot({ path: `${OUT}/4-cetak-so.jpg`, type: 'jpeg', quality: 85 }); await b.close(); }

  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview: harga setelan beda per ukuran</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:18px;margin:0 0 10px}img{max-width:100%;border:1px solid #e5e7eb;border-radius:10px;display:block;margin:auto}.ket{background:#eff6ff;border-left:4px solid #3b82f6;padding:9px 13px;border-radius:8px;font-size:14px;margin-bottom:10px}.saran{background:#f0fdf4;border:2px solid #16a34a;border-radius:12px;padding:12px 16px}.hp{max-width:420px}</style></head><body><div class="w">
<h1>📦 Harga setelan beda per ukuran</h1><div class="t">Tampilan asli aplikasi v2026.12.15-3 · data contoh · garis biru putus-putus = usulan BARU (belum dikerjakan)</div>
<div class="k saran"><b>Sekarang:</b> setelan hanya bisa 1 harga per setel untuk semua ukuran.<br>
<b>Usulan:</b> di form SO, setelan diberi pilihan <b>☑ Harga beda per ukuran</b>. Lalu isi <b>ukuran setel + harga per setel</b> (cara isinya sama seperti barang satuan). Ukuran isi paket (kaos, training) otomatis mengikuti ukuran setel.<br>
Contoh: S · M · L · XL 24 setel × Rp 35.000 = Rp 840.000 · 2XL 6 setel × Rp 45.000 = Rp 270.000 · total 30 setel Rp 1.110.000.<br>
Bila tidak dicentang, tetap 1 harga per setel seperti sekarang. Customer tetap hanya melihat harga per setel (harga tiap isi tidak ditampilkan).</div>
<div class="k"><h2>1. Form SO: setelan dengan harga beda per ukuran</h2><div class="ket">Ukuran dengan harga berbeda ditandai kuning. Harga per pcs isi paket jadi info internal saja.</div>${img('1-form-so-paket-harga-per-ukuran')}</div>
<div class="k"><h2>2. Detail SO (admin)</h2><div class="ket">Barang satuan dan setelan sama-sama diberi baris “Harga 1, Harga 2”.</div>${img('2-detail-so-admin')}</div>
<div class="k"><h2>3. Link customer (HP)</h2><div class="ket">Setelan: isi + rincian per harga setel. Tidak ada harga per isi.</div><div class="hp">${img('3-link-customer-hp')}</div></div>
<div class="k"><h2>4. Cetak SO</h2>${img('4-cetak-so')}</div>
<div class="k"><p style="margin:0;font-size:13.5px;color:#4b5563">SO lama tetap 1 harga per setel dan tidak diubah. Tidak menambah biaya Supabase. Saat Tahap 5 (invoice), harga per ukuran ini ikut terbawa ke invoice.</p></div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'preview-harga-setel-per-ukuran.html'), html);
  console.log('selesai', OUT);
})();
