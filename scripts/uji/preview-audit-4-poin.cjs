// Preview audit 4 poin (belum dikerjakan):
// 1) Input Order → Dari SO: barang yang sudah jadi order masih bisa "Buat lagi".
// 2) Detail SO di komputer terlalu ramai → Pesanan jadi fokus, bagian lain jadi baris ringkas (dropdown).
// 3) Kalkulator HPP: hitungan hilang saat pindah menu → disimpan otomatis di perangkat.
// 4) Popup Ambil/Setor produksi: tidak ada Target/Sudah diambil/Sisa → ditampilkan + tombol cepat.
// Layar asli aplikasi + data contoh. Bagian "Usulan" = tampilan asli yang diubah sementara di layar (hanya untuk gambar).
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-audit-4-poin'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const ADMIN = { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso };
const NO = `SO-${YYMM}-0001`; const ORD = (h) => `ORD-${YYMM}-0001-${h}`;
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const SO = { id: 'SO-a1', nomor: NO, tanggal: HARI_INI, deadline: '2027-01-10', pemesan: 'Bapak Andi (contoh)', clientId: 'C1', instansi: 'SMA Contoh Sepanjang', marketing: 'Rina (contoh)', hpCustomer: '0800-0000-0000',
  items: [{ id: 'k', tipe: 'satuan', jenis: 'Kemeja HW', sizes: sz({ S: 10, M: 20, L: 15 }, 95000) },
    { id: 'c', tipe: 'satuan', jenis: 'Bawahan Kemeja HW', sizes: sz({ S: 10, M: 10, L: 10 }, 85000) },
    { id: 't', tipe: 'satuan', jenis: 'Topi', sizes: sz({ 'All size': 75 }, 25000) }],
  dpMode: 'persen', dpPersen: 30, status: 'produksi', disetujuiAt: iso, disetujuiOleh: 'Super Admin', dpDiterima: 1500000,
  dpKeputusan: [{ id: 'k0', status: 'diterima', nominal: 1500000, tanggal: HARI_INI, metode: 'Transfer', oleh: 'Kasir', at: iso }],
  riwayat: [{ at: iso, oleh: 'Rina (contoh)', aksi: 'Dibuat' }, { at: iso, oleh: 'Super Admin', aksi: 'Disetujui' }], isDeleted: false, _syncUpdatedAt: iso };
const flow = { materials: false, cutting: true, sablon: false, bordir: false, jahit: true, kancing: false, finishing: true };
const lg = (id, emp, size, qty, cb, ca) => ({ id, empId: emp, size, qty: ca ? qty : 0, takenQty: qty, isReported: false, checkBefore: cb, checkAfter: ca, createdAt: iso, _syncUpdatedAt: iso });
const ord = (h, item, jenis, sizes, status, progress) => ({ id: ORD(h), soId: 'SO-a1', soNomor: NO, soItemId: item, soIsiId: '', soBarang: '👕 ' + jenis, date: HARI_INI, client: 'SMA Contoh Sepanjang', type: jenis, deadline: '2027-01-10',
  sizes, total: Object.values(sizes).reduce((a, b) => a + b, 0), status, processFlow: flow, materialStatus: 'Sudah', shipped: {}, progress, _syncUpdatedAt: iso });
const employees = [{ id: 'E1', name: 'Budi (contoh)', divisions: ['Cutting'], status: 'Aktif' }, { id: 'E2', name: 'Sari (contoh)', divisions: ['Cutting'], status: 'Aktif' }, { id: 'E9', name: 'Rina (contoh)', divisions: ['Marketing'], salaryTypes: ['Marketing'], status: 'Aktif' }];
const orders = [
  ord('A', 'k', 'Kemeja HW', { S: 10, M: 20, L: 15 }, 'Proses Cutting', { cutting: { status: 'Proses', employees: ['E1', 'E2'], workLogs: [lg('w1', 'E1', 'M', 8, true, false), lg('w2', 'E2', 'S', 4, true, true), lg('w3', 'E2', 'M', 0, false, false)] } }),
  ord('B', 'c', 'Bawahan Kemeja HW', { S: 10, M: 10 }, 'Pending', {}),
];
const DATA = { accounts: [ADMIN], employees, orders, salesOrders: [SO], clients: [{ id: 'C1', name: 'Bapak Andi (contoh)', _syncUpdatedAt: iso }], templates: { companyName: 'Simpati Konveksi' },
  _timestamps: { accounts: iso, employees: iso, orders: iso, salesOrders: iso, clients: iso } };
