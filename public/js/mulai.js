// PINTU MASUK: unduh atau ambil simpanan dulu, baru jalankan game.
import { siapkan, lengkapi } from './simpan.js';
const t = document.getElementById('mulai');
try {
  const mesin = import('three'); await siapkan((f) => (t.textContent = 'Memuat ' + Math.round(f * 100) + '%')); t.textContent = 'Menyiapkan WFC…'; await mesin; await import('./game.js'); setTimeout(lengkapi, 15000);
} catch (e) { console.error(e); if (t.disabled) t.textContent = document.createElement('canvas').getContext('webgl2') ? 'Gagal memuat, coba muat ulang' : 'Browser ini belum bisa 3D. Pakai Chrome terbaru'; }
