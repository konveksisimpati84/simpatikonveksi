// Preview (belum dikerjakan): 1) DP dihapus → SO kembali "Menunggu DP" (SO, link customer, Input Order)
// 2) Gambar desain diunggah di Sales Order → otomatis terisi saat Input Order "Dari SO".
// Layar asli aplikasi + data contoh; bagian bergaris biru putus-putus = usulan yang ditempel sementara (hanya untuk gambar).
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-so-hapus-dp-desain'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const ADMIN = { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso };
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const kaos = (warna, teks, belakang) => 'data:image/svg+xml;base64,' + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#f1f5f9"/><path d="M140 40 L110 55 L60 95 L85 135 L115 118 L115 270 L285 270 L285 118 L315 135 L340 95 L290 55 L260 40 Q200 75 140 40 Z" fill="${warna}" stroke="#0f172a" stroke-width="3"/>${belakang ? `<text x="200" y="150" font-family="Arial" font-weight="900" font-size="54" text-anchor="middle" fill="#fff">10</text><text x="200" y="200" font-family="Arial" font-weight="700" font-size="22" text-anchor="middle" fill="#fff">${teks}</text>` : `<text x="200" y="170" font-family="Arial" font-weight="900" font-size="24" text-anchor="middle" fill="#fff">${teks}</text>`}</svg>`).toString('base64');
const D1 = kaos('#1d4ed8', 'SMA CONTOH'), D2 = kaos('#1d4ed8', 'NAMA', true), T1 = kaos('#0f766e', 'TOPI');
const dasar = (n, extra) => ({ id: 'SO-p' + n, nomor: `SO-${YYMM}-000${n}`, tanggal: HARI_INI, deadline: '2027-01-20', pemesan: 'Bapak Andi (contoh)', clientId: 'C1', instansi: 'SMA Contoh Sepanjang', marketing: 'Rina (contoh)', hpCustomer: '0800-0000-0000',
  items: [{ id: 'k', tipe: 'satuan', jenis: 'Kaos Olahraga', sizes: sz({ S: 10, M: 20, L: 15 }, 60000) }, { id: 't', tipe: 'satuan', jenis: 'Topi', sizes: sz({ 'All size': 45 }, 25000) }],
  dpMode: 'persen', dpPersen: 30, disetujuiAt: iso, disetujuiOleh: 'Super Admin', isDeleted: false, _syncUpdatedAt: iso, ...extra });
const kepDiterima = { id: 'k0', status: 'diterima', nominal: 1000000, tanggal: HARI_INI, metode: 'Transfer', masukKe: 'Bank', oleh: 'Budi (contoh)', at: iso };
const riwayatAwal = [{ at: iso, oleh: 'Rina (contoh)', aksi: 'Dibuat' }, { at: iso, oleh: 'Super Admin', aksi: 'Disetujui' }];
// 1: keadaan SEKARANG setelah DP dihapus (status tetap Siap produksi)
const SO1 = dasar(1, { status: 'siap', siapAt: iso, dpDiterima: 0, shareToken: 'SOL-11111111111111111111', dpKeputusan: [{ ...kepDiterima, status: 'dihapus', dihapusOleh: 'Super Admin', dihapusAt: iso }],
  riwayat: [...riwayatAwal, { at: iso, oleh: 'Budi (contoh)', aksi: 'DP diterima', ket: 'Rp 1.000.000' }, { at: iso, oleh: 'Super Admin', aksi: 'Pembayaran dihapus', ket: 'Rp 1.000.000' }] });
