// MODE FOTO: permainan berhenti sebentar, tampilan disembunyikan, kamera bebas diputar, lalu gambar diambil dan diberi tulisan kecil.
import * as T from 'three';
import { gambarkan } from './cahaya.js';
import { arahRumput } from './rumput.js';

const $ = (i) => document.getElementById(i), TULISAN = 'Penjaga Angka: Petualangan Humus', SISI = 1600;   // sisi terpanjang hasil foto
const kam = new T.PerspectiveCamera(46, 1, .2, 420), titik = new T.Vector3(), jari = new Map();
const S = { yaw: 0, angkat: .2, jauh: 7, min: 3, maks: 16, dasar: 0, cubit: 0 }; let usai = null, R = null, kini = null;
export const foto = { aktif: false };

// pusat = letak yang dikelilingi, arah = arah hadap tokoh, j = [jarak awal, terdekat, terjauh], dasar = tinggi tanah
export function bukaFoto(r, { pusat, arah, j, dasar = 0 }, tutup) {
  R = r; usai = tutup; foto.aktif = true; titik.copy(pusat); Object.assign(S, { yaw: arah + Math.PI + .55, angkat: .16, jauh: j[0] * (innerWidth < innerHeight ? 1.25 : 1), min: j[1], maks: j[2], dasar }); jari.clear();
  document.body.classList.add('foto'); $('fotoM').hidden = false; $('fotoP').hidden = false; $('fotoA').focus({ preventScroll: true });
}
export function tutupFoto() { if (!foto.aktif) return; foto.aktif = false; arahRumput.nilai = null; document.body.classList.remove('foto'); $('fotoM').hidden = $('fotoL').hidden = true; $('fotoG').removeAttribute('src'); $('fotoB').blur(); usai && usai(); }
// dipanggil tiap gambar sebagai pengganti kamera permainan. yaw = arah pandang kamera
export function gambarFoto(adegan, awan) {
  kini = { adegan, awan }; kam.aspect = innerWidth / innerHeight; kam.fov = innerWidth < innerHeight ? 56 : 46; kam.updateProjectionMatrix(); const c = Math.cos(S.angkat) * S.jauh;
  kam.position.set(titik.x - Math.sin(S.yaw) * c, Math.max(S.dasar + .35, titik.y + Math.sin(S.angkat) * S.jauh), titik.z - Math.cos(S.yaw) * c); kam.lookAt(titik); if (awan) awan.position.set(kam.position.x, -12, kam.position.z); arahRumput.nilai = S.yaw; gambarkan(R, adegan, kam);
}

function ambil() {
  if (!kini) return; const dom = R.domElement, lama = R.getPixelRatio(), baru = Math.min(2.5, SISI / Math.max(innerWidth, innerHeight)); if (baru > lama) R.setPixelRatio(baru);
  R.shadowMap.needsUpdate = true; gambarFoto(kini.adegan, kini.awan); const c = document.createElement('canvas'), W = c.width = dom.width, H = c.height = dom.height, x = c.getContext('2d'); x.drawImage(dom, 0, 0); if (baru > lama) R.setPixelRatio(lama);
  const u = Math.round(Math.max(15, Math.min(W, H) * .032)), tepi = u * .8; x.font = `700 ${u}px 'Baloo 2',system-ui`; x.textAlign = 'right'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.lineWidth = u * .26; x.strokeStyle = 'rgba(1,40,88,.72)'; x.strokeText(TULISAN, W - tepi, H - tepi); x.fillStyle = '#fff'; x.fillText(TULISAN, W - tepi, H - tepi);
  hasil(c);
}
async function hasil(c) {
  const g = $('fotoG'); g.src = c.toDataURL('image/jpeg', .9); g.alt = 'Foto Humus dari permainan'; $('fotoL').hidden = false; $('fotoS').hidden = true; $('fotoT').textContent = 'Tekan lama fotonya, lalu pilih simpan gambar.'; $('fotoU').focus({ preventScroll: true });
  const u = await Promise.race([window.claude?.use?.('downloads'), new Promise((r) => setTimeout(r, 8000))]).catch(() => null); if (!u || !foto.aktif) return;
  $('fotoS').hidden = false; $('fotoT').textContent = 'Simpan dengan tombol ini, atau tekan lama fotonya.'; $('fotoS').onclick = () => c.toBlob(async (data) => { try { await u.save({ filename: 'foto-penjaga-angka.jpg', data }); $('fotoT').textContent = 'Foto tersimpan.'; } catch { $('fotoT').textContent = 'Belum tersimpan. Tekan lama fotonya untuk menyimpan.'; } }, 'image/jpeg', .9);
}

// satu jari memutar, dua jari mendekat atau menjauh, di laptop memakai roda tetikus
export function siapFoto(bunyi) {
  const m = $('fotoM'), zum = (k) => (S.jauh = Math.min(S.maks, Math.max(S.min, S.jauh * k))), renggang = () => { const [a, b] = [...jari.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  m.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; jari.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { m.setPointerCapture(e.pointerId); } catch { } if (jari.size === 2) S.cubit = renggang(); });
  m.addEventListener('pointermove', (e) => { const p = jari.get(e.pointerId); if (!p) return; if (jari.size === 1) { S.yaw -= (e.clientX - p.x) * .007; S.angkat = Math.min(1.35, Math.max(-.12, S.angkat + (e.clientY - p.y) * .005)); $('fotoP').hidden = true; } p.x = e.clientX; p.y = e.clientY; if (jari.size === 2) { const d = renggang(); if (S.cubit > 0 && d > 0) zum(S.cubit / d); S.cubit = d; } });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) m.addEventListener(n, (e) => jari.delete(e.pointerId)); m.addEventListener('wheel', (e) => zum(1 + Math.sign(e.deltaY) * .08), { passive: true }); m.addEventListener('contextmenu', (e) => e.preventDefault());
  $('fotoA').onclick = () => { bunyi(880, .06); setTimeout(() => bunyi(520, .08), 60); ambil(); }; $('fotoX').onclick = tutupFoto; $('fotoK').onclick = tutupFoto; $('fotoU').onclick = () => { $('fotoL').hidden = true; $('fotoG').removeAttribute('src'); $('fotoA').focus({ preventScroll: true }); };
  addEventListener('keydown', (e) => { if (!foto.aktif) return; if (e.key === 'Escape') { e.preventDefault(); $('fotoL').hidden ? tutupFoto() : $('fotoU').click(); } });
}
