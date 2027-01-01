// PENGATUR NOTIFIKASI: satu-satunya tempat yang menentukan apakah pemberitahuan sekilas boleh tampil (sakelar "Mode tenang" di Pengaturan).
// Pemberitahuan baru cukup mengikuti dua hal ini, tanpa mengecek mode tenang sendiri:
//   1. elemennya diberi class "sekilas" di index.html, supaya memudar lalu tersembunyi saat mode tenang dinyalakan
//   2. fungsi yang memunculkannya dibungkus sekilas(...), contoh: const kabar = sekilas((judul, isi) => { ... });
// Jangan diberi class "sekilas": soal, papan jawaban, nyawa, energi, misi, waktu, percakapan, dan papan langkah.
const KUNCI = 'penjaga-angka-tenang', $ = (i) => document.getElementById(i), ikut = [];
let hidup = false; try { hidup = localStorage.getItem(KUNCI) === '1'; } catch { }
const rupa = () => document.body.classList.toggle('tenang', hidup); rupa();

export const PUDAR = .35;   // detik memudar, sama dengan di index.html
export const tenang = () => hidup;
export const sekilas = (f) => (...a) => { if (!hidup) return f(...a); };
// f(hidup) dipanggil setiap kali mode tenang berubah
export const saatTenang = (f) => ikut.push(f);
export function aturTenang(v) { if (v === hidup) return; hidup = v; try { localStorage.setItem(KUNCI, v ? '1' : '0'); } catch { } rupa(); ikut.forEach((f) => f(v)); }

// spanduk kabar di tengah layar
let jeda; export const kabar = sekilas((a, b = '') => { const k = $('kabar'); k.textContent = a; if (b) { const s = document.createElement('small'); s.textContent = b; k.append(s); } k.style.opacity = 1; clearTimeout(jeda); jeda = setTimeout(() => (k.style.opacity = 0), 2300); });
saatTenang((v) => { if (v) { clearTimeout(jeda); $('kabar').style.opacity = 0; } });