const keMenu = (p, l) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)).click(), l);
const foto = async (p, nama, opt = {}) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 84, ...opt }); console.log('foto', nama); };
const fotoEl = async (p, sel, nama, pad = 12) => { const r = await p.evaluate(s => { const e = document.querySelector(s); e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }, sel); await p.waitForTimeout(200);
  const r2 = await p.evaluate(s => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }, sel);
  await foto(p, nama, { clip: { x: Math.max(0, r2.x - pad), y: Math.max(0, r2.y - pad), width: r2.w + pad * 2, height: r2.h + pad * 2 } }); };
const tandai = 'outline:2.5px dashed #3b82f6;outline-offset:3px;';
const PC = { width: 1366, height: 900 }; const HP = { width: 390, height: 844 };

(async () => {
  // ================= 1. Input Order → Dari Sales Order =================
  { const { b, p } = await buka({ data: DATA, user: ADMIN, viewport: PC, dpr: 2 });
    await keMenu(p, 'Input Order'); await p.waitForTimeout(600);
    await p.click('[data-io-sumber-btn="so"]'); await p.selectOption('[data-io-pilih-so]', 'SO-a1'); await p.waitForTimeout(300);
    await p.evaluate(() => { const e = document.querySelector('[data-io-barang-so]'); e.id = 'pv1'; e.parentElement.parentElement.id = 'pv1b'; });
    await fotoEl(p, '#pv1b', '1-lama');
    // usulan: kunci barang yang sudah lengkap, sisa untuk yang sebagian
    await p.evaluate(([ORDA, ORDB, tandai]) => {
      const baris = (k) => document.querySelector(`[data-io-barang="${k}"]`);
      const ganti = (k, info, tombol) => { const r = baris(k); r.querySelector('[data-io-sudah]')?.remove(); r.querySelector('.flex-1').insertAdjacentHTML('beforeend', info); r.querySelector('[data-io-pakai]').outerHTML = tombol; };
      ganti('k|', `<div style="font-size:11.5px;font-weight:700;color:#047857">✓ ${ORDA} · 45/45 pcs sudah diorder (lengkap)</div>`,
        `<div style="display:flex;flex-direction:column;align-items:flex-end;gap:3px;${tandai}"><span style="padding:6px 12px;border-radius:8px;background:#ecfdf5;border:1px solid #a7f3d0;color:#047857;font-size:12px;font-weight:800">🔒 Sudah lengkap</span><span style="font-size:10.5px;color:#64748b;text-decoration:underline">Buat ulang (Super Admin)</span></div>`);
      ganti('c|', `<div style="font-size:11.5px;font-weight:700;color:#b45309">✓ ${ORDB} · 20/30 pcs · <b>sisa L 10</b> belum diorder</div>`,
        `<span style="padding:6px 12px;border-radius:8px;background:#eff6ff;border:1px solid #93c5fd;color:#1d4ed8;font-size:12px;font-weight:800;${tandai}">＋ Order sisa 10 pcs</span>`);
      const t = baris('t|'); t.querySelector('[data-io-pakai]').style.cssText += tandai;
    }, [ORD('A'), ORD('B'), tandai]);
    await fotoEl(p, '#pv1b', '1-baru');
    // usulan: kotak alasan saat Super Admin menekan "Buat ulang"
    await p.evaluate(() => { document.querySelector('[data-io-barang="k|"]').insertAdjacentHTML('afterend', `<div style="background:#fffbeb;border-top:1px solid #fde68a;padding:12px 14px;font-size:13px;outline:2.5px dashed #3b82f6;outline-offset:-3px">
      <b style="color:#92400e">⚠ Kemeja HW sudah lengkap diorder (${'45'}/45 pcs).</b><div style="color:#78350f;margin:4px 0 8px">Buat order lagi hanya untuk <b>jahit ulang / ganti barang reject</b>. Jika customer menambah pesanan, ubah SO dulu (tambah pcs) — nanti muncul tombol "Order sisa".</div>
      <div style="display:flex;gap:8px;align-items:center"><input placeholder="Alasan wajib, mis. 5 pcs reject ukuran M" style="flex:1;border:1px solid #fcd34d;border-radius:8px;padding:7px 10px;font-size:13px;background:#fff"><span style="background:#d97706;color:#fff;border-radius:8px;padding:7px 12px;font-weight:800">Ya, buat ulang</span><span style="border:1px solid #cbd5e1;border-radius:8px;padding:7px 12px;font-weight:700;color:#475569;background:#fff">Batal</span></div></div>`); });
    await fotoEl(p, '#pv1b', '1-baru-ulang');
    await b.close(); }

  // ================= 2. Detail SO di komputer =================
  { const { b, p } = await buka({ data: DATA, user: ADMIN, viewport: { width: 1366, height: 1500 }, dpr: 1.5 });
    await keMenu(p, 'Sales Order'); await p.waitForTimeout(700); await p.click(`[data-so-baris="${NO}"]`); await p.waitForTimeout(800);
    await foto(p, '2-lama');
    await p.evaluate(([ORDA, ORDB, tandai]) => {
      // a) banner "Disetujui oleh" & kartu Order produksi disatukan ke kartu barang / riwayat
      [...document.querySelectorAll('[data-so-info]')].forEach(e => { e.style.display = 'none'; });
      document.querySelector('[data-so-order-judul]').closest('.p-4').style.display = 'none';
      const st = { 'Kemeja HW': `<span style="background:#dbeafe;color:#1e40af;border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:800;${tandai}">🏭 ${ORDA} · Cutting</span>`,
        'Bawahan Kemeja HW': `<span style="background:#fef3c7;color:#92400e;border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:800;${tandai}">🏭 ${ORDB} · 20/30 pcs · <u>Order sisa 10</u></span>`,
        'Topi': `<span style="background:#fee2e2;color:#991b1b;border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:800;${tandai}">⏳ belum jadi order · <u>＋ Buat order</u></span>` };
      document.querySelectorAll('[data-so-barang-item]').forEach(it => { const j = Object.keys(st).sort((a, b) => b.length - a.length).find(k => it.innerText.includes(k)); if (j) { const h = it.firstElementChild; h.insertAdjacentHTML('afterend', `<div style="margin:6px 0 2px">${st[j]}</div>`); } });
      // rincian harga per ukuran dilipat
      document.querySelectorAll('[data-so-grup-harga]').forEach((g, i) => { g.style.display = 'none'; if (!g.previousElementSibling || !g.previousElementSibling.dataset.pvLipat) g.insertAdjacentHTML('beforebegin', `<div data-pv-lipat="1" style="font-size:12.5px;color:#2563eb;font-weight:700;margin-top:6px">▸ Lihat rincian harga per ukuran</div>`); });
      // b) Data pemesan jadi 1 baris
      const dp = document.querySelector('[data-so-data-pemesan]'); dp.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;font-size:14px;${tandai}"><span>👤 <b>Data pemesan</b> <span style="color:#64748b">· Bapak Andi (contoh) · 0800-0000-0000 · Rina (contoh)</span></span><span style="color:#2563eb;font-weight:700">Lihat ▾</span></div>`;
      // c) kolom kanan: tiap bagian jadi baris ringkas (dropdown)
      const ringkas = { bayar: ['💰', 'Pembayaran', 'Dibayar <b>Rp 1.500.000</b> · sisa <b style="color:#b91c1c">Rp 7.200.000</b>', '#ecfdf5'], kirim: ['🚚', 'Kirim & tagih', 'Belum ada kiriman · invoice belum dibuat', '#f8fafc'],
        link: ['🔗', 'Link customer', 'Kirim link status & upload bukti ke customer', '#f8fafc'], riwayat: ['🕘', 'Riwayat', 'Dibuat · Disetujui Super Admin · DP diterima', '#f8fafc'] };
      Object.entries(ringkas).forEach(([k, [ik, jd, isi, bg]]) => { const s = document.querySelector(`[data-so-bagian="${k}"]`); [...s.children].forEach(c => { c.style.display = 'none'; c.dataset.pvIsi = '1'; });
        s.insertAdjacentHTML('afterbegin', `<div data-pv-baris="${k}" style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px 16px;display:flex;align-items:center;gap:12px;${tandai}"><span style="font-size:22px;width:40px;height:40px;border-radius:12px;background:${bg};display:flex;align-items:center;justify-content:center">${ik}</span><span style="flex:1;min-width:0"><b style="font-size:15px">${jd}</b><div style="font-size:12.5px;color:#475569">${isi}</div></span><span data-pv-panah style="font-size:18px;color:#64748b">▸</span></div>`); });
      document.querySelector('main').scrollTo(0, 0);
    }, [ORD('A'), ORD('B'), tandai]);
    await foto(p, '2-baru');
    // dropdown Pembayaran dibuka
    await p.evaluate(() => { const s = document.querySelector('[data-so-bagian="bayar"]'); s.querySelectorAll('[data-pv-isi]').forEach(c => { c.style.display = ''; }); s.querySelector('[data-pv-panah]').textContent = '▾'; });
    await foto(p, '2-baru-buka');
    await b.close(); }

  // ================= 3. Kalkulator HPP =================
  { const { b, p } = await buka({ data: {}, user: ADMIN, viewport: PC, dpr: 1.5 });
    await keMenu(p, 'Kalkulator HPP'); await p.waitForTimeout(900);
    const nama = 'input[placeholder="Contoh: Kemeja PDL Almamater"]';
    await p.fill(nama, 'Kemeja PDH SMA Contoh'); const qty = p.locator('main input[type=number]').first(); await qty.fill('250'); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector('main').scrollTo(0, 230));
    await foto(p, '3-lama-isi');
    await keMenu(p, 'Dashboard'); await p.waitForTimeout(500); await keMenu(p, 'Kalkulator HPP'); await p.waitForTimeout(900);
    await p.evaluate(() => document.querySelector('main').scrollTo(0, 230));
    await foto(p, '3-lama-hilang');
    // usulan: isi dipulihkan + pita pemberitahuan
    await p.fill(nama, 'Kemeja PDH SMA Contoh'); await p.locator('main input[type=number]').first().fill('250'); await p.waitForTimeout(300);
    await p.evaluate((tandai) => { const kartu = document.querySelector('input[placeholder="Contoh: Kemeja PDL Almamater"]').closest('.rounded-2xl');
      kartu.insertAdjacentHTML('beforebegin', `<div style="display:flex;align-items:center;gap:12px;background:#eef2ff;border:1px solid #c7d2fe;border-radius:16px;padding:12px 16px;margin-bottom:24px;${tandai}"><span style="font-size:22px">♻️</span><span style="flex:1;font-size:14px;color:#312e81"><b>Hitungan terakhir dipulihkan</b> — “Kemeja PDH SMA Contoh”, 250 pcs · tersimpan otomatis 21.40 di perangkat ini</span><span style="background:#fff;border:1px solid #c7d2fe;color:#4338ca;border-radius:10px;padding:7px 12px;font-weight:800;font-size:13px">↺ Mulai baru</span></div>`);
      document.querySelector('main').scrollTo(0, 230); }, tandai);
    await foto(p, '3-baru');
    await b.close(); }

  // ================= 4. Popup Ambil / Setor =================
  for (const hp of [false, true]) {
    const { b, p } = await buka({ data: DATA, user: ADMIN, viewport: hp ? HP : PC, mobile: hp, dpr: 2 });
    await keMenu(p, 'Proses Produksi'); await p.waitForTimeout(700);
    await p.locator('main div').filter({ hasText: ORD('A') }).filter({ has: p.locator('button', { hasText: 'Update Pengerjaan' }) }).last().locator('button', { hasText: 'Update Pengerjaan' }).first().click(); await p.waitForTimeout(700);
    await p.evaluate(() => { const i = [...document.querySelectorAll('main label')].filter(x => x.innerText.trim() === 'Ambil').map(x => x.querySelector('input')).find(i => !i.checked && !i.disabled); i.click(); });
    await p.waitForTimeout(500);
    const pfx = hp ? '4hp' : '4pc';
    await foto(p, pfx + '-lama-ambil');
    // usulan: kotak Target / Sudah diambil / Sisa + tombol cepat
    const kotak = (judul, angka, siapa, tombol, warna) => `<div data-pv-kotak style="border:2px solid ${warna[0]};background:${warna[1]};border-radius:12px;padding:10px 12px;${tandai}">
      <div style="font-size:12px;font-weight:800;color:${warna[2]};margin-bottom:6px">${judul}</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;text-align:center">${angka.map(([l, v, c]) => `<div style="background:#fff;border-radius:9px;padding:6px 2px"><div style="font-size:10.5px;color:#64748b;font-weight:700">${l}</div><div style="font-size:20px;font-weight:900;color:${c}">${v}</div></div>`).join('')}</div>
      <div style="font-size:11.5px;color:#475569;margin-top:6px">${siapa}</div>
      <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">${tombol}</div></div>`;
    await p.evaluate(([html]) => { const box = document.querySelector('.fixed.inset-0 .max-w-md'); const isi = box.children[1]; isi.firstElementChild.insertAdjacentHTML('afterend', html);
      const jml = [...isi.querySelectorAll('span,div')].find(e => /^Maks:/.test(e.textContent.trim())); if (jml) jml.textContent = 'Maks: 12 pcs (sisa ukuran M)'; }, [kotak('📊 Ukuran M · tahap Cutter', [['Target', 20, '#0f172a'], ['Sudah diambil', 8, '#15803d'], ['Sisa', 12, '#dc2626']],
      'Sudah diambil: <b>Budi (contoh) 8 pcs</b>', `<span style="background:#2563eb;color:#fff;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:800">Ambil semua sisa (12)</span><span style="background:#fff;border:1px solid #93c5fd;color:#1d4ed8;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:800">6</span><span style="background:#fff;border:1px solid #93c5fd;color:#1d4ed8;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:800">10</span>`, ['#bfdbfe', '#eff6ff', '#1e40af'])]);
    await foto(p, pfx + '-baru-ambil');
    if (!hp) { // contoh Setor
      await p.evaluate(([html]) => { const box = document.querySelector('.fixed.inset-0 .max-w-md'); box.children[0].className = 'bg-green-600 text-white px-5 py-4'; box.children[0].querySelector('h3').textContent = 'Konfirmasi Setor Pekerjaan';
        box.children[0].querySelector('p').textContent = 'Isi jumlah pcs yang benar-benar disetor. Jika berbeda dari Ambil, stok tahap berikutnya mengikuti jumlah Setor.';
        const k = box.querySelector('[data-pv-kotak]'); k.outerHTML = html; [...box.querySelectorAll('span')].forEach(s => { if (s.textContent.trim() === 'Jumlah Ambil') s.textContent = 'Jumlah Setor'; if (/^Maks:/.test(s.textContent.trim())) s.textContent = 'Maks: 8 pcs (yang diambil)'; });
        [...box.querySelectorAll('div,span')].forEach(s => { if (s.textContent.trim() === 'Tanggal Ambil') s.textContent = 'Tanggal Setor'; });
        const ok = [...box.querySelectorAll('button')].find(x => /Ya, Ambil/.test(x.textContent)); if (ok) { ok.textContent = 'Ya, Setor'; ok.className = ok.className.replace(/bg-blue-\d+/g, 'bg-green-600'); } },
      [kotak('📊 Ukuran M · Budi (contoh)', [['Diambil', 8, '#0f172a'], ['Sudah setor', 0, '#15803d'], ['Belum setor', 8, '#dc2626']], 'Tahap Cutter ukuran M: target 20 · total sudah disetor semua pekerja 0', `<span style="background:#16a34a;color:#fff;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:800">Setor semua (8)</span>`, ['#bbf7d0', '#f0fdf4', '#166534'])]);
      await foto(p, pfx + '-baru-setor');
    }
    await b.close();
  }

  // ================= Halaman preview =================
  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Audit 4 poin: Buat lagi, SO ringkas, HPP, popup produksi</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}
