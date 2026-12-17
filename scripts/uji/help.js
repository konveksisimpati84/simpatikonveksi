
window.__st = {
 baru: 'position:relative;outline:2.5px dashed #3b82f6;outline-offset:3px;border-radius:12px;',
 tag: '<span style="position:absolute;top:-11px;left:12px;background:#2563eb;color:#fff;font:800 10.5px Inter,sans-serif;padding:2px 8px;border-radius:6px;letter-spacing:.04em;z-index:5">BARU</span>',
 card: 'background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:18px 22px;margin-bottom:18px;box-shadow:0 1px 2px rgba(0,0,0,.04);font-family:Inter,sans-serif;color:#1f2937',
 lbl: 'font-size:13px;font-weight:600;color:#374151;margin-bottom:4px',
 inp: 'border:1px solid #d1d5db;border-radius:8px;padding:9px 12px;font-size:14px;background:#fff;min-height:40px',
 chipV: 'display:inline-block;background:#ede9fe;color:#5b21b6;border-radius:999px;padding:2px 10px;font-size:11.5px;font-weight:700;white-space:nowrap',
 chipX: 'display:inline-block;background:#f3f4f6;color:#374151;border-radius:999px;padding:2px 10px;font-size:11.5px;font-weight:700;white-space:nowrap',
 btnP: 'display:inline-block;background:#2563eb;color:#fff;border-radius:8px;padding:9px 16px;font-size:13.5px;font-weight:700',
 btnS: 'display:inline-block;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;border-radius:8px;padding:7px 14px;font-size:13px;font-weight:700',
 btnO: 'display:inline-block;background:#fff;color:#374151;border:1px solid #d1d5db;border-radius:8px;padding:7px 14px;font-size:13px;font-weight:700',
};
window.__menu = (label) => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === label);
window.__byText = (txt, sel='*') => { const all = [...document.querySelectorAll(sel)].filter(e => e.children.length === 0 && e.textContent.trim() === txt); return all.find(e => e.getClientRects().length > 0) || all[0]; };
window.__tambahMenuSO = (aktif) => {
  const inp = __menu('Input Order'), dash = __menu('Dashboard'); const cls = dash.className.includes('bg-blue-600') ? dash.className : inp.className;
  const off = (__menu('Monitor Antrean')).className;
  const so = inp.cloneNode(true); so.className = aktif ? cls.replace(/text-gray-400[^ ]*/,'') + ' bg-blue-600 text-white shadow' : off;
  so.querySelector('span') ? (so.querySelector('span').textContent = 'Sales Order') : (so.lastChild.textContent = 'Sales Order');
  so.style.cssText = 'outline:2.5px dashed #60a5fa;outline-offset:-3px'; inp.parentNode.insertBefore(so, inp);
  if (aktif) { [...document.querySelectorAll('aside button, nav button')].forEach(e => { if (e !== so && e.className.includes('bg-blue-600')) e.className = off; }); so.className = 'w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors bg-blue-600 text-white shadow'; }
};
window.__kartu = (id) => { let e = __byText(id); while (e && !(e.innerText || '').includes('Update Pengerjaan')) e = e.parentElement; return e; };
window.__judul = (t) => { const h = document.querySelector('header h2'); if (h) h.textContent = t; };
