// Preview (20 Des): aplikasi yang sama untuk usaha lain — "UMSA Garment" (ungu & emas, logo pemilik).
// Aplikasi & kode TIDAK diubah: versi terbaru (index.html) dibuka dengan data contoh, lalu nama, logo & warna
// ditempel lewat CSS/DOM di browser uji. Hasil: scripts/uji/hasil/preview-umsa/ (1-login, 2-komputer, 3-hp, 4-ikon-kop)
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-umsa'); fs.mkdirSync(OUT, { recursive: true });
const A = path.join(__dirname, 'aset-preview');
const LOGO = 'data:image/png;base64,' + fs.readFileSync(A + '/umsa-logo.png').toString('base64');
const IKON = 'data:image/png;base64,' + fs.readFileSync(A + '/umsa-ikon.png').toString('base64');
const templates = { companyName: 'UMSA GARMENT', companySubtitle: 'Sistem Manajemen Produksi', companyLogo: LOGO, companyContact: 'Telp: 0812-0000-0000 (contoh)' };

// Warna dari logo: ungu tua #4A0E5C, ungu #6B1A82, emas #C9A04A, emas muda #F2D98B
const UNGU = '#6B1A82', UNGU_TUA = '#3B0A4A', EMAS = '#C9A04A';
const CSS = `
 .bg-slate-900{background:linear-gradient(180deg,#3B0A4A,#2A0636)!important}
 .bg-slate-950{background:#fff!important;border-color:${EMAS}!important;border-bottom-width:3px!important}
 .bg-slate-950 img{background:transparent!important;max-height:64px!important}
 .bg-slate-950 p{color:${UNGU}!important;font-weight:700}
 .bg-blue-600,.bg-indigo-600,.bg-violet-600{background-color:${UNGU}!important}
 .hover\\:bg-blue-700:hover,.bg-blue-700{background-color:${UNGU_TUA}!important}
 aside .bg-blue-600, nav .bg-blue-600{background:linear-gradient(90deg,${UNGU},#8A2BA6)!important;box-shadow:inset 3px 0 0 ${EMAS}!important}
 .text-blue-600,.text-blue-700,.text-indigo-600,.text-indigo-700{color:${UNGU}!important}
 .bg-blue-50,.bg-indigo-50{background-color:#F6EEF9!important}
 .bg-blue-100{background-color:#EEDDF4!important}
 .border-blue-200,.border-blue-300,.border-blue-400,.border-blue-500{border-color:#D9B8E6!important}
 .ring-blue-500,.focus\\:ring-blue-500:focus{--tw-ring-color:${UNGU}!important}
 .text-amber-200{color:#F2D98B!important}
 .lg\\:hidden.bg-slate-900 img{background:#fff!important;padding:3px 8px!important;border-radius:8px!important;max-height:38px!important}
 .bg-slate-800{background-color:#4A1259!important;border-color:#6B1A82!important}
 .app-bottom-nav{border-top:2px solid ${EMAS}!important}
 .app-bottom-nav .text-blue-400,.text-blue-400{color:#F2D98B!important}
 .border-l-blue-500,.border-blue-400{border-color:#B98AD0!important}
 [class*="from-blue-"],[class*="from-indigo-"]{background-image:linear-gradient(90deg,#6B1A82,#8A2BA6)!important}
 .min-h-screen.bg-slate-900{background:radial-gradient(circle at 30% 20%,#6B1A82,#2A0636 70%)!important}
`;
const tempel = async (p) => {
  await p.addStyleTag({ content: CSS });
  await p.evaluate(({ IKON, EMAS }) => {
    document.title = 'UMSA Garment - Manajemen Produksi';
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { if (/Simpati Konveksi|SIMPATI/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/Simpati Konveksi/g, 'UMSA Garment').replace(/SIMPATI KONVEKSI/g, 'UMSA GARMENT').replace(/SIMPATI/g, 'UMSA'); }
    const f = document.querySelector('[data-versi-menu]'); if (f) f.parentElement.style.color = EMAS;
  }, { IKON, EMAS });
  await p.waitForTimeout(300);
};

