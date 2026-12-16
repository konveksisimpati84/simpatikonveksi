// Preview (belum dikerjakan): Proses Produksi lebih menarik + pilihan tampilan Kartu / Daftar ke bawah,
// popup konfirmasi pilih karyawan yang lebih jelas, dan karyawan Nonaktif disembunyikan dari menu harian.
// Bagian baru ditempel ke layar aplikasi asli (data contoh). Kode aplikasi tidak diubah.
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const { DATA: DATA_ASLI } = require('./audit-produksi.cjs');
// Gambar desain contoh (kaos sederhana, SVG) — 4 order punya desain, 1 belum
const kaos = (warna, teks) => 'data:image/svg+xml;base64,' + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#f1f5f9"/><path d="M140 40 L110 55 L60 95 L85 135 L115 118 L115 270 L285 270 L285 118 L315 135 L340 95 L290 55 L260 40 Q200 80 140 40 Z" fill="${warna}" stroke="#0f172a33" stroke-width="3"/><text x="200" y="185" font-family="Arial" font-weight="900" font-size="30" fill="#fff" text-anchor="middle">${teks}</text></svg>`).toString('base64');
const DATA = JSON.parse(JSON.stringify(DATA_ASLI));
[['#1d4ed8', 'SMA'], ['#dc2626', 'SMP'], ['#0f766e', 'PT'], ['#f59e0b', 'TK']].forEach(([w, t], i) => { DATA.orders[i].designImage1 = kaos(w, t); });
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-produksi-baru'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date();
const TAHAP = [['cutting', 'Cutting', '✂️'], ['sablon', 'Sablon', '🎨'], ['jahit', 'Jahit', '🧵'], ['finishing', 'Finishing', '🧺']];
const nama = (id) => (DATA.employees.find(e => e.id === id) || {}).name || id;
const hari = (d) => Math.round((new Date(d + 'T00:00:00') - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const tglPendek = (d) => { const x = new Date(d + 'T00:00:00'); return `${x.getDate()} ${BLN[x.getMonth()]}`; };
// Ringkasan per order dari data contoh (cara hitung yang sama akan dipakai di aplikasi)
const info = DATA.orders.map(o => {
  const tahap = TAHAP.map(([k, l, ik]) => { const pr = (o.progress || {})[k] || {}; const setor = (pr.workLogs || []).filter(w => w.checkAfter).reduce((a, w) => a + (w.submittedQty || w.qty || 0), 0);
    const st = pr.status === 'Selesai' ? 'selesai' : pr.status === 'Proses' ? 'proses' : 'belum'; return { k, l, ik, st, persen: st === 'selesai' ? 100 : Math.min(100, Math.round(setor / o.total * 100)), setor, karyawan: (pr.employees || []).map(nama) }; });
  const aktif = tahap.find(t => t.st === 'proses') || null; const selesai = tahap.filter(t => t.st === 'selesai').length;
  const sisa = hari(o.deadline); const warna = sisa < 0 ? '#ef4444' : sisa <= 7 ? '#f97316' : aktif ? '#eab308' : '#3b82f6';
  return { o, img: o.designImage1 || null, tahap, aktif, selesai, sisa, warna, total: Math.round(tahap.reduce((a, t) => a + t.persen, 0) / tahap.length) };
});
const S = { kartu: 'background:#fff;border:1px solid #e2e8f0;border-radius:18px;box-shadow:0 1px 3px #0f172a12', chip: 'display:inline-flex;align-items:center;gap:4px;border-radius:999px;font-weight:800;white-space:nowrap' };
const T = 'outline:2.5px dashed #3b82f6;outline-offset:3px;';
const dl = (x) => { const s = x.sisa; const [bg, c, t] = s < 0 ? ['#fee2e2', '#b91c1c', `Lewat ${-s} hari`] : s <= 7 ? ['#ffedd5', '#c2410c', `${s} hari lagi`] : ['#f1f5f9', '#334155', `${s} hari lagi`]; return `<span style="${S.chip};background:${bg};color:${c};padding:3px 9px;font-size:12px">⏰ ${t} · ${tglPendek(x.o.deadline)}</span>`; };
const pillTahap = (t, kecil) => { const [bg, c, b] = t.st === 'selesai' ? ['#dcfce7', '#15803d', '#bbf7d0'] : t.st === 'proses' ? ['#dbeafe', '#1d4ed8', '#93c5fd'] : ['#f8fafc', '#94a3b8', '#e2e8f0'];
  return `<span style="${S.chip};background:${bg};color:${c};border:1px solid ${b};padding:${kecil ? '2px 7px' : '4px 9px'};font-size:${kecil ? 11 : 12}px">${t.st === 'selesai' ? '✓' : t.st === 'proses' ? '●' : '○'} ${t.l}${t.st === 'proses' ? ` ${t.persen}%` : ''}</span>`; };
const bar = (p, c = '#2563eb', h = 8) => `<div style="height:${h}px;background:#e2e8f0;border-radius:99px;overflow:hidden"><div style="width:${p}%;height:100%;background:${c};border-radius:99px"></div></div>`;
const statusTeks = (x) => x.aktif ? `${x.aktif.ik} ${x.aktif.l}` : x.selesai === TAHAP.length ? '✅ Siap kirim' : '⏳ Antrean';
const orang = (x) => x.aktif && x.aktif.karyawan.length ? `👥 ${x.aktif.karyawan.join(', ')}` : '<span style="color:#94a3b8">👥 Belum ada karyawan</span>';

const kartu = (x) => `<div style="${S.kartu};overflow:hidden;display:flex;flex-direction:column">
  <div style="height:6px;background:${x.warna}"></div>
  ${x.img ? `<div style="position:relative;height:120px;background:#f1f5f9"><img src="${x.img}" style="width:100%;height:100%;object-fit:cover"><span style="position:absolute;right:8px;bottom:8px;background:#0f172acc;color:#fff;font-size:11px;font-weight:800;padding:3px 8px;border-radius:8px">🔍 Perbesar</span></div>` : `<div style="height:120px;background:#f8fafc;display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:12.5px;font-weight:700;border-bottom:1px dashed #e2e8f0">👕 Belum ada gambar desain</div>`}
  <div style="padding:14px 16px;display:flex;flex-direction:column;gap:9px;flex:1">
    <div style="display:flex;justify-content:space-between;align-items:center"><span style="font:800 12px monospace;color:#64748b">${x.o.id}</span><span style="${S.chip};background:#eef2ff;color:#4338ca;padding:3px 10px;font-size:12px">${statusTeks(x)}</span></div>
    <div><div style="font-size:17px;font-weight:900;color:#0f172a;line-height:1.2">${x.o.client}</div><div style="font-size:13px;color:#475569;margin-top:2px">👕 ${x.o.type} · <b>${x.o.total} pcs</b></div></div>
    <div>${dl(x)}</div>
    <div style="display:flex;flex-wrap:wrap;gap:5px">${x.tahap.map(t => pillTahap(t, true)).join('')}</div>
    <div><div style="display:flex;justify-content:space-between;font-size:11.5px;color:#64748b;margin-bottom:4px"><span>Tahap ${Math.min(x.selesai + 1, TAHAP.length)} dari ${TAHAP.length}</span><b style="color:#0f172a">${x.total}%</b></div>${bar(x.total)}</div>
    <div style="font-size:12.5px;color:#334155">${orang(x)}</div>
    <div style="display:flex;gap:8px;margin-top:auto"><span style="flex:1;text-align:center;padding:9px;border-radius:12px;background:#2563eb;color:#fff;font-weight:800;font-size:14px">✏️ Update Pengerjaan</span><span style="padding:9px 11px;border-radius:12px;border:1px solid #e2e8f0;color:#64748b;font-size:14px">☆</span></div>
  </div></div>`;
const baris = (x, hp) => hp ? `<div style="${S.kartu};display:flex;overflow:hidden">
  <div style="width:5px;background:${x.warna};flex:none"></div>
  <div style="padding:10px 0 10px 10px;display:flex;align-items:center">${x.img ? `<img src="${x.img}" style="width:54px;height:54px;border-radius:12px;object-fit:cover;flex:none;border:1px solid #e2e8f0">` : `<div style="width:54px;height:54px;border-radius:12px;background:#f1f5f9;flex:none;display:flex;align-items:center;justify-content:center;font-size:22px;color:#cbd5e1">👕</div>`}</div>
  <div style="flex:1;min-width:0;padding:10px 12px;display:flex;flex-direction:column;gap:6px">
    <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b style="font-size:15px;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${x.o.client}</b><span style="font-size:12px;font-weight:800;color:${x.sisa <= 7 ? '#c2410c' : '#475569'};white-space:nowrap">⏰ ${x.sisa} hr</span></div>
    <div style="font-size:12px;color:#64748b">${x.o.id.slice(-4)} · ${x.o.type} · ${x.o.total} pcs</div>
    <div style="display:flex;align-items:center;gap:8px"><span style="font-size:12px;font-weight:800;color:#1d4ed8;white-space:nowrap">${statusTeks(x)}</span><div style="flex:1">${bar(x.total, '#2563eb', 6)}</div><b style="font-size:12px">${x.total}%</b></div>
  </div>
  <div style="display:flex;align-items:center;padding-right:10px;color:#2563eb;font-size:22px;font-weight:900">›</div></div>`
  : `<div style="display:grid;grid-template-columns:6px 60px 1.6fr 1.6fr 1fr 1.1fr 1.2fr 120px;align-items:center;gap:14px;padding:12px 14px 12px 0;border-bottom:1px solid #f1f5f9;background:#fff">
  <div style="align-self:stretch;background:${x.warna};border-radius:0 4px 4px 0"></div>
  ${x.img ? `<img src="${x.img}" style="width:60px;height:60px;border-radius:12px;object-fit:cover;flex:none;border:1px solid #e2e8f0">` : `<div style="width:60px;height:60px;border-radius:12px;background:#f1f5f9;flex:none;display:flex;align-items:center;justify-content:center;font-size:22px;color:#cbd5e1">👕</div>`}
  <div style="min-width:0"><div style="font-weight:900;color:#0f172a;font-size:15px">${x.o.client}</div><div style="font-size:12px;color:#64748b"><span style="font-family:monospace;font-weight:700">${x.o.id}</span> · ${x.o.type} · ${x.o.total} pcs</div></div>
  <div style="display:flex;flex-wrap:wrap;gap:4px">${x.tahap.map(t => pillTahap(t, true)).join('')}</div>
  <div><div style="font-size:12px;font-weight:800;margin-bottom:4px">${x.total}%</div>${bar(x.total, '#2563eb', 6)}</div>
  <div>${dl(x)}</div>
  <div style="font-size:12px;color:#334155;min-width:0">${orang(x)}</div>
  <div style="text-align:right"><span style="padding:8px 12px;border-radius:10px;background:#2563eb;color:#fff;font-weight:800;font-size:13px;white-space:nowrap">✏️ Update</span></div></div>`;
const jml = (f) => info.filter(f).length;
const kepala = (mode, hp) => `<div data-pv style="display:flex;flex-direction:column;gap:12px;margin-bottom:14px">
  <div style="display:flex;gap:10px;${hp ? 'overflow-x:auto;padding-bottom:2px' : ''}">${[['🏭', 'Sedang dikerjakan', jml(x => x.aktif), '#dbeafe'], ['⏰', 'Deadline ≤ 7 hari', jml(x => x.sisa >= 0 && x.sisa <= 7), '#ffedd5'], ['🔴', 'Terlambat', jml(x => x.sisa < 0), '#fee2e2'], ['⏳', 'Antrean', jml(x => !x.aktif && x.selesai < TAHAP.length), '#f1f5f9']]
    .map(([ik, l, n, bg]) => `<div style="${S.kartu};flex:${hp ? '0 0 auto' : '1'};display:flex;align-items:center;gap:10px;padding:10px 14px"><span style="width:36px;height:36px;border-radius:12px;background:${bg};display:flex;align-items:center;justify-content:center;font-size:18px">${ik}</span><div><div style="font-size:20px;font-weight:900;line-height:1">${n}</div><div style="font-size:11.5px;color:#64748b;white-space:nowrap">${l}</div></div></div>`).join('')}</div>
  <div style="display:flex;gap:8px;align-items:center;flex-wrap:${hp ? 'wrap' : 'nowrap'}">
    <div style="${S.kartu};flex:1;min-width:${hp ? '100%' : '0'};padding:10px 14px;color:#94a3b8;font-size:14px">🔍 Cari order, klien, barang…</div>
    ${hp ? '' : `<div style="${S.kartu};padding:10px 14px;font-size:14px;color:#334155;white-space:nowrap">↕ Deadline terdekat ▾</div>`}
    <div style="display:flex;background:#e2e8f0;border-radius:14px;padding:4px;gap:4px;${T}">${[['kartu', '▦ Kartu'], ['daftar', '☰ Daftar']].map(([k, l]) => `<span style="padding:7px 14px;border-radius:10px;font-weight:800;font-size:13px;white-space:nowrap;${mode === k ? 'background:#fff;color:#1d4ed8;box-shadow:0 1px 3px #0002' : 'color:#475569'}">${l}</span>`).join('')}</div>
  </div>
  <div style="display:flex;gap:6px;${hp ? 'overflow-x:auto' : 'flex-wrap:wrap'}">${[['Semua', info.length, true], ...TAHAP.map(([k, l, ik]) => [`${ik} ${l}`, jml(x => x.aktif && x.aktif.k === k)]), ['⏳ Antrean', jml(x => !x.aktif && x.selesai < TAHAP.length)]]
    .map(([l, n, on]) => `<span style="${S.chip};padding:6px 12px;font-size:12.5px;${on ? 'background:#1e293b;color:#fff' : 'background:#fff;color:#334155;border:1px solid #e2e8f0'}">${l} <span style="opacity:.7">${n}</span></span>`).join('')}
    <span style="${S.chip};padding:6px 12px;font-size:12.5px;background:#fff;color:#334155;border:1px solid #e2e8f0">🎨 Warna ▾</span></div>
</div>`;
const isiDaftar = (mode, hp) => {
  const urut = [...info].sort((a, b) => a.sisa - b.sisa);
  if (mode === 'kartu') return `<div style="display:grid;grid-template-columns:repeat(${hp ? 1 : 3},minmax(0,1fr));gap:14px">${urut.map(kartu).join('')}</div>`;
  if (hp) return `<div style="display:flex;flex-direction:column;gap:8px">${urut.map(x => baris(x, true)).join('')}</div>`;
  return `<div style="${S.kartu};overflow:hidden"><div style="display:grid;grid-template-columns:6px 60px 1.6fr 1.6fr 1fr 1.1fr 1.2fr 120px;gap:14px;padding:10px 14px 10px 0;background:#f8fafc;font-size:11px;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:.04em"><span></span><span>Desain</span><span>Order</span><span>Tahap</span><span>Progres</span><span>Deadline</span><span>Karyawan</span><span></span></div>${urut.map(x => baris(x, false)).join('')}</div>`;
};
const LABEL = (t) => `<div data-pv style="position:fixed;top:8px;right:12px;z-index:9999;background:#1d4ed8;color:#fff;font:800 13px sans-serif;padding:6px 12px;border-radius:10px;box-shadow:0 2px 8px #0003">${t}</div>`;
const keMenu = (p, l) => p.evaluate(l => { const b = [...document.querySelectorAll('aside button, nav button, button')].find(e => e.innerText.trim().startsWith(l) && e.offsetParent); if (b) b.click(); return !!b; }, l);
const foto = async (p, nama, full = false) => { await p.waitForTimeout(350); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 84, fullPage: full }); console.log('foto', nama); };
// Ganti isi daftar produksi (kotak Cari, Filter Warna, kartu) dengan tampilan baru
const pasangDaftar = (p, html, label) => p.evaluate(([html, label]) => {
  document.querySelectorAll('[data-pv]').forEach(e => e.remove()); document.querySelectorAll('[data-pv-sembunyi]').forEach(e => { e.style.display = ''; e.removeAttribute('data-pv-sembunyi'); });
  const cari = document.querySelector('input[placeholder^="Cari ID order"]'); let induk = cari; while (induk && !(induk.parentElement && [...induk.parentElement.children].some(c => /Update Pengerjaan/.test(c.innerText || '')))) induk = induk.parentElement;
  const wadah = induk.parentElement; const tabBar = [...wadah.children].find(c => /Riwayat Produksi/.test(c.innerText || ''));
  [...wadah.children].forEach(c => { if (c !== tabBar) { c.setAttribute('data-pv-sembunyi', '1'); c.style.display = 'none'; } });
  wadah.insertAdjacentHTML('beforeend', '<div data-pv>' + html + '</div>'); document.body.insertAdjacentHTML('beforeend', label);
  const h = [...document.querySelectorAll('main h1, main h2')].find(e => /Pantau Alur Produksi/.test(e.textContent)); if (h) { h.textContent = '🏭 Proses Produksi'; const s = h.nextElementSibling; if (s && /Lacak/.test(s.textContent)) s.textContent = 'Pantau tiap order: tahap, progres, deadline, dan siapa yang mengerjakan.'; }
  (document.querySelector('main') || document.scrollingElement).scrollTo(0, 0); window.scrollTo(0, 0);
}, [html, label]);