// 2: USULAN setelah DP dihapus (status kembali Menunggu DP) — tampilan aslinya status tungguDp
const SO2 = { ...SO1, id: 'SO-p2', nomor: `SO-${YYMM}-0002`, status: 'tungguDp', siapAt: '', shareToken: 'SOL-22222222222222222222' };
// 3: SO dengan DP diterima (untuk popup hapus DP & Input Order Dari SO)
const SO3 = dasar(3, { status: 'siap', siapAt: iso, dpDiterima: 1000000, dpKeputusan: [kepDiterima], riwayat: riwayatAwal });
const DATA = { accounts: [ADMIN], salesOrders: [SO1, SO2, SO3], clients: [{ id: 'C1', name: 'Bapak Andi (contoh)', clientDpPayments: [], _syncUpdatedAt: iso }],
  templates: { companyName: 'Simpati Konveksi', paymentBank1: 'BANK CONTOH', paymentBank1No: '000 111 2222', paymentBank1Name: 'Simpati Konveksi' }, _timestamps: { accounts: iso, salesOrders: iso, clients: iso } };
const keMenu = (p, l) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)).click(), l);
const foto = async (p, nama, opt = {}) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 84, ...opt }); console.log('foto', nama); };
const fotoEl = async (p, sel, nama, pad = 12) => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'start' }), sel); await p.waitForTimeout(300);
  const r = await p.evaluate(s => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }, sel);
  const vp = p.viewportSize(); const y = Math.max(0, r.y - pad); await foto(p, nama, { clip: { x: Math.max(0, r.x - pad), y, width: Math.min(r.w + pad * 2, vp.width), height: Math.min(r.h + pad * 2, vp.height - y) } }); };
