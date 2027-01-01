// NAMA PEMAIN, HITUNGAN SKOR, dan KARTU SKOR yang bisa dibagikan.
import * as T from 'three';
import { gabung } from './dunia.js';
import { kelapa, semak } from './tanaman.js';

const BABAK = [['alun', 'Alun-alun'], ['wfc', 'Titian WFC'], ['sungai', 'Speed boat'], ['jalan', 'Jalan berlumpur'], ['sekolah', 'Cari kelas']];
let nama = '', hasil = {}, $;
const cepat = (t, batas) => Math.max(0, Math.round(100 * (1 - t / batas)));
export const SKOR = {
  alun: (salah, t) => Math.max(50, 200 - salah * 10) + cepat(t, 300),
  wfc: (robot, peti, tolong, kombo, t) => robot * 20 + 100 + (peti ? 100 : 0) + tolong * 30 + kombo * 5 + cepat(t, 600),
  pilihan: (benar, salah, t) => Math.max(0, benar * 50 - salah * 10) + cepat(t, 180),
  sekolah: (tepat, salah, t) => Math.max(0, (tepat ? 300 : 150) - salah * 20) + cepat(t, 180)
};
const total = () => Object.values(hasil).reduce((a, v) => a + v, 0);
export const catat = (k, n) => (hasil[k] = n);
export const ulangSkor = () => { hasil = {}; };

export function siapNama(ambil) {
  $ = ambil; const i = $('nama'); try { i.value = (localStorage.getItem('penjaga-angka-nama') || '').slice(0, 14); } catch { }
  i.oninput = () => { $('namaP').hidden = true; }; i.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') i.blur(); }; i.onkeyup = (e) => e.stopPropagation();
  $('skorT').onclick = () => { $('skorL').hidden = true; };
  $('skorS').onclick = async () => { const t = `${nama} mengantar Humus ke sekolah di game Penjaga Angka dan mendapat ${total()} poin. Kamu bisa lebih tinggi?`; try { await navigator.clipboard.writeText(t); $('skorS').textContent = 'Tersalin'; } catch { $('skorP').textContent = t; } setTimeout(() => ($('skorS').textContent = 'Salin tulisan'), 1800); };
}
// kembalikan nama; kalau masih kosong, minta diisi dulu
export function pemain() {
  const v = $('nama').value.replace(/\s+/g, ' ').trim(); if (!v) { $('namaP').hidden = false; $('nama').focus(); return ''; }
  if (v !== nama) { nama = v; hasil = {}; } $('namaH').textContent = nama; $('nama').blur(); try { localStorage.setItem('penjaga-angka-nama', nama); } catch { } return nama;
}

// foto Humus dan robot ramah di studio kecil, supaya tidak tertutup kendaraan atau orang
let studio;
function foto(R, humus, pandang, buatRobot) {
  if (!studio) {
    const s = new T.Scene(); s.background = new T.Color(0x8fd3e8); s.add(new T.HemisphereLight(0xeaf7ff, 0xb59a6a, 2)); const m = new T.DirectionalLight(0xfff0d2, 2.6); m.position.set(-4, 7, 6); s.add(m);
    const g = new T.Group(); for (const [x, z, k] of [[-4.1, -5, 1], [6.3, -7, 1.15], [-8.5, -10, 1.1]]) { const p = kelapa(k); p.position.set(x, 0, z); g.add(p); } for (const [x, z] of [[-3.3, -3], [4.8, -3.4], [1.2, -5], [-6, -6], [7.5, -5], [-1.4, -6.5]]) semak(g, x, z, 1.1); s.add(gabung(g));
    const l = new T.Mesh(new T.CircleGeometry(60, 40), new T.MeshLambertMaterial({ color: 0xd9bf8c })); l.rotation.x = -Math.PI / 2; s.add(l); for (let i = -4; i <= 6; i++) { const t = new T.Mesh(new T.BoxGeometry(.06, .02, .5), new T.MeshBasicMaterial({ color: 0xffffff })); t.position.set(i, .01, 1.3); s.add(t); } const b = new T.Mesh(new T.BoxGeometry(40, .02, .06), new T.MeshBasicMaterial({ color: 0xffffff })); b.position.set(0, .01, 1.3); s.add(b);
    const r = buatRobot(false); r.rupa(0, true); r.mesh.position.set(1.75, 0, -.1); r.mesh.rotation.y = -.15; r.mesh.scale.setScalar(.98); s.add(r.mesh); studio = { s, r };
  }
  const { s, r } = studio, o = humus.akar, induk = o.parent, P = o.position.clone(), Q = o.quaternion.clone(), K = o.scale.clone(), dom = R.domElement, a = dom.width / dom.height, n = 960 / 500;
  for (let i = 0; i < 30; i++) r.gerak(.03, { laju: 0, marah: 0, jinak: 3, sapa: true, dekat: true });
  s.add(o); o.position.set(0, 0, 0); o.rotation.set(0, .12, 0); o.scale.setScalar(1); const lihat = o.visible; o.visible = true; humus.gerak(1, { laju: 0, langkah: 0, bidik: 0, t: 1, riang: true }); s.updateMatrixWorld(true); o.traverse((m) => m.isSkinnedMesh && m.skeleton.update());
  const k = new T.PerspectiveCamera(2 * Math.atan(Math.tan(.265) * Math.max(1, n / a)) * 57.2958, a, .1, 200); k.position.set(.5, 1.9, 8.2); k.lookAt(.72, 1.42, 0); const v = pandang.value.clone(); pandang.value.set(0, 9999, 0); R.render(s, k);
  const c = document.createElement('canvas'); c.width = dom.width; c.height = dom.height; c.getContext('2d').drawImage(dom, 0, 0); pandang.value.copy(v); induk ? induk.add(o) : s.remove(o); o.position.copy(P); o.quaternion.copy(Q); o.scale.copy(K); o.visible = lihat; return c;
}