(async () => {
  // ===== Komputer =====
  { const { b, p, errs } = await buka({ data: DATA, viewport: { width: 1366, height: 900 }, dpr: 1.5 });
    await keMenu(p, 'Proses Produksi'); await p.waitForTimeout(900);
    await foto(p, '0-sekarang-pc');
    await pasangDaftar(p, kepala('kartu') + isiDaftar('kartu'), LABEL('USULAN · tampilan Kartu')); await foto(p, '1-pc-kartu');
    await pasangDaftar(p, kepala('daftar') + isiDaftar('daftar'), LABEL('USULAN · tampilan Daftar ke bawah')); await foto(p, '2-pc-daftar');
    // Detail: tahap jadi langkah bergaris + pilih karyawan lebih besar
    await p.evaluate(() => { document.querySelectorAll('[data-pv]').forEach(e => e.remove()); document.querySelectorAll('[data-pv-sembunyi]').forEach(e => { e.style.display = ''; }); });
    const ORD = DATA.orders[0].id;
    await p.locator('main div').filter({ hasText: ORD }).filter({ has: p.locator('button', { hasText: 'Update Pengerjaan' }) }).last().locator('button', { hasText: 'Update Pengerjaan' }).first().click(); await p.waitForTimeout(800);
    const x = info[0];
    await p.evaluate(([x, T, TAHAP]) => {
      const lbl = [...document.querySelectorAll('main label')].find(l => l.textContent.trim() === 'Pilih Karyawan Aktif'); const grid = lbl.nextElementSibling;
      const pilih = ['Budi (contoh)', 'Sari (contoh)'];
      grid.outerHTML = `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;${T}">${['Budi (contoh)', 'Sari (contoh)', 'Bayu (contoh)'].map(n => { const on = pilih.includes(n);
        return `<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;border:2px solid ${on ? '#2563eb' : '#e2e8f0'};background:${on ? '#eff6ff' : '#fff'}"><span style="width:38px;height:38px;border-radius:999px;background:${on ? '#2563eb' : '#e2e8f0'};color:${on ? '#fff' : '#475569'};display:flex;align-items:center;justify-content:center;font-weight:900">${n[0]}</span><div style="flex:1;min-width:0"><div style="font-weight:900;font-size:14.5px;color:#0f172a">${n}</div><div style="font-size:11.5px;color:${on ? '#1d4ed8' : '#94a3b8'};font-weight:700">${on ? '✓ Ditugaskan' : 'Ketuk untuk menugaskan'}</div></div></div>`; }).join('')}</div>`;
      lbl.textContent = '👥 Karyawan yang mengerjakan Cutting';
      const info = [...document.querySelectorAll('main h3')].find(h => /Info Order/.test(h.textContent)); const kartu = info.closest('div.rounded-xl, div[class*="rounded"]') || info.parentElement;
      const step = `<div data-pv style="background:#fff;border:1px solid #e2e8f0;border-radius:18px;padding:16px 18px;margin-bottom:16px;${T}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><div style="font:800 12px monospace;color:#64748b">${x.o.id}</div><div style="font-size:20px;font-weight:900">${x.o.client}</div><div style="font-size:13px;color:#475569">👕 ${x.o.type} · <b>${x.o.total} pcs</b> · ukuran S ${x.o.sizes.S} · M ${x.o.sizes.M} · L ${x.o.sizes.L}</div></div>
        <span style="display:inline-flex;gap:4px;border-radius:999px;font-weight:800;background:#ffedd5;color:#c2410c;padding:5px 12px;font-size:13px">⏰ ${x.sisa} hari lagi</span></div>
        <div style="display:flex;align-items:center;margin-top:14px">${x.tahap.map((t, i) => { const c = t.st === 'selesai' ? '#16a34a' : t.st === 'proses' ? '#2563eb' : '#cbd5e1';
          return `${i ? `<div style="flex:1;height:3px;background:${t.st === 'belum' ? '#e2e8f0' : '#16a34a'};margin:0 6px 18px"></div>` : ''}<div style="display:flex;flex-direction:column;align-items:center;gap:4px;min-width:84px"><span style="width:34px;height:34px;border-radius:999px;background:${t.st === 'belum' ? '#fff' : c};border:3px solid ${c};color:${t.st === 'belum' ? '#94a3b8' : '#fff'};display:flex;align-items:center;justify-content:center;font-weight:900">${t.st === 'selesai' ? '✓' : i + 1}</span><span style="font-size:12.5px;font-weight:800;color:${t.st === 'belum' ? '#94a3b8' : '#0f172a'}">${t.ik} ${t.l}</span><span style="font-size:11px;color:#64748b">${t.st === 'proses' ? t.persen + '% disetor' : t.st === 'selesai' ? 'selesai' : 'belum'}</span></div>`; }).join('')}</div></div>`;
      const judul = [...document.querySelectorAll('main h2, main h1')].find(h => /Produksi: ORD/.test(h.textContent)); const baris = judul.closest('div.flex') || judul.parentElement; baris.insertAdjacentHTML('afterend', step);
      kartu.style.display = 'none'; const kol = kartu.parentElement; if (kol) kol.style.display = 'none'; const grid2 = kol && kol.parentElement; if (grid2) grid2.style.gridTemplateColumns = '1fr';
      (document.querySelector('main') || document.scrollingElement).scrollTo(0, 0);
    }, [x, T, TAHAP]);
    await p.evaluate((L) => document.body.insertAdjacentHTML('beforeend', L), LABEL('USULAN · detail order'));
    await foto(p, '3-pc-detail');
    // Popup konfirmasi pilih karyawan (lebih jelas)
    await p.evaluate(([x, T]) => { document.body.insertAdjacentHTML('beforeend', `<div data-pv style="position:fixed;inset:0;background:#0f172a99;z-index:9000;display:flex;align-items:center;justify-content:center">
      <div style="width:440px;background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 20px 50px #0006;${T}">
        <div style="padding:22px 22px 14px;text-align:center"><div style="font-size:13px;font-weight:800;color:#2563eb;letter-spacing:.04em">TUGASKAN KARYAWAN?</div>
          <div style="width:76px;height:76px;margin:14px auto 8px;border-radius:999px;background:#2563eb;color:#fff;font-size:34px;font-weight:900;display:flex;align-items:center;justify-content:center">B</div>
          <div style="font-size:26px;font-weight:900;color:#0f172a">Bayu (contoh)</div><div style="font-size:13px;color:#64748b">Divisi Cutting · PIN 102</div></div>
        <div style="margin:0 22px;padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;font-size:14px;line-height:1.6">
          <div>➡️ Tahap <b>✂️ Cutting</b></div><div>📦 <b>${x.o.id}</b> · ${x.o.client}</div><div>👕 ${x.o.type} · ${x.o.total} pcs</div>
          <div style="color:#64748b;font-size:12.5px;margin-top:4px">Sudah mengerjakan tahap ini: Budi (contoh), Sari (contoh)</div></div>
        <div style="margin:10px 22px 0;padding:9px 12px;background:#fffbeb;border:1px solid #fde68a;border-radius:12px;font-size:12.5px;color:#92400e">⚠️ Bayu juga sedang di <b>ORD-…-0102 (Sablon)</b>. Pastikan namanya benar.</div>
        <div style="display:flex;gap:10px;padding:18px 22px 22px"><span style="flex:1;text-align:center;padding:12px;border-radius:14px;border:1px solid #cbd5e1;font-weight:800;color:#475569">Batal</span><span style="flex:2;text-align:center;padding:12px;border-radius:14px;background:#2563eb;color:#fff;font-weight:900">✅ Ya, tugaskan Bayu</span></div>
      </div></div>`); }, [x, T]);
    await foto(p, '4-pc-popup-karyawan');
    await p.evaluate(() => { document.querySelectorAll('[data-pv]').forEach(e => { if (e.style.position === 'fixed' && e.style.inset) e.remove(); });
      document.body.insertAdjacentHTML('beforeend', `<div data-pv style="position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:9000;background:#0f172a;color:#fff;border-radius:14px;padding:12px 16px;display:flex;gap:14px;align-items:center;font-size:14px;box-shadow:0 10px 30px #0005;outline:2.5px dashed #3b82f6;outline-offset:3px">✅ <b>Bayu (contoh)</b> ditugaskan ke Cutting <span style="padding:6px 12px;border-radius:10px;background:#facc15;color:#0f172a;font-weight:900">↩ Batalkan (5)</span></div>`); });
    await foto(p, '5-pc-batalkan');
    if (errs.length) console.log('ERR', errs); await b.close(); }

  // ===== HP =====
  { const { b, p } = await buka({ data: DATA, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 });
    await keMenu(p, 'Proses Produksi'); await p.waitForTimeout(300);
    if (!(await p.locator('button', { hasText: 'Update Pengerjaan' }).count())) { await p.click('[data-nav-menu-hp]').catch(() => {}); await p.waitForTimeout(300); await keMenu(p, 'Proses Produksi'); }
    await p.waitForTimeout(900);
    await pasangDaftar(p, kepala('daftar', true) + isiDaftar('daftar', true), LABEL('USULAN · HP Daftar')); await foto(p, '6-hp-daftar');
    await pasangDaftar(p, kepala('kartu', true) + isiDaftar('kartu', true), LABEL('USULAN · HP Kartu')); await foto(p, '7-hp-kartu');
    await b.close(); }

  // ===== Karyawan nonaktif =====
  { const data = JSON.parse(JSON.stringify(DATA)); data.employees.forEach((e, i) => { e.fingerPin = String(100 + i); });
    const { b, p } = await buka({ data, viewport: { width: 1366, height: 900 }, dpr: 1.5 });
    await keMenu(p, 'Absensi Finger'); await p.waitForTimeout(900);
    await p.evaluate(() => { const tr = [...document.querySelectorAll('main tr')].find(r => /Joko/.test(r.innerText)); if (tr) tr.style.display = 'none';
      [...document.querySelectorAll('main *')].filter(e => e.children.length === 0 && /dari 8 data/.test(e.textContent)).forEach(e => { e.textContent = 'dari 7 karyawan aktif'; });
      const cari = [...document.querySelectorAll('main input')].find(i => /Nama atau PIN/.test(i.placeholder || ''));
      cari.parentElement.insertAdjacentHTML('afterend', `<div data-pv style="display:flex;align-items:flex-end;padding-bottom:4px"><span style="display:inline-flex;gap:6px;align-items:center;padding:9px 14px;border-radius:12px;border:1px dashed #94a3b8;color:#475569;font-weight:800;font-size:13px;outline:2.5px dashed #3b82f6;outline-offset:3px">👁 Tampilkan nonaktif (1)</span></div>`); });
    await p.evaluate((L) => document.body.insertAdjacentHTML('beforeend', L), LABEL('USULAN · Absensi tanpa karyawan nonaktif')); await foto(p, '8-absensi-tanpa-nonaktif');
    await p.evaluate(() => document.querySelectorAll('[data-pv]').forEach(e => e.remove()));
    await keMenu(p, 'Data Master'); await p.waitForTimeout(900);
    await p.evaluate(() => { [...document.querySelectorAll('main .divide-y > *')].filter(r => /Joko/.test(r.textContent) && !/Budi/.test(r.textContent)).forEach(r => { r.style.display = 'none'; });
      const h = [...document.querySelectorAll('main h2, main h3')].find(e => /Data Karyawan/.test(e.textContent)); const kartu = document.querySelector('input[placeholder^="Cari nama, divisi"]').closest('div.grid') || document.querySelector('input[placeholder^="Cari nama, divisi"]').parentElement;
      kartu.insertAdjacentHTML('afterend', `<div data-pv style="display:flex;gap:8px;margin:12px 0 4px;outline:2.5px dashed #3b82f6;outline-offset:3px;width:max-content">${[['🟢 Aktif', 7, true], ['⚪ Nonaktif', 1], ['Semua', 8]].map(([l, n, on]) => `<span style="padding:7px 14px;border-radius:999px;font-weight:800;font-size:13px;${on ? 'background:#1e293b;color:#fff' : 'background:#fff;color:#334155;border:1px solid #e2e8f0'}">${l} <span style="opacity:.7">${n}</span></span>`).join('')}</div>`); });
    await p.evaluate((L) => document.body.insertAdjacentHTML('beforeend', L), LABEL('USULAN · Data Karyawan: Aktif / Nonaktif')); await foto(p, '9-karyawan-filter');
    await b.close(); }
})();