.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:19px;margin:0 0 8px}img{max-width:100%;border:1px solid #e5e7eb;border-radius:10px;display:block;margin:6px 0 14px}
.j{display:inline-block;font-size:12px;font-weight:800;border-radius:6px;padding:2px 9px;margin-top:6px}.lama{background:#fee2e2;color:#991b1b}.baru{background:#dbeafe;color:#1e40af}
.cek{background:#fff7ed;border-left:4px solid #f97316;padding:10px 14px;border-radius:8px;margin:8px 0}.saran{background:#eff6ff;border-left:4px solid #3b82f6;padding:10px 14px;border-radius:8px;margin:8px 0}
.dua{display:grid;grid-template-columns:1fr 1fr;gap:14px}.hp{display:grid;grid-template-columns:1fr 1fr;gap:14px;max-width:640px}@media(max-width:760px){.dua,.hp{grid-template-columns:1fr}}
table.m{border-collapse:collapse;width:100%;font-size:14px}table.m td,table.m th{border:1px solid #e5e7eb;padding:7px 9px;text-align:left;vertical-align:top}table.m th{background:#f9fafb}
.q{background:#fef9c3;border-radius:10px;padding:12px 16px}</style></head><body><div class="w">
<h1>🔎 Audit 4 poin — temuan, usulan & preview</h1><div class="t">Tampilan asli aplikasi v2026.12.15-12 · data contoh · <b>Sekarang</b> = tampilan apa adanya · <b>Usulan</b> = rancangan (garis biru putus-putus = bagian baru) · <b>belum dikerjakan</b></div>

<div class="k"><h2>1. Barang SO yang sudah diorder masih bisa “Buat lagi”</h2>
<div class="cek"><b>Hasil cek:</b> benar, ini celah. Di Input Order → Dari Sales Order, tombol <b>“Buat lagi”</b> tetap muncul walaupun barang itu sudah jadi order (bahkan sudah di Proses Produksi). Saat disimpan juga tidak dicek. Akibatnya bisa terjadi <b>order dobel</b> → produksi dobel, upah dobel, stok/progres SO kacau.</div>
<span class="j lama">Sekarang</span>${img('1-lama')}
<div class="saran"><b>Usulan:</b><br>• Barang yang <b>sudah lengkap diorder</b> (jumlah pcs order = pcs SO) → tombol dikunci <b>🔒 Sudah lengkap</b>.<br>• Barang yang <b>baru sebagian</b> diorder → tombol <b>＋ Order sisa N pcs</b> (hanya ukuran yang belum diorder).<br>• Barang belum diorder → <b>Pakai</b> (seperti sekarang).<br>• Pengaman kedua: saat <b>Simpan</b> dicek lagi, jadi walau 2 admin membuka bersamaan tetap tidak bisa dobel.<br>• Untuk keadaan khusus (jahit ulang / ganti barang reject) hanya <b>Super Admin</b> lewat “Buat ulang” dengan <b>alasan wajib</b> (tercatat di riwayat).</div>
<span class="j baru">Usulan</span>${img('1-baru')}
<span class="j baru">Usulan — Super Admin menekan “Buat ulang”</span>${img('1-baru-ulang')}</div>

<div class="k"><h2>2. Detail SO di komputer terlalu ramai</h2>
<div class="cek"><b>Hasil cek:</b> di komputer semua bagian tampil sekaligus: kotak “Disetujui oleh…”, kartu Order produksi, kartu barang + rincian harga, Data pemesan, Pembayaran, Kirim & tagih, Link, Riwayat. Informasi order produksi juga muncul 2 kali (kartu Order & langkah).</div>
<span class="j lama">Sekarang</span>${img('2-lama')}
<div class="saran"><b>Usulan (fokus pada pesanan):</b><br>• Kiri = <b>Pesanan</b>: status order produksi ditempel langsung di tiap barang (🏭 ORD-…-A · Cutting / ⏳ belum jadi order · ＋ Buat order). Kartu “Order produksi” terpisah dihapus.<br>• Rincian harga per ukuran dilipat (“▸ Lihat rincian harga”). Data pemesan jadi 1 baris (“Lihat ▾”).<br>• Kotak “Disetujui oleh…” pindah ke Riwayat.<br>• Kanan = <b>baris ringkas (dropdown)</b>: 💰 Pembayaran, 🚚 Kirim & tagih, 🔗 Link, 🕘 Riwayat — masing-masing menampilkan 1 kalimat ringkas; klik untuk membuka.<br>• Di HP & iPad tetap pakai tab (sudah ada).</div>
<span class="j baru">Usulan</span>${img('2-baru')}
<span class="j baru">Usulan — dropdown Pembayaran dibuka</span>${img('2-baru-buka')}</div>

<div class="k"><h2>3. Kalkulator HPP: hitungan hilang saat pindah menu</h2>
<div class="cek"><b>Hasil cek:</b> benar. Hitungan yang sedang dikerjakan (nama produk, qty, bahan, upah, margin, harga, penawaran) hanya disimpan sementara. Begitu pindah menu (atau Refresh), hitungan kembali ke awal. Yang sudah ditekan <b>Simpan</b> ke Riwayat tetap aman.</div>
<div class="dua"><div><span class="j lama">Sekarang — sedang mengisi</span>${img('3-lama-isi')}</div><div><span class="j lama">Sekarang — pindah ke Dashboard lalu kembali</span>${img('3-lama-hilang')}</div></div>
<div class="saran"><b>Usulan:</b> hitungan yang sedang dikerjakan <b>disimpan otomatis di perangkat ini</b> (setiap ada perubahan, sesudah jeda ½ detik). Saat menu dibuka lagi (atau sesudah Refresh), hitungan dipulihkan dan muncul pita <b>“♻️ Hitungan terakhir dipulihkan”</b> + tombol <b>↺ Mulai baru</b>. Tidak dikirim ke Supabase → biaya tidak naik, aplikasi tidak lemot. Catatan: hanya di perangkat yang sama (HP lain tidak ikut).</div>
<span class="j baru">Usulan — kembali dari menu lain</span>${img('3-baru')}</div>

<div class="k"><h2>4. Popup Ambil / Setor tidak menampilkan jumlah</h2>
<div class="cek"><b>Hasil cek:</b> benar. Popup hanya menulis “Maks: 12 pcs”. Target, yang sudah diambil, sisa, dan siapa yang sudah mengambil ada di tabel di belakang popup, jadi admin harus menutup popup dulu.</div>
<span class="j lama">Sekarang (komputer)</span>${img('4pc-lama-ambil')}
<div class="saran"><b>Usulan:</b> di dalam popup ditambah kotak <b>📊 Target · Sudah diambil · Sisa</b> untuk ukuran itu, daftar siapa yang sudah mengambil, dan tombol cepat <b>“Ambil semua sisa (12)”</b>. Popup Setor: <b>Diambil · Sudah setor · Belum setor</b> + <b>“Setor semua (8)”</b>. Kolom jumlah tetap kosong sampai admin mengisi / menekan tombol (supaya tidak salah simpan).</div>
<div class="dua"><div><span class="j baru">Usulan — Ambil</span>${img('4pc-baru-ambil')}</div><div><span class="j baru">Usulan — Setor</span>${img('4pc-baru-setor')}</div></div>
<div class="hp"><div><span class="j lama">Sekarang (HP)</span>${img('4hp-lama-ambil')}</div><div><span class="j baru">Usulan (HP)</span>${img('4hp-baru-ambil')}</div></div></div>

<div class="k"><h2>Ringkasan pengaruh</h2><table class="m"><tr><th>Poin</th><th>Kecepatan</th><th>Biaya Supabase</th><th>Risiko</th></tr>
<tr><td>1. Kunci “Buat lagi”</td><td>Sama</td><td>Tidak naik</td><td>Rendah. Order lama tidak diubah. Barang yang dulu terlanjur dobel tetap terlihat (ditandai jumlah lebih).</td></tr>
<tr><td>2. SO ringkas</td><td>Sedikit lebih ringan (bagian tertutup tidak digambar)</td><td>Tidak naik</td><td>Rendah. Hanya tampilan, isi & tombol sama.</td></tr>
<tr><td>3. HPP simpan otomatis</td><td>Sama (simpan di perangkat, jeda ½ detik)</td><td>Tidak naik (tidak ke Supabase)</td><td>Rendah. Hanya di perangkat yang sama.</td></tr>
<tr><td>4. Jumlah di popup</td><td>Sama</td><td>Tidak naik</td><td>Rendah. Aturan batas maksimal tetap sama.</td></tr></table></div>

<div class="k q"><b>Pertanyaan untuk Anda:</b><br>1. “Buat ulang” untuk barang yang sudah lengkap: hanya <b>Super Admin + alasan</b> (saran), atau ditutup sama sekali?<br>2. Detail SO di komputer: <b>baris ringkas / dropdown</b> seperti preview (saran), atau tab seperti di iPad?<br>3. Popup Ambil: tombol cepat cukup <b>“Ambil semua sisa”</b> saja, atau juga tombol angka (6 / 10)?</div>
</div></body></html>`;
  const tujuan = path.join(__dirname, '..', '..', 'docs', 'preview-audit-4-poin.html'); fs.writeFileSync(tujuan, html);
  console.log('selesai', tujuan, Math.round(html.length / 1024) + ' KB');
})();