export async function buatKartu({ R, humus, pandang, buatRobot }) {
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), F = (n, w = 800) => (x.font = `${w} ${n}px 'Baloo 2',system-ui`);
  const kotak = (a, b, l, t, r, w) => { x.fillStyle = w; x.beginPath(); x.roundRect(a, b, l, t, r); x.fill(); };
  const muat = (t, n, l) => { F(n); while (x.measureText(t).width > l) F(--n); };
  x.fillStyle = '#012858'; x.fillRect(0, 0, W, H); x.fillStyle = '#29c2d3'; x.fillRect(0, 0, W, 560);
  x.textBaseline = 'alphabetic'; x.fillStyle = '#012858'; x.textAlign = 'left'; F(76); x.fillText('Penjaga Angka', 60, 112);
  const f = foto(R, humus, pandang, buatRobot), fx = 60, fy = 150, fw = 960, fh = 500, z = Math.max(fw / f.width, fh / f.height); kotak(fx - 10, fy - 10, fw + 20, fh + 20, 46, '#fff'); x.save(); x.beginPath(); x.roundRect(fx, fy, fw, fh, 38); x.clip(); x.drawImage(f, fx + (fw - f.width * z) / 2, fy + (fh - f.height * z) / 2, f.width * z, f.height * z); x.restore();
  kotak(60, 610, 620, 132, 40, '#ffc93c'); x.fillStyle = '#012858'; muat(nama, 88, 550); x.textBaseline = 'middle'; x.fillText(nama, 96, 683);
  x.fillStyle = '#ffc93c'; x.textBaseline = 'alphabetic'; F(210); const n = String(total()); x.fillText(n, 60, 945); const l = x.measureText(n).width; x.fillStyle = '#fff'; F(54); x.fillText('poin', 78 + l, 945);
  BABAK.forEach(([k, t], i) => { const a = 60 + (i % 2) * 490, b = 984 + Math.floor(i / 2) * 96, l = i === 4 ? 960 : 470; kotak(a, b, l, 82, 24, '#0d3f7d'); x.textBaseline = 'middle'; x.fillStyle = '#fff'; F(36, 700); x.fillText(t, a + 24, b + 44); x.textAlign = 'right'; x.fillStyle = hasil[k] == null ? '#9fc0e6' : '#ffc93c'; F(hasil[k] == null ? 30 : 42); x.fillText(hasil[k] ?? 'belum', a + l - 24, b + 45); x.textAlign = 'left'; });
  x.fillStyle = '#bfe3ff'; F(34, 700); x.textBaseline = 'alphabetic'; x.fillText('Antar Humus ke sekolah. Berani lampaui skorku?', 60, 1318);
  const g = $('skorG'); g.src = c.toDataURL('image/jpeg', .92); g.alt = `Kartu skor ${nama}: ${total()} poin`; $('skorP').textContent = 'Tekan lama gambarnya untuk menyimpan atau membagikan. Tangkapan layar juga bisa.'; $('skorL').hidden = false;
  const u = await Promise.race([window.claude?.use?.('downloads'), new Promise((r) => setTimeout(r, 8000))]).catch(() => null); if (!u) return;
  $('skorU').hidden = false; $('skorU').onclick = () => c.toBlob(async (data) => { try { await u.save({ filename: `skor-penjaga-angka-${nama.replace(/[^\p{L}\d]+/gu, '-')}.jpg`, data }); $('skorP').textContent = 'Gambar tersimpan. Silakan bagikan!'; } catch { $('skorP').textContent = 'Belum tersimpan. Tekan lama gambarnya untuk menyimpan.'; } }, 'image/jpeg', .92);
}
