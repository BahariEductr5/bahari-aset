// CATATAN SISWA: hanya disimpan di HP ini (localStorage), tidak dikirim ke mana pun.
// Isi tiap siswa: label petunjuk yang sudah dilihat, latihan awal sudah selesai atau belum, dan hitungan benar salah per jenis soal.
const KUNCI = 'penjaga-angka-siswa', REKOR = ['penjaga-angka-rekor', 'penjaga-angka-alun', 'penjaga-angka-boat', 'penjaga-angka-jalan', 'penjaga-angka-sekolah'];
export const JENIS = { garis: 'Garis bilangan', jumlah: 'Penjumlahan', kurang: 'Pengurangan', kali: 'Perkalian', banding: 'Membandingkan' };
const BERTINGKAT = ['jumlah', 'kurang', 'kali', 'banding'], NAIK = 3, TURUN = 2, PALING = 3;   // 3 kali berturut-turut benar di percobaan pertama: naik. 2 soal berturut-turut salah di percobaan pertama: turun
const baca = (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, rapi = (n) => String(n || '').replace(/\s+/g, ' ').trim().toLowerCase();
let semua = {}; try { semua = JSON.parse(baca(KUNCI) || '{}') || {}; } catch { }
// pernah tamat satu babak di HP ini dengan nama yang sama = pemain lama
const namaLama = rapi(baca('penjaga-angka-nama')), pernah = REKOR.some((k) => +baca(k) > 0);
let aku = { label: {}, soal: {} };
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(semua)); } catch { } };
export function pakaiSiswa(nama) { const n = rapi(nama); if (!n) return aku; aku = semua[n] ||= { label: {}, soal: {}, ...(pernah && n === namaLama ? { latihan: 1 } : {}) }; aku.label ||= {}; aku.soal ||= {}; simpan(); return aku; }
export const sudahLabel = (id) => !!aku.label[id], tandaiLabel = (id) => { aku.label[id] = 1; simpan(); }, ulangiLabel = () => { aku.label = {}; simpan(); };
export const sudahLatihan = () => !!aku.latihan, aturLatihan = (v) => { aku.latihan = v ? 1 : 0; simpan(); };
// hasil = 'benar' | 'salah' | 'dipelajari'. pertama = benar pada percobaan pertama
export function catatSoal(jenis, hasil, pertama) { const s = aku.soal[jenis] ||= { benar: 0, salah: 0, pertama: 0, dipelajari: 0 }; s[hasil]++; if (pertama) s.pertama++; aku.terakhir = new Date().toISOString().slice(0, 10); simpan(); }
// TINGKAT SOAL per jenis: 1 dasar, 2 sedang, 3 menantang. disimpan bersama catatan siswa. turun tingkat sengaja tidak diberitahukan
const isiTingkat = (jenis) => ((aku.tingkat ||= {})[jenis] ||= { t: 1, benar: 0, salah: 0 }), pendengar = [];
export const tingkat = (jenis) => isiTingkat(jenis).t, saatNaik = (f) => pendengar.push(f);
// hanya percobaan pertama yang dinilai, dan hanya soal yang dibuat pada tingkat siswa sekarang
export function nilaiTingkat(jenis, tk, tepat) {
  const s = isiTingkat(jenis); if (!tk || tk !== s.t) return; if (tepat) { s.benar++; s.salah = 0; } else { s.salah++; s.benar = 0; }
  if (s.benar >= NAIK && s.t < PALING) { s.t++; s.benar = 0; pendengar.forEach((f) => f(JENIS[jenis], s.t)); } else if (s.salah >= TURUN) { s.salah = 0; if (s.t > 1) s.t--; } simpan();
}
export const catatanSoal = () => Object.entries(JENIS).map(([k, t]) => [t, aku.soal[k] || { benar: 0, salah: 0, pertama: 0, dipelajari: 0 }, BERTINGKAT.includes(k) ? tingkat(k) : null]);