const T = 'outline:2.5px dashed #3b82f6;outline-offset:3px;';
const bukaSO = async (p, no) => { await keMenu(p, 'Sales Order'); await p.waitForTimeout(700); await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="${no}"]`); await p.waitForTimeout(800); };

(async () => {
  const PC = { width: 1366, height: 1000 }, HP = { width: 390, height: 844 };
  // ---------- 1. SEKARANG: SO setelah DP dihapus ----------
  { const { b, p } = await buka({ data: DATA, user: ADMIN, viewport: PC, dpr: 2 });
    await bukaSO(p, SO1.nomor); await foto(p, '1a-sekarang-so');
    await p.click('[data-so-tab="riwayat"]').catch(() => {}); await p.waitForTimeout(400); await fotoEl(p, '[data-so-bagian="riwayat"]', '1b-sekarang-riwayat');
    await keMenu(p, 'Input Order'); await p.waitForTimeout(700); await p.click('[data-io-sumber-btn="so"]').catch(() => {}); await p.waitForTimeout(300);
    await p.evaluate(() => { const s = document.querySelector('[data-io-pilih-so]'); s.size = 4; s.style.height = 'auto'; document.querySelector('[data-io-sumber]').parentElement.setAttribute('data-pv-io', ''); });
    await fotoEl(p, '[data-pv-io]', '1c-sekarang-input-order', 14);
    await b.close(); }
  { const { b, p } = await buka({ tamu: true, mobile: true, viewport: HP, dpr: 2, hash: '#so=' + SO1.shareToken, data: DATA });
    await p.waitForTimeout(1200); await foto(p, '1d-sekarang-link-customer'); await b.close(); }

  // ---------- 2. USULAN: popup hapus DP yang lebih jelas ----------
  { const { b, p } = await buka({ data: DATA, user: ADMIN, viewport: PC, dpr: 2 });
    await bukaSO(p, SO3.nomor); await p.click('[data-so-tab="bayar"]').catch(() => {}); await p.waitForTimeout(400);
    await p.click('[data-so-bayar-lain]'); await p.waitForTimeout(200); await p.click('[data-so-bayar-hapus]'); await p.waitForTimeout(300);
    await p.evaluate((T) => { const t = document.querySelector('[data-so-bayar-hapus-tanya]'); t.className = ''; t.innerHTML = `<div style="margin-top:10px;background:#fff;border:2px solid #fca5a5;border-radius:16px;padding:14px 16px;box-shadow:0 10px 30px #0f172a22;color:#0f172a;${T}">
      <div style="font-size:16px;font-weight:900;color:#b91c1c">🗑 Hapus DP 1 Rp 1.000.000?</div>
      <div style="font-size:13px;color:#334155;margin-top:4px">Pakai ini bila DP <b>ternyata belum masuk</b> / salah konfirmasi.</div>
      <div style="background:#fef2f2;border-radius:12px;padding:10px 12px;margin-top:10px;font-size:13px;line-height:1.6">Yang terjadi:<br>
        ↩️ Status SO kembali <b>⏳ Menunggu DP</b><br>📱 Link customer kembali menampilkan <b>tagihan DP & rekening</b> (customer bisa upload bukti lagi)<br>
        🔒 SO <b>tidak bisa dipilih</b> di Input Order sampai DP diterima lagi<br>💰 Saldo DP klien & kas/bank dikoreksi otomatis</div>
      <label style="display:block;font-size:12px;font-weight:800;margin-top:10px">Alasan <span style="color:#dc2626">* wajib</span></label>
      <div style="border:1px solid #cbd5e1;border-radius:10px;padding:9px 11px;font-size:13.5px;margin-top:4px">DP belum masuk rekening (salah konfirmasi)</div>
      <label style="display:flex;gap:8px;align-items:center;font-size:12.5px;margin-top:8px"><span style="width:18px;height:18px;border-radius:5px;background:#2563eb;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:12px">✓</span> Tampilkan alasan ke customer di link (“DP sebelumnya belum kami terima: …”)</label>
      <div style="display:flex;gap:8px;margin-top:12px"><span style="flex:1;text-align:center;background:#dc2626;color:#fff;font-weight:900;border-radius:12px;padding:10px">Ya, hapus & kembalikan ke Menunggu DP</span><span style="border:1px solid #cbd5e1;border-radius:12px;padding:10px 16px;font-weight:700">Tidak</span></div></div>`; }, T);
    await fotoEl(p, '[data-so-bagian="bayar"]', '2a-usulan-popup-hapus-dp');
    await b.close(); }

  // ---------- 3. USULAN: SO setelah DP dihapus ----------
  { const { b, p } = await buka({ data: DATA, user: ADMIN, viewport: PC, dpr: 2 });
    await bukaSO(p, SO2.nomor);
    await p.evaluate((T) => { const tabs = document.querySelector('[data-so-tabs]'); tabs.insertAdjacentHTML('beforebegin', `<div style="background:#fff7ed;border:2px solid #fdba74;border-radius:16px;padding:12px 14px;color:#7c2d12;font-size:13.5px;${T}">
      <b style="font-size:14.5px">↩️ DP Rp 1.000.000 dihapus — status kembali ⏳ Menunggu DP</b><br>Oleh Super Admin · hari ini · Alasan: <i>DP belum masuk rekening (salah konfirmasi)</i><br>
      <span style="font-size:12.5px;color:#9a3412">Link customer sudah kembali menampilkan tagihan DP. Bila DP sudah benar-benar masuk, catat lagi di tab 💰 Bayar.</span></div>`); }, T);
    await foto(p, '3a-usulan-so-menunggu-dp');
    await p.click('[data-so-tab="riwayat"]').catch(() => {}); await p.waitForTimeout(400);
    await p.evaluate((T) => { const r = document.querySelector('[data-so-bagian="riwayat"]'); const w = [...r.querySelectorAll('*')].reverse().find(e => e.children.length === 0 && /Pembayaran dihapus/.test(e.textContent));
      const box = w ? (w.closest('li') || w.parentElement.parentElement) : r; box.insertAdjacentHTML('afterend', `<div style="margin:6px 0 6px 0;padding:8px 12px;border-radius:12px;background:#fff7ed;border:1px solid #fdba74;font-size:13px;color:#7c2d12;${T}">↩️ <b>Status kembali ke Menunggu DP</b> · Super Admin · alasan: DP belum masuk rekening (salah konfirmasi)</div>`); }, T);
    await fotoEl(p, '[data-so-bagian="riwayat"]', '3b-usulan-riwayat');
    await b.close(); }
  { const { b, p } = await buka({ tamu: true, mobile: true, viewport: HP, dpr: 2, hash: '#so=' + SO2.shareToken, data: DATA });
    await p.waitForTimeout(1200);
    await p.evaluate((T) => { const x = document.querySelector('[data-sos-bayar]'); if (x) x.insertAdjacentHTML('afterbegin', `<div style="background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:10px 12px;margin-bottom:10px;font-size:13px;color:#991b1b;${T}"><b>DP sebelumnya belum kami terima:</b> DP belum masuk rekening. Silakan transfer / kirim bukti lagi.</div>`); }, T);
    await p.evaluate(() => { const x = document.querySelector('[data-sos-bayar]'); if (x) x.scrollIntoView({ block: 'center' }); }); await foto(p, '3c-usulan-link-customer'); await b.close(); }

  // ---------- 4. USULAN: gambar desain di SO → otomatis di Input Order ----------
  { const { b, p } = await buka({ data: DATA, user: ADMIN, viewport: PC, dpr: 2 });
    await bukaSO(p, SO3.nomor); await p.click('[data-so-tab="pesanan"]').catch(() => {}); await p.waitForTimeout(400);
    await p.evaluate(([D1, D2, T1, T]) => { const kotak = (src, l) => src ? `<div style="text-align:center"><img src="${src}" style="width:110px;height:82px;object-fit:cover;border-radius:10px;border:1px solid #cbd5e1"><div style="font-size:11px;font-weight:800;color:#475569;margin-top:2px">${l}</div></div>`
        : `<div style="width:110px;height:82px;border:2px dashed #93c5fd;background:#eff6ff;border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#1d4ed8;font-size:12px;font-weight:800">＋ ${l}</div>`;
      const items = [...document.querySelectorAll('[data-so-barang-item]')];
      [[D1, D2], [T1, '']].forEach(([a, c], i) => { const it = items[i]; if (!it) return; it.insertAdjacentHTML('beforeend', `<div style="margin-top:10px;padding:10px;border-radius:12px;background:#f8fafc;${T}"><div style="font-size:12px;font-weight:900;color:#334155;margin-bottom:6px">🎨 Gambar desain ${i === 0 ? '<span style="font-weight:600;color:#64748b">(2 gambar)</span>' : '<span style="font-weight:600;color:#64748b">(1 gambar)</span>'}</div><div style="display:flex;gap:10px;align-items:center">${kotak(a, 'Depan')}${kotak(c, 'Belakang')}<div style="font-size:11.5px;color:#64748b;max-width:260px">Ketuk gambar untuk memperbesar. Gambar ini <b>otomatis ikut</b> saat Input Order dari SO.</div></div></div>`); }); }, [D1, D2, T1, T]);
    await fotoEl(p, '[data-so-barang]', '4a-usulan-desain-di-so');
    await keMenu(p, 'Input Order'); await p.waitForTimeout(700); await p.click('[data-io-sumber-btn="so"]').catch(() => {});
    await p.selectOption('[data-io-pilih-so]', SO3.id); await p.waitForTimeout(300); await p.click('[data-io-pakai="k|"]'); await p.waitForTimeout(500);
    await p.evaluate(([D1, D2, T]) => { const k = [...document.querySelectorAll('[data-gambar-kotak]')]; [D1, D2].forEach((src, i) => { const x = k[i]; if (!x) return; x.style.cssText += T; x.innerHTML = `<div style="position:relative;width:100%;height:100%;min-height:150px"><img src="${src}" style="width:100%;height:100%;min-height:150px;object-fit:contain;border-radius:10px;background:#f1f5f9"><span style="position:absolute;left:8px;top:8px;background:#2563eb;color:#fff;font-size:11px;font-weight:900;padding:3px 8px;border-radius:8px">📄 dari SO</span></div>`; }); }, [D1, D2, T]);
    await p.evaluate(() => { const k = document.querySelector('[data-gambar-kotak]'); k.scrollIntoView({ block: 'center' }); }); await foto(p, '4b-usulan-input-order-otomatis');
    await b.close(); }
  console.log('selesai');
})().catch(e => { console.error(e); process.exit(1); });
