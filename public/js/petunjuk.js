// LABEL PETUNJUK KUNING: satu judul dan satu kalimat, muncul sekali per siswa, antre, tidak menjeda permainan.
import { sudahLabel, tandaiLabel } from './catatan.js';
import { tenang, PUDAR } from './notifikasi.js';
const LAMA = 4.2;   // detik tampil
export const LABEL = {
  layar: ['Putar pandangan', 'Geser layar untuk melihat sekeliling.'],
  garis: ['Garis bilangan raksasa', 'Berdiri di bilangan jawabanmu, lalu diam sebentar.'],
  robot: ['Robot bilangan', 'Buat bilangannya jadi 0, nanti ia jadi temanmu.'],
  gelembung: ['Gelembung + dan \u2212', 'Kuning menambah bilangan robot, biru menguranginya.'],
  lingkaran: ['Lingkaran putih', 'Semua robot di dalam lingkaran ikut kena gelembung.'],
  seru: ['Teman bertanda seru', 'Dekati orangnya, lalu tekan tombol hijau untuk menolong.'],
  energi: ['Energi', 'Energimu berkurang terus, jadi isi lagi dengan jajan.'],
  jajan: ['Jajanan', 'Pilih makanan, bayar, lalu hitung sisa uangmu.'],
  hp: ['Nyawa bertambah', 'Jawaban benar memulihkan sedikit nyawamu.'],
  booster: ['Booster', 'Tekan tombolnya saat kamu butuh bantuan.'],
  angin: ['Angin sungai', 'Hitung tempatmu berhenti, lalu berdiri di bilangan itu.'],
  raja: ['Raja Salah', 'Setiap kali ia mengaum, bilangannya ditambah \u22123 (jadi berkurang 3).'],
  jangkauan: ['Jangkauan Raja Salah', 'Raja Salah hanya kena kalau kamu berdiri di bilangan jangkauannya.'],
  merah: ['Lingkaran merah', 'Cepat keluar sebelum Raja Salah menghentak.'],
  peti: ['Peti Purba', 'Hitung petunjuknya, lalu cari peti di garis bilangan.'],
  gerbang: ['Gerbang pelampung', 'Hitung soalnya, lalu lewati papan jawabannya.'],
  rintangan: ['Rintangan sungai', 'Hindari ponton, perahu, batang kayu, dan eceng gondok.'],
  genangan: ['Papan genangan', 'Semua bilangannya di bawah nol, jadi yang paling dekat ke nol paling dangkal.'],
  jalan: ['Jalan ramai', 'Hindari lubang, ayam, dan truk sawit.'],
  bel: ['Bel sekolah', 'Masuk kelas sebelum waktunya habis.'],
  ingat: ['Ingat jawabannya', 'Jumlah ketiga jawaban menunjukkan kelasmu.']
};
const GENTING = new Set(['angin', 'raja', 'jangkauan', 'merah', 'peti']);   // perlu dibaca saat itu juga, jadi didahulukan di antrean
let antre = [], kini = null, t = 0, lalu = 0, tampak = false, pudar = PUDAR;   // tampak = label ini sudah terlihat siswa
const $ = (i) => document.getElementById(i);
export function label(...ids) { for (const id of ids) if (LABEL[id] && !sudahLabel(id) && !antre.includes(id) && kini !== id) GENTING.has(id) ? antre.unshift(id) : antre.push(id); }
export const kosongkanLabel = () => { antre = []; kini = null; $('petunjuk').hidden = true; };
// dipanggil tiap gambar. boleh = permainan sedang berjalan (bukan percakapan atau kartu)
export function tikLabel(boleh) {
  const jam = performance.now() / 1000, dt = Math.min(.5, jam - lalu); lalu = jam;   // waktu sungguhan, supaya tetap 4 detik di HP yang gambarnya lambat
  const e = $('petunjuk');
  // mode tenang: yang sedang tampil memudar dulu, yang belum terlihat tetap mengantre dan tidak dicatat sebagai sudah dilihat
  if (tenang()) { if (kini && !tampak) antre.unshift(kini); else if (!e.hidden && (pudar -= dt) > 0) return; kini = null; e.hidden = true; return; } pudar = PUDAR;
  if (!boleh) { if (!e.hidden) e.hidden = true; return; }
  if (!kini) { if (!antre.length) return; kini = antre.shift(); t = -.35; tampak = false; $('ptJ').textContent = LABEL[kini][0]; $('ptT').textContent = LABEL[kini][1]; }
  t += dt; if (t > LAMA) { kini = null; e.hidden = true; return; }
  const naik = $('jurus').style.display !== 'none'; e.classList.toggle('naik', naik); if (e.hidden && t > 0) { e.hidden = false; if (!tampak) { tampak = true; tandaiLabel(kini); } }
}

// LATIHAN AWAL: panel langkah di atas dan tangan penunjuk di joystick. langkahnya sendiri ada di alun.js
const sentuh = () => matchMedia('(pointer:coarse)').matches;
export const LATIHAN = [null, () => (sentuh() ? 'Geser bulatan putih untuk berjalan' : 'Geser bulatan putih, atau tekan W A S D'), () => 'Ikuti jalur kuning dan ambil koinnya', () => 'Temui Pak Amat di dekat tugu', () => 'Berdiri di jawabannya, lalu diam'];
export function latih(n, lewati) {
  $('latih').hidden = !n; $('tangan').toggleAttribute('hidden', n !== 1); document.body.classList.toggle('latihSoal', n === 4); document.body.classList.toggle('berlatih', !!n); if (!n) return;
  $('ltJ').textContent = `Latihan ${n} dari 4`; $('ltT').textContent = LATIHAN[n](); $('ltB').onclick = lewati;
}