(async () => {
  // 1) Login
  let { b, p, errs } = await buka({ tamu: true, data: { templates }, viewport: { width: 1280, height: 760 }, dpr: 2 });
  await tempel(p);
  await p.evaluate(() => { const btn = [...document.querySelectorAll('button[type=submit]')][0]; if (btn) { btn.style.background = 'linear-gradient(90deg,#6B1A82,#8A2BA6)'; btn.style.color = '#fff'; } });
  await p.screenshot({ path: OUT + '/1-login.png' }); await b.close();
  // 2) Komputer: Dashboard
  ({ b, p, errs } = await buka({ data: { templates }, viewport: { width: 1366, height: 820 }, dpr: 2 }));
  await tempel(p); await p.screenshot({ path: OUT + '/2-komputer.png' }); await b.close();
  // 2b) Komputer: Sales Order
  ({ b, p } = await buka({ data: { templates }, viewport: { width: 1366, height: 820 }, dpr: 2 }));
  await p.click('[data-nav="sales_order"]').catch(() => {}); await p.waitForTimeout(1200);
  await tempel(p); await p.screenshot({ path: OUT + '/2b-komputer-so.png' }); await b.close();
  // 3) HP
  ({ b, p } = await buka({ data: { templates }, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 }));
  await tempel(p); await p.screenshot({ path: OUT + '/3-hp.png' }); await b.close();
  // 4) Ikon di HP, tab browser & kop cetak (gambaran file ikon/manifest yang nanti dibuat dari logo)
  ({ b, p } = await buka({ tamu: true, viewport: { width: 1200, height: 660 }, dpr: 2 }));
  await p.setContent(`<html><body style="margin:0;font-family:Inter,Arial,sans-serif;background:#f3f4f6;padding:28px;display:flex;gap:28px">
   <div style="width:300px;height:580px;border-radius:38px;background:linear-gradient(160deg,#5b2a86,#1e0b2b);padding:46px 22px;box-sizing:border-box;box-shadow:0 10px 30px rgba(0,0,0,.25);display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:86px;gap:6px;color:#fff;font-size:11px;text-align:center">
     ${['Kamera','Galeri','WhatsApp','Kalender','Peta','Chrome','Setelan'].map(n=>`<div><div style="width:54px;height:54px;border-radius:14px;margin:0 auto 5px;background:rgba(255,255,255,.18)"></div>${n}</div>`).join('')}
     <div><img src="${IKON}" style="width:54px;height:54px;border-radius:14px;display:block;margin:0 auto 5px;outline:2.5px dashed #F2D98B;outline-offset:3px"><b>UMSA</b></div>
   </div>
   <div style="flex:1;display:flex;flex-direction:column;gap:22px">
     <div style="background:#fff;border-radius:14px;padding:14px;box-shadow:0 1px 3px rgba(0,0,0,.08)">
       <div style="font-size:12px;font-weight:800;color:#6b7280;margin-bottom:8px">Tab browser</div>
       <div style="display:inline-flex;align-items:center;gap:8px;background:#eef0f3;border-radius:10px 10px 0 0;padding:8px 14px;font-size:13px"><img src="${IKON}" style="width:16px;height:16px">UMSA Garment - Manajemen Produksi <span style="color:#9ca3af">×</span></div>
       <div style="background:#eef0f3;padding:8px 12px;border-radius:0 10px 10px 10px;font-size:13px;color:#374151">🔒 umsa-garment.netlify.app <span style="color:#9ca3af">(contoh alamat — nama situs dipilih saat membuat di Netlify)</span></div>
     </div>
     <div style="background:#fff;border-radius:14px;padding:22px 26px;box-shadow:0 1px 3px rgba(0,0,0,.08)">
       <div style="font-size:12px;font-weight:800;color:#6b7280;margin-bottom:10px">Kop cetak (Invoice / SPK / Surat Jalan) — logo & nama diisi di Pengaturan Cetak</div>
       <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #6B1A82;padding-bottom:10px">
         <div style="display:flex;align-items:center;gap:14px"><img src="${LOGO}" style="height:56px"><div><div style="font-weight:900;color:#3B0A4A;font-size:18px">UMSA GARMENT</div><div style="font-size:12px;color:#6b7280">Telp: 0812-0000-0000 (contoh)</div></div></div>
         <div style="text-align:right"><div style="font-size:24px;font-weight:900;letter-spacing:4px;color:#6B1A82">INVOICE</div><div style="font-size:12px;color:#6b7280">No. INV-2612-0001 (contoh)</div></div>
       </div>
       <div style="height:4px;background:linear-gradient(90deg,#C9A04A,#F2D98B,#C9A04A);margin-top:2px"></div>
       <div style="font-size:12px;color:#9ca3af;margin-top:12px">… isi invoice sama persis seperti aplikasi Simpati …</div>
     </div>
   </div></body></html>`);
  await p.waitForTimeout(300); await p.screenshot({ path: OUT + '/4-ikon-kop.png' }); await b.close();
  console.log('selesai', OUT, errs.length ? errs : '');
})();
