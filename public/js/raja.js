// JANGKAUAN RAJA SALAH: garis bilangan raksasa di pelataran. Raja Salah hanya kena kalau Humus berdiri di bilangan yang termasuk jangkauannya.
// Tiga jangkauan dalam satu pertarungan: pertama mudah (dari a sampai b), dua berikutnya ditambah syarat (lebih besar dari, lebih kecil dari).
import * as T from 'three';
import { tulis } from './garis.js';

export const GARIS = { x: 125.6, z: 1, l: 1.7, n: 7 };   // letak bilangan 0, jarak antarbilangan, bilangan paling ujung
const I = (a, b) => Math.floor(a + Math.random() * (b - a + 1)), deret = (L) => L.map(tulis).join(', ');
export const diGaris = (o) => { const n = Math.round((o.z - GARIS.z) / GARIS.l); return Math.abs(o.x - GARIS.x) < 1.5 && Math.abs(n) <= GARIS.n ? n : null; };

// tingkat 0: utuh. 1: lebih besar dari c. 2: lebih kecil dari c
export function jangkauanBaru(tingkat, lama) {
  let a, b, c = null; do {
    if (!tingkat) { a = I(-6, -1); b = a + I(4, 6); } else if (tingkat === 1) { a = I(-7, -4); b = I(1, 4); c = I(a + 1, -1); } else { a = I(-7, -5); b = I(2, 5); c = I(a + 3, 1); }
  } while (b > GARIS.n || (lama && a === lama.a && b === lama.b));
  const sah = (n) => n >= a && n <= b && (c === null || (tingkat === 1 ? n > c : n < c)), L = []; for (let n = a; n <= b; n++) if (sah(n)) L.push(n);
  const rentang = `Dari ${tulis(a)} sampai ${tulis(b)}`, syarat = c === null ? '' : tingkat === 1 ? `lebih besar dari ${tulis(c)}` : `lebih kecil dari ${tulis(c)}`, judul = rentang + (syarat ? ', ' + syarat : ''), sisi = tingkat === 1 ? 'kanan' : 'kiri';
  const q = { jenis: 'garis', judul, tuntas: `Yang termasuk: ${deret(L)}`, rentang: { a, b, c, L, arah: tingkat === 1 ? 1 : -1 }, h: 0,
    bantu: c === null ? `Cari ${tulis(a)} dan ${tulis(b)}. Semua yang di antaranya juga boleh` : `Cari ${tulis(c)}, lalu pilih bilangan di ${sisi}nya`,
    ikuti: c === null ? `Mulai dari ${tulis(a)}, berjalan sampai ${tulis(b)}. Bilangan mana saja yang dilewati?` : `${tulis(c)} sendiri tidak termasuk. Mulai dari sebelah ${sisi}nya, sampai ${tulis(tingkat === 1 ? b : a)}.`,
    jelas: c === null ? `Semua bilangan dari ${tulis(a)} sampai ${tulis(b)} termasuk, juga ${tulis(a)} dan ${tulis(b)} sendiri.` : `Semua bilangan itu ada di dalam jangkauan dan ${syarat}.` };
  return { tingkat, a, b, c, L, sah, q, judul, kena: false, lalu: null };
}

// petak bilangan di lantai, dan petak warna di atasnya untuk jangkauan
export function buatGarisRaja(adegan) {
  const { x, z, l, n } = GARIS, m = n * 2 + 1, u = 128, c = document.createElement('canvas'); c.width = u * m; c.height = 176; const k = c.getContext('2d');
  for (let i = 0; i < m; i++) { const v = i - n, a = i * u; k.fillStyle = '#6d757b'; k.fillRect(a, 0, u, 176); k.fillStyle = v === 0 ? '#ffc93c' : i % 2 ? '#efe6cf' : '#dccfae'; k.beginPath(); k.roundRect(a + 5, 5, u - 10, 166, 12); k.fill(); k.fillStyle = v < 0 ? '#12499a' : v > 0 ? '#a2470c' : '#012858'; k.font = "800 96px 'Baloo 2',system-ui"; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(tulis(v), a + u / 2, 96); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const g = new T.Group(), rata = (w, d) => new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2);
  const dasar = new T.Mesh(rata(l * m, 2.34), new T.MeshLambertMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); dasar.receiveShadow = true; dasar.position.y = .03;
  const warna = new T.InstancedMesh(rata(l * .93, 2.2), new T.MeshBasicMaterial({ color: 0x12d6b4, transparent: true, opacity: .5, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), m), M = new T.Matrix4(); warna.frustumCulled = false; warna.position.y = .05; warna.renderOrder = 1; warna.count = m; for (let i = 0; i < m; i++) warna.setMatrixAt(i, M.makeTranslation(0, 0, (i - n) * l));
  g.add(dasar, warna); g.position.set(x, 0, z); g.visible = false; adegan.add(g);
  return { g, tandai(L, dipelajari) { warna.count = L.length; L.forEach((v, i) => warna.setMatrixAt(i, M.makeTranslation(0, 0, v * l))); warna.instanceMatrix.needsUpdate = true; warna.material.color.set(dipelajari ? 0x35e07a : 0x12d6b4); }, denyut(w) { warna.material.opacity = .46 + .12 * Math.sin(w * 3.2); } };
}
