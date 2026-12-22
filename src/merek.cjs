// Merek UMSA Garment — dibaca scripts/build.cjs. Warna dari logo: ungu tua #4A0E5C, ungu #6B1A82, emas #C9A04A, emas muda #F2D98B.
// Semua warna "biru" aplikasi (tombol, tab aktif, tautan, kotak info) diganti ungu UMSA, jadi kode tampilan tidak perlu diubah satu per satu.
module.exports = {
  nama: 'UMSA Garment',
  tailwindExtend: {
    colors: {
      blue: { 50: '#F7EEF9', 100: '#EEDDF4', 200: '#DDBBE9', 300: '#C792D9', 400: '#A961C2', 500: '#8A3BA6', 600: '#6B1A82', 700: '#5A146E', 800: '#4A0E5C', 900: '#3B0A4A', 950: '#2A0636' },
    },
  },
};
