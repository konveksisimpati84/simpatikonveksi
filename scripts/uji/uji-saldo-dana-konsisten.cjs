// Audit perhitungan: saldo dana operasional versi cepat (getDanaSaldoKaryawan, pakai simpanan) harus SAMA PERSIS
// dengan versi hitung langsung (hitungDanaSaldoKaryawanLangsung) untuk ribuan data acak. Fungsi diambil langsung dari src/app.jsx.
const fs = require('fs'); const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'app.jsx'), 'utf8').split('\n');
const ambil = (nama) => { // ambil satu deklarasi `const nama = ...` sampai tanda kurung seimbang & diakhiri ';'
  const i = src.findIndex(l => new RegExp('^\\s*const ' + nama + '\\s*=').test(l));
  if (i < 0) throw new Error('tidak ketemu: ' + nama);
  let teks = '', d = 0;
  for (let j = i; j < src.length; j++) { teks += src[j] + '\n'; for (const c of src[j].replace(/'(?:\\.|[^'])*'|"(?:\\.|[^"])*"|`(?:\\.|[^`])*`/g, '')) { if ('({['.includes(c)) d++; else if (')}]'.includes(c)) d--; } if (d <= 0 && /;\s*$/.test(src[j].trim())) break; }
  return teks;
};
const nama = ['safeArray', 'safeMoney', 'getEmployeeCashAdvances', 'getCashAdvanceAmount', 'isKasbonLebihBayar', 'DANA_KOSONG', 'danaKunci', 'DANA_LAIN', 'aturDanaLain',
  'pemakaianDanaLain', 'indeksDanaCache', 'buatIndeksDana', 'getDanaSaldoKaryawan', 'hitungDanaSaldoKaryawanLangsung'];
const F = new Function(nama.map(ambil).join('\n') + '\nreturn { aturDanaLain, getDanaSaldoKaryawan, hitungDanaSaldoKaryawanLangsung };')();
let acak = 12345; const r = (n) => { acak = (acak * 1103515245 + 12345) % 2147483648; return acak % n; };
const uang = () => [0, 1000, 25000, 150000, 1234567, '50000', 'x', null, 99.5][r(9)];
const emp = ['E1', 'E2', 'E3', 'E4'];
const bayar = () => Array.from({ length: r(4) }, (_, i) => ({ id: 'P' + i, amount: uang(), ...(r(2) ? { operasionalKaryawanId: emp[r(4)] } : {}) }));
let beda = 0, cek = 0;
for (let k = 0; k < 400; k++) {
  const dana = Array.from({ length: r(30) }, (_, i) => ({ id: 'DO-' + i, karyawanId: emp[r(4)], nominal: uang(), type: [undefined, 'keluar', 'talangan', 'penyelesaian', 'aktivasi'][r(5)], isDeleted: r(10) === 0 }));
  const pn = Array.from({ length: r(20) }, () => ({ isDeleted: r(10) === 0, payments: bayar() }));
  const ex = Array.from({ length: r(20) }, () => ({ isDeleted: r(10) === 0, payments: bayar() }));
  const rk = Array.from({ length: r(8) }, () => ({ isDeleted: r(10) === 0, payments: bayar() }));
  const bh = Array.from({ length: r(8) }, () => ({ isDeleted: r(10) === 0, payments: bayar() }));
  const drg = Array.from({ length: r(5) }, () => ({ isDeleted: r(10) === 0, payments: bayar() }));
  const dkb = Array.from({ length: r(5) }, (_, i) => ({ id: 'K' + i, isDeleted: r(10) === 0, jumlah: uang(), ...(r(2) ? { operasionalKaryawanId: emp[r(4)] } : {}) }));
  const emps = emp.map(id => ({ id, cashAdvances: Array.from({ length: r(3) }, (_, i) => ({ id: 'CA' + i, amount: uang(), ...(r(2) ? { operasionalKaryawanId: emp[r(4)] } : {}), ...(r(6) === 0 ? { sumber: 'lebihBayarKomisi' } : {}) })) }));
  F.aturDanaLain({ driverRekapGaji: drg, driverKasbon: dkb, employees: emps });
  for (const e of emp) {
    const a = F.getDanaSaldoKaryawan(e, dana, pn, ex, rk, bh), b = F.hitungDanaSaldoKaryawanLangsung(e, dana, pn, ex, rk, bh);
    cek++;
    for (const kunci of Object.keys(b)) if (Math.abs(a[kunci] - b[kunci]) > 1e-6) { beda++; if (beda <= 5) console.log('BEDA', e, kunci, a[kunci], b[kunci]); }
  }
}
console.log(beda === 0 ? `LULUS: saldo dana operasional cepat = hitung langsung (${cek} perbandingan, 7 angka per karyawan).` : `GAGAL: ${beda} angka berbeda.`);
process.exit(beda === 0 ? 0 : 1);
