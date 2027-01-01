// MODEL 3D: semua rupa tokoh, monster, dan pulau ada di berkas ini.
// Untuk memperbaiki visual nanti, cukup ubah berkas ini. Cara main ada di game.js.
import * as T from 'three';
import { aset, buatAir, siapAir } from './aset.js';
import { petaTepi, langitAir, buihLambung, ombakTetap } from './air.js';
import { baru, kumpul, pasang, nyala, sorot, bohlam, HANGAT, JENDELA } from './nyala.js';
export { siapAir };
import { ASPAL, SEMENAN, PAVING, BANGUN, lapisi, TANAM, goyang, kelapa, pohon as pohonAlam, semak, batuAlam, rumputTinggi, nipah, siapAlam, waktu, petaLangit } from './tanaman.js';
import { TEDUH, susunTeduh, aturTeduh } from './teduh.js';
import { rupaLangit } from './cahaya.js';
export { siapAlam, waktu };

let benih = 11;
export const acak = (a = 0, b = 1) => { benih = (benih * 16807) % 2147483647; return a + (b - a) * benih / 2147483647; };
const kel = () => new T.Group();
const bahan = {};
const warna = (c, halus) => bahan[c + '|' + !!halus] ||= Object.assign(new T.MeshLambertMaterial({ color: c }), { halus });
const bentuk = (geo, c, x = 0, y = 0, z = 0, induk, halus) => { const m = new T.Mesh(geo, warna(c, halus)); m.position.set(x, y, z); induk && induk.add(m); return m; };

// Goyangkan titik supaya bentuk terasa dipahat tangan
function pahat(g, a) {
  const p = g.attributes.position, k = {};
  for (let i = 0; i < p.count; i++) {
    const s = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 50) || 0).join();
    const d = k[s] ||= [acak(-a, a), acak(-a, a), acak(-a, a)];
    p.setXYZ(i, p.getX(i) + d[0], p.getY(i) + d[1], p.getZ(i) + d[2]);
  }
  return g;
}

// Gabungkan banyak bagian menjadi satu mesh supaya ringan di HP
const BAHAN = new T.MeshLambertMaterial({ vertexColors: true });
// benda di antara kamera dan Humus dibuat tembus supaya tiang dan tali tidak menutupi pandangan
export const pandang = { value: new T.Vector3() };
const tembus = (sh) => {
  sh.uniforms.uHumus = pandang;
  sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vDunia;\nvoid main() {\n  vDunia = (modelMatrix * vec4(position, 1.)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('void main() {', `varying vec3 vDunia; uniform vec3 uHumus;
void main() {
  vec3 gr = uHumus - cameraPosition, kf = vDunia - cameraPosition; float tt = dot(kf, gr) / dot(gr, gr);
  if (tt < .86 && vDunia.y > uHumus.y - .9) { float jr = length(kf - gr * max(tt, 0.)); if (jr < 1.5 && (jr < 1.15 || mod(gl_FragCoord.x + gl_FragCoord.y, 2.) < 1.)) discard; }`);
};
BAHAN.onBeforeCompile = tembus; TANAM.onBeforeCompile = (sh) => { goyang(sh); tembus(sh); }; BANGUN.onBeforeCompile = (sh) => { lapisi(sh); tembus(sh); };
// tandai bangunan: d = lapisan dinding, a = lapisan atap (lihat daftar lapisan di tanaman.js)
export const berdinding = (g, d, a = 3) => { g.traverse((o) => { if (o.isMesh && !o.userData.lap) o.userData.lap = [d, a]; }); return g; };
export const UKUR = [5.5, 2.3, 3.4, 3.4, 3.6, 4.5, 3.2, 2.7, 3.1, 2.5, 2.5];
// beri tekstur pada bagian berwarna tertentu: peta = { warna: lapisan }
export const berlapis = (g, peta) => { g.traverse((o) => { const k = o.isMesh && !o.material.tekstur && peta[o.material.color.getHex()]; if (k != null && k !== false) o.userData.lapis = k; }); return g; };
function lapisan(o) { // pilih lapisan untuk satu benda: null = tetap polos
  const [d, a] = o.userData.lap, g = o.geometry; g.boundingBox || g.computeBoundingBox(); const s = g.boundingBox.getSize(new T.Vector3()), r = o.rotation, u = [s.x, s.y, s.z].sort((p, q) => p - q);
  if (u[1] < .6 && u[2] > .1 && !(Math.abs(r.x) + Math.abs(r.z) > .12 && u[2] > 1.2)) return null; if (g.type === 'CylinderGeometry' && g.parameters && s.x < 1.2 && s.z < 1.2) return null;
  if (Math.abs(r.x) + Math.abs(r.z) > .12 && Math.abs(r.z) < .7) return [a, a]; if (s.y === u[0] && s.y < .7) return [5, 5]; if (Math.min(s.x, s.z) < .2 && s.x + s.z < 7 && g.type === 'BoxGeometry') return null; return [d, a];
}
export function gabung(grup, tinggiMuka) {   // tinggiMuka(x, z): tinggi permukaan yang dijatuhi bayangan daun, hanya untuk jembatan
  grup.updateMatrixWorld(true);
  const P = [], N = [], C = [], lain = new Map(), LP = baru(), LT = [];
  grup.traverse((o) => {
    if (!o.isMesh || kumpul(LP, o)) return;
    if (o.userData.teduh) { const t = o.userData.teduh, e = o.matrixWorld.elements, k = Math.hypot(e[4], e[5], e[6]); LT.push({ x: e[12], y: e[13], z: e[14], h: t.h * k, r: t.r * k, b: t.b * k, nyiur: t.nyiur }); }
    if (o.material.tekstur) { const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld), k = o.material; if (!lain.has(k)) lain.set(k, { position: [], normal: [], uv: [], color: [], bayang: false }); const w = lain.get(k); w.bayang ||= o.castShadow; for (const n of ['position', 'normal', 'uv', 'color']) w[n].push(g.attributes[n].array); return; }
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    if (!o.material.halus) g.computeVertexNormals();
    g.applyMatrix4(o.matrixWorld);
    if (g.attributes.color) { P.push(g.attributes.position.array); N.push(g.attributes.normal.array); C.push(g.attributes.color.array); return; }
    if (o.userData.uvS) { // atap bergelombang: tekstur dan warna sudah dihitung sendiri
      if (!lain.has(BANGUN)) lain.set(BANGUN, { position: [], normal: [], uv: [], color: [], bayang: true }); const w = lain.get(BANGUN), C2 = g.attributes.warna.array; w.position.push(g.attributes.position.array); w.normal.push(g.attributes.normal.array); w.uv.push(g.attributes.uv.array); w.color.push(C2); return;
    }
    const c = o.material.color, n = g.attributes.position.count, corak = o.userData.corak, asalP = corak && (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry).attributes.position;
    const lp = o.userData.lapis != null ? [o.userData.lapis, o.userData.lapis] : o.userData.lap && lapisan(o); if (lp) {
      const p = g.attributes.position.array, q = g.attributes.normal.array, U = new Float32Array(n * 2), W = new Float32Array(n * 3); for (let v = 0; v < n; v += 3) { const x = Math.abs(q[v * 3]), y = Math.abs(q[v * 3 + 1]), z = Math.abs(q[v * 3 + 2]), k = y > .2 && y < .97 ? lp[1] : lp[0], u = UKUR[k], h = Math.sqrt(Math.max(.02, 1 - y * y)); for (let i = v; i < v + 3; i++) { const X = p[i * 3], Y = p[i * 3 + 1], Z = p[i * 3 + 2]; const a = (y > .97 ? X : x > z ? Z : X) / u, b = (y > .97 ? Z : Y / h) / u, tg = o.userData.tegak; U[i * 2] = tg ? b : a; U[i * 2 + 1] = (tg ? a : b) + k * 1000; W[i * 3] = c.r * 2.66; W[i * 3 + 1] = c.g * 2.66; W[i * 3 + 2] = c.b * 2.66; } }
      const BL = o.userData.bahan || BANGUN; if (!lain.has(BL)) lain.set(BL, { position: [], normal: [], uv: [], color: [], bayang: true }); const w = lain.get(BL); w.position.push(g.attributes.position.array); w.normal.push(g.attributes.normal.array); w.uv.push(U); w.color.push(W); return;
    }
    if (o.userData.jalan) { // sisi atas jalan bertekstur, sisi lain tetap polos. jalan = true aspal, 'semen', atau 'paving'
      const MJ = o.userData.jalan.isMaterial ? o.userData.jalan : { semen: SEMENAN, paving: PAVING }[o.userData.jalan] || ASPAL, ub = MJ.ubin ? MJ.ubin : MJ === SEMENAN ? 7.5 : MJ === PAVING ? 4.8 : 5.5;
      const p = g.attributes.position.array, q = g.attributes.normal.array, A = { position: [], normal: [], uv: [], color: [] }, S = { p: [], n: [] }; for (let t = 0; t < n * 3; t += 9) { if (q[t + 1] > .7) for (let v = t; v < t + 9; v += 3) { A.position.push(p[v], p[v + 1], p[v + 2]); A.normal.push(q[v], q[v + 1], q[v + 2]); A.uv.push(p[v] / ub, p[v + 2] / ub); A.color.push(c.r * 2.66, c.g * 2.66, c.b * 2.66); } else for (let v = t; v < t + 9; v++) { S.p.push(p[v]); S.n.push(q[v]); } }
      if (!lain.has(MJ)) lain.set(MJ, { position: [], normal: [], uv: [], color: [], bayang: false }); for (const k in A) lain.get(MJ)[k].push(Float32Array.from(A[k])); P.push(Float32Array.from(S.p)); N.push(Float32Array.from(S.n)); C.push(Float32Array.from(S.p, (_, i) => [c.r, c.g, c.b][i % 3])); return;
    }
    P.push(g.attributes.position.array); N.push(g.attributes.normal.array);
    const w = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = corak ? corak(asalP.getX(i - i % 3), (asalP.getY(i - i % 3) + asalP.getY(i - i % 3 + 1) + asalP.getY(i - i % 3 + 2)) / 3) : c; w[i * 3] = k.r; w[i * 3 + 1] = k.g; w[i * 3 + 2] = k.b; } C.push(w);
  });
  if (LT.length) { const q = susunTeduh(LT, tinggiMuka), w = { bayang: false }; for (const n in q) w[n] = [q[n]]; lain.set(TEDUH, w); }
  const satu = (a, s = 3) => { const r = new Float32Array(a.reduce((s, x) => s + x.length, 0)); let i = 0; for (const x of a) { r.set(x, i); i += x.length; } return new T.BufferAttribute(r, s); };
  const g = new T.BufferGeometry(); g.setAttribute('position', satu(P)); g.setAttribute('normal', satu(N)); g.setAttribute('color', satu(C));
  const m = new T.Mesh(g, BAHAN); m.castShadow = m.receiveShadow = true;
  for (const [k, w] of lain) { const q = new T.BufferGeometry(); for (const n of ['position', 'normal', 'uv', 'color']) q.setAttribute(n, satu(w[n], n === 'uv' ? 2 : 3)); const a = new T.Mesh(q, k); a.castShadow = w.bayang; a.receiveShadow = k !== TANAM; if (k === TEDUH) { a.receiveShadow = false; a.renderOrder = -.5; a.userData.teduhan = true; } m.add(a); }
  pasang(LP, m); return m;
}

// ---------- benda pulau ----------
const batu = (s, c = 0x8295a3) => { const g = kel(), m = bentuk(pahat(new T.IcosahedronGeometry(s, 1), s * .13), c, 0, s * .35, 0, g); m.scale.y = .8; return g; };
function karang(c, s = 1) { const g = kel(); for (let i = 0; i < 6; i++) { const h = acak(.5, 1.1), q = kel(); bentuk(new T.CylinderGeometry(.06, .11, h, 5), c, 0, h / 2, 0, q); bentuk(new T.IcosahedronGeometry(.12, 0), c, 0, h, 0, q); q.rotation.set(acak(-.6, .6), 0, acak(-.6, .6)); g.add(q); } g.scale.setScalar(s); return g; }
function rumput() { const g = kel(); for (let i = 0; i < 4; i++) bentuk(new T.ConeGeometry(.05, acak(.28, .55), 3), i % 2 ? 0x57c76f : 0x3aa85c, acak(-.13, .13), .18, acak(-.13, .13), g).rotation.z = acak(-.4, .4); return g; }
function bunga(c) { const g = kel(); bentuk(new T.CylinderGeometry(.02, .02, .3, 3), 0x3aa85c, 0, .15, 0, g); for (let i = 0; i < 5; i++) bentuk(new T.IcosahedronGeometry(.07, 0), c, Math.cos(i * 1.257) * .09, .33, Math.sin(i * 1.257) * .09, g); return g; }
function rumah(c = 0xe07b39) { const g = kel(); bentuk(new T.BoxGeometry(1.6, 1.1, 1.4), 0xf0d9a8, 0, .75, 0, g); bentuk(new T.BoxGeometry(1.8, .2, 1.6), 0x8a5c38, 0, .12, 0, g); bentuk(new T.ConeGeometry(1.55, 1, 4), c, 0, 1.8, 0, g).rotation.y = .785; bentuk(new T.BoxGeometry(.4, .75, .06), 0x6b4226, 0, .6, .72, g); [-.52, .52].forEach((x) => bentuk(new T.BoxGeometry(.3, .3, .06), 0xffe8a0, x, .85, .72, g)); g.scale.setScalar(1.7); return g; }
function suar() { const g = kel(); for (let i = 0; i < 5; i++) bentuk(new T.CylinderGeometry(.62 - .07 * i, .69 - .07 * i, .8, 12), i % 2 ? 0xffffff : 0xe8493f, 0, .4 + i * .8, 0, g); bentuk(new T.CylinderGeometry(.55, .55, .1, 12), 0x24425f, 0, 4.05, 0, g); bentuk(new T.CylinderGeometry(.27, .27, .5, 8), 0xffe27a, 0, 4.35, 0, g); bentuk(new T.ConeGeometry(.45, .45, 12), 0xe8493f, 0, 4.82, 0, g); g.scale.setScalar(1.7); return g; }
function dermaga() { const g = kel(); for (let i = 0; i < 16; i++) { bentuk(new T.BoxGeometry(2.6, .12, .44), i % 3 ? 0xb98250 : 0xa87142, 0, .12, i * .48, g).rotation.y = acak(-.03, .03); if (i % 4 === 0) [-1, 1].forEach((s) => bentuk(new T.CylinderGeometry(.12, .14, 1.5, 7), 0x7d5130, s * 1.25, 0, i * .48, g)); } return g; }
function lampu() { const g = kel(); bentuk(new T.CylinderGeometry(.06, .08, 1.7, 6), 0x7d5130, 0, .85, 0, g); bentuk(new T.BoxGeometry(.34, .4, .34), 0xffe27a, 0, 1.85, 0, g); bentuk(new T.ConeGeometry(.34, .25, 4), 0x24425f, 0, 2.17, 0, g).rotation.y = .785; return g; }

export function buatPeti() {
  const g = kel(); bentuk(new T.BoxGeometry(1, .5, .65), 0x8a4f2a, 0, .25, 0, g);
  const l = bentuk(new T.CylinderGeometry(.325, .325, 1, 8, 1, false, 0, Math.PI), 0xa3622f, 0, .5, 0, g); l.rotation.order = 'ZXY'; l.rotation.z = Math.PI / 2;
  [-.4, .4].forEach((x) => bentuk(new T.BoxGeometry(.09, .54, .7), 0xf2b632, x, .26, 0, g)); bentuk(new T.BoxGeometry(.2, .22, .08), 0xf2b632, 0, .48, .34, g);
  g.scale.setScalar(1.5); return gabung(g);
}

// ---------- WFC Kuala Tungkal, dibangun dari video lokasi ----------
// x = barat ke timur, z negatif = utara (Sungai Pengabuan), z positif = kota. Satu bilangan = 2 satuan.
export const SKALA = 2;
export const LANTAI = [[-43, 45, -4, 4], [-46, -38, -4, 34], [43, 99, -4, 4], [97, 141, -16, 18], [99, 115, -30, -14], [-17, -5, -14, 0], [114, 124, 16, 36], [-58, -30, 27, 42]];   // x0, x1, z0, z1
export const KEMAH = [
  { nama: 'Titian Barat', x: -28, z: 0, nilai: [-3, -3, -3] },
  { nama: 'Tenda Terapung', x: -10, z: -2, nilai: [5, 5, 2] },
  { nama: 'Titian Tengah', x: 13, z: 0, nilai: [-4, -1, -4] },
  { nama: 'Kaki Jembatan', x: 33, z: 0, nilai: [-8, -5, -3, 2] }];
export const ARENA = { nama: 'Pelataran Titian', x: 131, z: 1 };
export const TEMPAT = [{ nama: 'Jembatan Merah WFC', x: 71, z: 0 }, { nama: 'Pujasera Atas Sungai', x: 107, z: -22 }, { nama: 'Gerbang WFC', x: -42, z: 32 }];
// gerobak jajan yang bisa didatangi, px pz = tempat pedagangnya berdiri
export const GEROBAK = [{ jenis: 'nasi', x: -51, z: 31, px: -50.8, pz: 28.7, a: 1.57 }, { jenis: 'gorengan', x: 0, z: -2.8, px: 2.2, pz: -3, a: 0 }, { jenis: 'kaca', x: 22, z: -2.8, px: 24.2, pz: -3, a: 0 }, { jenis: 'nasi', x: 38.5, z: 2.8, px: 40.7, pz: 3, a: 3.14 }, { jenis: 'es', x: 72, z: 2.6, px: 74, pz: 3, a: 3.14 }, { jenis: 'gorengan', x: 118.6, z: -13.2, px: 116.3, pz: -13.2, a: 0 }];
export const AWAL = { x: -42, z: 33 };
const mulus = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
export const tinggi = (x, z) => (x > 43 && x < 99 && Math.abs(z) < 5.6 ? 4.6 * Math.min(mulus((x - 43) / 22), mulus((99 - x) / 22)) : 0);

const MERAH = 0xf04a4a, KUNING = 0xd9a83a, BIRU = 0x1f8fd6, HIJAU = 0x27a557, BATA = 0x9c3f2f, KREM = 0xf1e3b4, ATAPB = 0x35a3d8, BETON = 0x8d8f8c;
const papanTeks = (baris, lebar, tinggi_, w, h) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  baris.forEach(([t, y, uk, isi, tepi, f]) => { x.font = f || `800 ${uk}px 'Baloo 2',system-ui`; x.fillStyle = isi; if (tepi) { x.strokeStyle = tepi; x.lineWidth = uk * .14; x.strokeText(t, w / 2, y, w * .97); } x.fillText(t, w / 2, y, w * .97); });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.Mesh(new T.PlaneGeometry(lebar, tinggi_), new T.MeshLambertMaterial({ map: t, transparent: true, side: T.DoubleSide }));
};
function garisBilangan(adegan) {
  for (const s of [-1, 1]) {
    const c = document.createElement('canvas'); c.width = 4096; c.height = 224; const x = c.getContext('2d'), k = 4096 / 42; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; x.fillRect(0, 20, 4096, 10);
    for (let n = 0; n <= 20; n++) { const v = s * n, px = s > 0 ? n * SKALA * k : 4096 - n * SKALA * k, b = n % 5 === 0; if (n === 0 && s < 0) continue; x.fillStyle = '#fff'; x.fillRect(px - 5, 4, 10, b ? 62 : 42); x.fillStyle = v === 0 ? '#ffffff' : v < 0 ? '#9ed4ff' : '#ffd65c'; x.font = `800 ${b ? 128 : 88}px 'Baloo 2',system-ui`; x.fillText(v < 0 ? '\u2212' + n : '' + n, n === 0 ? 40 : px, b ? 146 : 122); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(42, 2.3), new T.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(s * 21, .03, .95); adegan.add(m);
  }
}
const kotak = (g, w, h, d, c, x, y, z) => bentuk(new T.BoxGeometry(w, h, d), c, x, y, z, g);
// batang bulat dari titik a ke b
function batang(g, a, b, r, c, sisi = 5) { const A = new T.Vector3(...a), v = new T.Vector3(...b).sub(A), m = bentuk(new T.CylinderGeometry(r, r, v.length(), sisi, 1, true), c, 0, 0, 0, g); m.position.copy(A).addScaledVector(v, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); return m; }
// pagar titian: tiang merah, tiga pipa kuning, dinding bawah segitiga warna-warni, sisi luar biru
function pagar(g, x0, z0, x1, z1) {
  const L = Math.hypot(x1 - x0, z1 - z0), p = kel(), n = Math.max(1, Math.round(L / 2.6)), d = L / n, W = [0x2c9a55, 0xf3d57a, 0x2f8fd0, 0xef8f86, 0xf3f0e6, 0x2f62b8];
  kotak(p, L, .4, .28, 0xf0c9a8, L / 2, .2, 0); kotak(p, L, .62, .42, BIRU, L / 2, -.32, 0);
  for (const y of [.58, .82, 1.06]) batang(p, [0, y, 0], [L, y, 0], .055, KUNING);
  for (let i = 0; i <= n; i++) { kotak(p, .34, 1.32, .42, MERAH, i * d, .66, 0); kotak(p, .4, .1, .48, 0xff7a72, i * d, 1.35, 0); }
  for (let i = 0; i < n * 3; i++) { const s = new T.Shape(), w = d / 3 + .1; if (i % 2) { s.moveTo(-w / 2, -.19); s.lineTo(w / 2, -.19); s.lineTo(.1, .19); } else { s.moveTo(-w / 2, .19); s.lineTo(-.1, -.19); s.lineTo(w / 2, .19); } bentuk(new T.ExtrudeGeometry(s, { depth: .31, bevelEnabled: false }), W[(i * 5 + (i >> 2)) % 6], (i + .5) * d / 3, .2, -.155, p); }
  p.position.set(x0, 0, z0); p.rotation.y = Math.atan2(-(z1 - z0), x1 - x0); g.add(p);
}
function lampuUkir() {
  const g = kel(), H = 0x4a2f2a, P = 0xd8dcda; bentuk(new T.CylinderGeometry(.09, .15, 5.4, 7), H, 0, 2.7, 0, g); bentuk(new T.CylinderGeometry(.2, .24, .9, 7), H, 0, .45, 0, g); for (const y of [2.2, 3.9]) bentuk(new T.CylinderGeometry(.17, .17, .1, 7), P, 0, y, 0, g);
  bentuk(new T.TorusGeometry(.52, .04, 4, 12, 3.3), H, .52, 4.7, 0, g); nyala(bentuk(new T.SphereGeometry(.2, 9, 7), 0xfdf6e0, 1.04, 4.42, 0, g, true), HANGAT, 1.7, 3); sorot(g, 1.04, .07, 0, 4.2); bentuk(new T.ConeGeometry(.2, .2, 7), H, 1.04, 4.66, 0, g);
  for (const [x, y, r, a] of [[.3, 5.05, .26, 0], [.62, 5.12, .18, 1], [.22, 5.42, .17, 2], [-.2, 5.2, .2, 3], [.5, 4.78, .15, 4]]) bentuk(new T.TorusGeometry(r, .032, 4, 10, 4.7), P, x, y, 0, g).rotation.z = a;
  batang(g, [-.05, 5.3, 0], [-1.9, 5.75, 0], .045, H); kotak(g, .7, .1, .22, 0x6d7276, -2.1, 5.8, 0).rotation.z = -.2; return g;
}
// jembatan kabel dengan dua gapura merah bata
function jembatan(tambah) {
  const lebar = 4.9;
  for (let x = 43; x < 99; x += 2) { const g = kel(), a = tinggi(x, 0), b = tinggi(x + 2, 0), L = Math.hypot(2, b - a), r = Math.atan2(b - a, 2), my = (a + b) / 2, cx = x + 1, puncak = x >= 59 && x < 83, i = (x - 43) / 2;
    const s = (w, h, d, c, y, z) => { const m = kotak(g, L + .03, h, d, c, cx - Math.sin(r) * y, my + Math.cos(r) * y, z); m.rotation.z = r; return m; };
    s(0, .5, 9.8, 0x5d5f60, -.27, 0).userData.jalan = true; for (const k of [-1, 1]) {
      s(0, .7, .4, puncak ? 0x8d8f8c : BIRU, -.4, k * lebar); const cw = puncak ? [0xe9a9a0, 0x7cc4e4, 0x6fc08a, 0xf0dc9a, 0xc9808a][i % 5] : 0x4b4d4f; s(0, .16, 1.25, cw, .08, k * 4.15); s(0, .2, .14, 0xe2474d, .08, k * 3.48);
      s(0, .42, .26, puncak ? 0xcdbb8b : [0xf3c95c, 0x2a9ad8, 0xf2a59c, 0x2c9a55][i % 4], .3, k * lebar); for (const y of [.66, .92, 1.18]) s(0, .1, .1, puncak ? HIJAU : KUNING, y, k * lebar);
      const t = kotak(g, .34, puncak ? 1.25 : 1.4, .42, puncak ? 0xb99a4a : MERAH, x, a + .68, k * lebar); t.userData.x = 1; }
    if (i % 3 === 1) for (const k of [-3.6, 3.6]) { bentuk(new T.CylinderGeometry(.42, .42, my + 3.4, 8), BETON, cx, (my - 3.4) / 2 - .4, k, g); if (k < 0) kotak(g, 1, .6, 9.4, BETON, cx, my - .9, 0); }
    tambah(g, cx); }
  const WK = [0x2f6fb8, 0xc08a3a, 0x2a8a58, 0x7a3a32, 0x35383c, 0xb0664a];
  for (const [tx, arah] of [[60, -1], [82, 1]]) { const g = kel(), y = tinggi(tx, 0), H = 10.5;
    for (const k of [-1, 1]) { const kaki = bentuk(new T.CylinderGeometry(.34, .62, H + 1.6, 4), BATA, tx, y + H / 2 - .5, k * 5.55, g); kaki.rotation.set(k * -.045, Math.PI / 4, 0); kotak(g, 1.5, 1.6, 1.3, 0x3a3c3e, tx, y - .9, k * 5.9); bentuk(new T.CylinderGeometry(.6, .6, y + 3.4, 8), BETON, tx, (y - 3.4) / 2 - 1.2, k * 5.9, g);
      for (let i = 0; i < 6; i++) for (const q of [-1, 1]) { const dx = tx + q * (3 + i * 1.75); batang(g, [tx, y + H - .3 - i * .42, k * 5.2], [dx, tinggi(dx, 0) + .15, k * 5.1], .055, WK[(i + (q > 0 ? 2 : 0)) % 6], 4); } }
    kotak(g, .55, .75, 10.9, BATA, tx, y + H - .75, 0); for (const k of [-1, 1]) { nyala(bentuk(new T.SphereGeometry(.16, 8, 6), 0xffd9d0, tx, y + H + .45, k * 5.1, g, true), 0xff3a20, 1.6, 1.8); for (let i = 1; i < 6; i++) nyala(bentuk(new T.SphereGeometry(.09, 7, 5), 0xfdf6e0, tx, y + H - .3, k * i * .95, g, true), HANGAT, 1.6, .9); } tambah(g, tx); }
}
// tiang lengkung mirip taring
function taring(t, c) { const s = new T.Shape(); s.moveTo(-.17 * t, 0); s.quadraticCurveTo(-.20 * t, .62 * t, .24 * t, t); s.quadraticCurveTo(.06 * t, .5 * t, .15 * t, 0); s.closePath(); const g = kel(); bentuk(new T.ExtrudeGeometry(s, { depth: .5, bevelEnabled: false, curveSegments: 16 }), c, 0, 0, -.25, g); return g; }
function panggung(c, atap, sg = 1) {
  const g = kel(); [-1.3, 0, 1.3].forEach((x) => [-1.1, 1.1].forEach((z) => bentuk(new T.CylinderGeometry(.08, .09, 3, 4), 0x5a4534, x, -1.2, z, g))); kotak(g, 3.5, .14, 3.2, 0x77604a, 0, .3, 0); kotak(g, 2.9, 1.5 * sg, 2.3, c, 0, .35 + .75 * sg, -.1);
  for (const s of [-1, 1]) kotak(g, 3.6, .08, 1.75, atap, 0, .85 + 1.5 * sg, s * .7 - .1).rotation.x = s * .42; kotak(g, .5, 1.05, .06, 0x4b3526, 0, .95, 1.07); [-.95, .95].forEach((x) => nyala(kotak(g, .5, .5, .06, 0xbfd8dc, x, 1.2, 1.07), JENDELA, .85, .9)); return berdinding(g, 2, 3);
}
// atap limas segi empat panjang
function limas(g, w, d, h, c, x, y, z, r = 0) { const b = new T.CylinderGeometry(.001, 1, h, 4, 1, true); b.rotateY(Math.PI / 4); const m = bentuk(b, c, x, y + h / 2, z, g), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const atas = p.getY(i) > 0; p.setX(i, atas ? Math.sign(p.getX(i) || 1) * 0 + (p.getX(i) > 0 ? r : -r) : Math.sign(p.getX(i)) * w / 2); p.setZ(i, atas ? 0 : Math.sign(p.getZ(i)) * d / 2); } return m; }
const pelana = (g, w, d, h, c, x, y, z) => { const a = Math.atan2(h, d / 2), l = Math.hypot(h, d / 2); for (const s of [-1, 1]) kotak(g, w, .14, l + .1, c, x, y + h / 2, z + s * d / 4).rotation.x = s * a; const t = new T.Shape(); t.moveTo(-d / 2, 0); t.lineTo(d / 2, 0); t.lineTo(0, h); t.closePath(); for (const s of [-1, 1]) { const m = bentuk(new T.ShapeGeometry(t), 0xd9cfa9, x + s * (w / 2 - .2), y, z, g); m.rotation.y = s * Math.PI / 2; } };
const jendela = (g, x, y, z, w = .9, h = 1.1) => { kotak(g, w + .2, h + .2, .08, 0xffffff, x, y, z); nyala(kotak(g, w, h, .12, 0x39454e, x, y, z), JENDELA, .75); };
const wajik = (g, x, y, z, s = .7) => { kotak(g, s, s, .1, 0x2b4a86, x, y, z).rotation.z = Math.PI / 4; };
const tiangBawah = (g, w, d, x, z, y = 0, j = 3) => { for (let a = -w / 2; a <= w / 2 + .01; a += j) for (let b = -d / 2; b <= d / 2 + .01; b += j) bentuk(new T.CylinderGeometry(.14, .14, 4, 5), 0x7d776b, x + a, y - 2, z + b, g); };
// gedung besar krem beratap biru di sisi selatan jembatan (menghadap sungai = -z)
function gedungBiru() {
  const g = kel(), f = -6.2; tiangBawah(g, 32, 14, 0, 0, .3, 3.2); kotak(g, 34, .4, 16, 0x9a9488, 0, .4, 0);
  for (let x = -16; x <= 16; x += 3.2) kotak(g, .28, 2.6, .28, 0xcfc7b0, x, 1.9, -7.6); kotak(g, 30, 2.6, 10, 0x5f6a70, 0, 1.9, 1); for (let i = 0; i < 9; i++) kotak(g, 2.2, 1, .6, [0x2f7fc1, 0xd9803a, 0xe5e0d0, 0x4a9a6a][i % 4], -13 + i * 3.2, 1.1, -7);
  const teras = kotak(g, 35, .16, 4.4, ATAPB, 0, 3.75, -7.5); teras.rotation.x = -.32; for (const s of [-1, 1]) kotak(g, 4, .16, 16, ATAPB, s * 17.2, 3.7, 0).rotation.z = s * -.3;
  kotak(g, 30, 3.4, 11, KREM, 0, 5.4, .2); for (const x of [-12.5, -9.4, 9.4, 12.5, -4.6, 4.6]) jendela(g, x, 5.5, -5.35, 1.6, 1.4); kotak(g, 6.5, .9, .1, 0xe0b93f, -8.4, 4.5, -5.36); kotak(g, 6.5, .9, .1, 0xe0b93f, 8.4, 4.5, -5.36);
  for (const s of [-1, 1]) { limas(g, 11, 7, 1.7, ATAPB, s * 8.6, 7.1, -3.4, 3); kotak(g, 4, 3.8, 2.4, KREM, s * 2.6, 5.5, f); jendela(g, s * 2.6, 5.6, f - 1.24, 2, 1.7); limas(g, 5.2, 4, 1.6, ATAPB, s * 2.6, 7.4, f + .1, .6); }
  kotak(g, 28, 2.9, 8, KREM, 0, 8.7, 2); kotak(g, 28.6, .3, 8.6, 0xffffff, 0, 10.2, 2); for (let x = -12.6; x <= 12.7; x += 2.1) kotak(g, .9, 1.2, .1, 0x39454e, x, 8.9, -2.03); const s = new T.Shape(); s.moveTo(-4.5, 0); s.lineTo(4.5, 0); s.lineTo(0, 2.4); s.closePath(); bentuk(new T.ExtrudeGeometry(s, { depth: 7, bevelEnabled: false }), KREM, 0, 10.3, -2.2, g); pelana(g, 24, 7, 1.7, ATAPB, 0, 10.3, 2.4);
  for (const k of [-1, 1]) { const x = k * 14; kotak(g, 4.2, 9.6, 4.2, KREM, x, 7.4, -4.6); kotak(g, 4.6, .3, 4.6, 0xffffff, x, 9.4, -4.6); wajik(g, x, 5.4, -6.75); wajik(g, x, 8.2, -6.75, .5); for (const q of [-1, 1]) kotak(g, .8, 1.3, .1, 0x39454e, x + q * .9, 10.9, -6.72); wajik(g, x + k * 2.13, 8.2, -4.6, .5); limas(g, 5.8, 5.8, 2.7, ATAPB, x, 12.2, -4.6); limas(g, 7.4, 6.4, 1.3, ATAPB, x, 7, -5.4, 1); }
  return berdinding(g, 0, 4);
}
// pasar panjang di atas tiang
function losPasar(w, d, atap, dinding) { const g = kel(); tiangBawah(g, w, d, 0, 0, .2, 2.6); kotak(g, w + 1, .3, d + 1, 0x8b7c66, 0, .25, 0); for (let x = -w / 2; x <= w / 2 + .1; x += 2.6) for (const s of [-1, 1]) kotak(g, .2, 2.7, .2, 0xe8e0cc, x, 1.7, s * d / 2); for (let x = -w / 2 + 1.3; x < w / 2; x += 2.6) kotak(g, 2.4, .7, .1, 0xf2eedd, x, .75, -d / 2); kotak(g, w - 1, 1.6, d - 2.5, dinding, 0, 1.2, .8); for (let x = -w / 2 + 1.3; x < w / 2; x += 2.6) bohlam(g, bentuk, x, 2.7, -d / 2 + .5, { pendar: 1.8 }); pelana(g, w + 1.6, d + 2.2, 2, atap, 0, 3, 0); return berdinding(g, 2, 3); }
function rukoBata(w, n, d, c) { const g = kel(); kotak(g, w, n * 2.6, d, c, 0, n * 1.3, 0); for (let i = 1; i <= n; i++) { kotak(g, w + .2, .18, d + .2, 0xb9b2a4, 0, i * 2.6, 0); if (i > 1) for (let x = -w / 2 + 1; x < w / 2 - .5; x += 1.8) nyala(kotak(g, .8, 1, .1, 0x3a3532, x, i * 2.6 - 1.3, -d / 2 - .02), JENDELA, acak(.3, .85)); } for (let i = 0; i <= Math.round(w / 3.6); i++) kotak(g, .2, n * 2.6, .24, 0xb9b2a4, -w / 2 + i * w / Math.round(w / 3.6), n * 1.3, -d / 2); if (acak() > .5) bentuk(new T.CylinderGeometry(.7, .7, 1.3, 10), 0xe57a2e, w / 4, n * 2.6 + .7, 0, g); return berdinding(g, new T.Color(c).r > new T.Color(c).b * 2.2 ? 1 : 0, 3); }
function tendaLengkung(w, d, c) { const g = kel(); for (let i = -1; i <= 1; i++) { batang(g, [i * w * .3, 2.95, 0], [i * w * .3, 4.1, 0], .012, 0x24262a, 3); bohlam(g, bentuk, i * w * .3, 2.9, 0, { r: .1, pendar: 2.2, lantai: .08, luas: 3 }); } const m = bentuk(new T.CylinderGeometry(d * .62, d * .62, w, 12, 1, true, -.93, 1.86), c, 0, 0, 0, g); m.geometry.rotateX(-Math.PI / 2); m.geometry.rotateY(Math.PI / 2); m.position.y = 3.6 - d * .62 + .75; const dalam = m.clone(); dalam.geometry = m.geometry.clone(); const ix = dalam.geometry.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.add(dalam); for (const x of [-1, 0, 1]) for (const z of [-1, 1]) kotak(g, .16, 3.2, .16, 0x3d4248, x * (w / 2 - .3), 1.6, z * d * .46); return g; }
function mejaKursi(c = 0xd9332f) { const g = kel(); kotak(g, 1, .08, 1, 0xf2f2ee, 0, .8, 0); kotak(g, .1, .8, .1, 0xaaaaaa, 0, .4, 0); for (const [x, z] of [[-.9, 0], [.9, 0], [0, .9], [0, -.9]]) { kotak(g, .5, .5, .5, c, x, .25, z); kotak(g, x ? .08 : .5, .55, x ? .5 : .08, c, x * 1.28, .72, z * 1.28); } return g; }
let kiniMobil = 0; function mobil(c) { const g = kel(), m = aset(kiniMobil++ % 2 ? 'wagon' : 'van', c, .98); m.rotation.y = Math.PI / 2; g.add(m); return g; }
// Gerobak jajan mengikuti foto acuan, tanpa merek. Muka gerobak menghadap +z.
const KAYU = 0xb8733a, KAYU2 = 0x945628, KAYU3 = 0xd29a5a, SENG = 0xb9c4ca;
function rodaJari(g, x, y, z, r = .62) {
  bentuk(new T.TorusGeometry(r, .05, 8, 28), 0x26272b, x, y, z, g, true); bentuk(new T.TorusGeometry(r - .07, .022, 6, 28), 0xd5dade, x, y, z, g, true);
  for (let i = 0; i < 9; i++) kotak(g, (r - .07) * 2, .014, .014, 0xdfe4e8, x, y, z).rotation.z = i / 9 * Math.PI; bentuk(new T.CylinderGeometry(.07, .07, .16, 10).rotateX(Math.PI / 2), 0x8c949a, x, y, z, g, true);
}
function tumpukan(g, x, y, z, w, d, n, warnaG = [0xd98f2c, 0xc97a20, 0xe5a640]) { for (let i = 0; i < n; i++) { const t = i / n, m = bentuk(pahat(new T.IcosahedronGeometry(.105, 0), .025), warnaG[i % warnaG.length], x + acak(-w, w) * (1 - t * .7), y + t * .22, z + acak(-d, d) * (1 - t * .7), g); m.scale.set(1.25, .75, 1); m.rotation.y = acak(0, 6); } }
const keranjang = (g, x, y, z, w, d) => { kotak(g, w, .04, d, 0xcfd6da, x, y, z); for (const q of [-1, 1]) { kotak(g, w, .16, .025, 0xb4bec4, x, y + .1, z + q * d / 2); kotak(g, .025, .16, d, 0xb4bec4, x + q * w / 2, y + .1, z); } };
const toples = (g, x, y, z, isi, tutup) => { bentuk(new T.CylinderGeometry(.13, .13, .3, 12), isi, x, y + .15, z, g, true); bentuk(new T.CylinderGeometry(.115, .125, .08, 12), 0xeaf3f5, x, y + .34, z, g, true); bentuk(new T.CylinderGeometry(.13, .13, .07, 12), tutup, x, y + .41, z, g, true); };
const atapPelana = (g, w, d, y, c, tepi) => { for (const q of [-1, 1]) { const m = kotak(g, w, .07, d * .56, c, 0, y + .13, q * d * .26); m.rotation.x = q * .3; kotak(g, w + .04, .1, .06, tepi, 0, y - .03, q * d * .53); } for (const q of [-1, 1]) kotak(g, .06, .2, d * .75, tepi, q * (w / 2 - .06), y + .02, 0); };
export function gerobakJajan(jenis) {
  const g = kel(), simpan = benih; benih = 77;
  if (jenis === 'gorengan') {
    kotak(g, 2.3, .72, 1.05, KAYU, 0, .92, 0); for (const x of [-1.15, -.38, .38, 1.15]) kotak(g, .08, .78, 1.1, KAYU2, x, .92, 0); kotak(g, 2.36, .08, 1.12, KAYU2, 0, .56, 0); kotak(g, 2.75, .1, 1.45, KAYU3, 0, 1.33, .05); kotak(g, 2.79, .12, .06, KAYU2, 0, 1.32, .79);
    for (const x of [-.95, .95]) for (const z of [-.5, .42]) kotak(g, .09, 1.5, .09, KAYU2, x, 2.1, z); kotak(g, 2, .07, .5, KAYU, 0, 2.18, -.3); kotak(g, 2.1, .28, .06, KAYU, 0, 2.68, .44); kotak(g, 2.1, .28, .06, KAYU, 0, 2.68, -.52); atapPelana(g, 2.75, 1.55, 2.88, KAYU3, KAYU2);
    keranjang(g, -.05, 1.42, .4, .72, .56); tumpukan(g, -.05, 1.5, .4, .28, .2, 20); keranjang(g, .78, 1.42, .4, .72, .56); tumpukan(g, .78, 1.5, .4, .28, .2, 20, [0x8fa04a, 0xc98a2c, 0xdba03c]);
    [[.05, 0xb8331f, 0xd9b02e], [.36, 0xc9571f, 0xe9edef], [.67, 0xa82a1c, 0xd2342c]].forEach(([x, a, b]) => toples(g, x, 1.38, -.22, a, b)); tumpukan(g, -.45, 2.27, -.3, .34, .14, 14); tumpukan(g, .4, 2.27, -.3, .34, .14, 14);
    for (let i = 0; i < 5; i++) { const x = -.62 + i * .13; bentuk(new T.CapsuleGeometry(.05, .26, 3, 8), 0xc8402c, x, 1.68, -.25, g, true); kotak(g, .02, .2, .02, 0xd9b782, x, 1.45, -.25); }
    rodaJari(g, -.62, .62, .64); rodaJari(g, -.62, .62, -.64); for (const z of [-.4, .4]) { kotak(g, .1, .6, .1, KAYU2, .95, .3, z); kotak(g, .75, .07, .07, KAYU2, 1.6, 1.12, z); }
  } else if (jenis === 'nasi') {
    kotak(g, 2.1, .86, .98, SENG, 0, .95, 0); for (const x of [-1.05, -.1, 1.05]) for (const z of [-.5, .5]) kotak(g, .1, 1, .08, KAYU, x, .92, z); kotak(g, 2.2, .1, 1.06, KAYU, 0, .5, 0); kotak(g, .9, .1, .05, KAYU, .48, .64, .51); kotak(g, .78, .24, .3, KAYU3, .48, 1.2, .5); bentuk(new T.SphereGeometry(.035, 8, 6), 0xdadfe2, .48, 1.2, .67, g);
    kotak(g, 2.6, .09, 1.3, KAYU3, 0, 1.4, .06); kotak(g, 2.62, .11, .05, KAYU2, 0, 1.39, .72);
    for (const x of [-1, 1]) for (const z of [-.48, .44]) kotak(g, .1, 1.5, .1, KAYU, x, 2.15, z); for (const z of [-.48, .44]) kotak(g, 2.1, .09, .08, KAYU2, 0, 2.42, z); kotak(g, 2, .06, .9, KAYU, 0, 2.44, 0); kotak(g, 2, 1, .04, 0xd9e6e6, 0, 1.92, -.48); atapPelana(g, 2.6, 1.5, 2.88, 0x9db3ae, KAYU);
    { const x = .62; kotak(g, .72, .07, .06, KAYU2, x, 1.52, .46); kotak(g, .07, .9, .06, KAYU2, x - .34, 1.92, .46); kotak(g, .07, .9, .06, KAYU2, x + .34, 1.92, .46); kotak(g, .06, .9, .05, KAYU2, x, 1.92, .46); kotak(g, .6, .86, .02, 0xcfe4e8, x, 1.94, .4); }
    bentuk(new T.CylinderGeometry(.3, .3, .46, 18), 0xc9d1d6, -.62, 1.68, -.08, g, true); bentuk(new T.CylinderGeometry(.32, .32, .05, 18), 0xe6ebee, -.62, 1.93, -.08, g, true); bentuk(new T.SphereGeometry(.05, 8, 6), 0x33363a, -.62, 1.99, -.08, g);
    [[-.95, .42], [-.6, .46]].forEach(([x, z]) => { bentuk(new T.CylinderGeometry(.13, .09, .13, 12), 0xf0762a, x, 1.51, z, g, true); bentuk(new T.CylinderGeometry(.03, .13, .06, 12), 0xf0762a, x, 1.6, z, g, true); });
    bentuk(new T.CylinderGeometry(.24, .24, .03, 16), 0x3f9a4a, -.12, 1.46, .44, g, true); bentuk(new T.SphereGeometry(.17, 14, 8, 0, 6.3, 0, 1.6), 0xfff6e0, -.12, 1.47, .42, g, true); bentuk(new T.SphereGeometry(.05, 8, 6), 0xffb52e, -.02, 1.56, .55, g, true); bentuk(new T.SphereGeometry(.045, 8, 6), 0xc9342a, -.2, 1.55, .56, g, true);
    kotak(g, .3, .16, .24, 0x3fbf4f, 1.08, 1.53, .3); rodaJari(g, -.4, .64, .62, .64); rodaJari(g, -.4, .64, -.62, .64); bentuk(new T.CylinderGeometry(.14, .14, .08, 12).rotateX(Math.PI / 2), 0xb5382c, .9, .16, .4, g); bentuk(new T.CylinderGeometry(.14, .14, .08, 12).rotateX(Math.PI / 2), 0xb5382c, .9, .16, -.4, g); for (const z of [-.42, .42]) { kotak(g, .08, .3, .08, 0x55595e, .9, .36, z); kotak(g, .7, .07, .07, KAYU3, 1.6, 1.32, z); }
  } else if (jenis === 'kaca') {
    kotak(g, 2.3, .72, .95, 0xf2d21f, 0, .98, 0); kotak(g, 2.36, .07, 1, SENG, 0, .6, 0); kotak(g, 2.4, .08, 1.05, 0xdfe5e8, 0, 1.38, 0); for (const x of [-1.12, 1.12]) for (const z of [-.46, .46]) { kotak(g, .07, 2.3, .07, SENG, x, 1.75, z); kotak(g, .07, .6, .07, 0x7f8a90, x, .3, z); }
    kotak(g, 2.24, 1, .03, 0xcfdcde, 0, 1.95, -.46); kotak(g, 2.3, .06, .06, SENG, 0, 1.78, .46); kotak(g, 2.36, .32, .06, 0xf2d21f, 0, 2.72, .5); kotak(g, 2.36, .07, .08, 0x2b3f86, 0, 2.54, .5); kotak(g, 2.2, .1, .06, 0x2b3f86, 0, 1.24, .49); kotak(g, 2.75, .07, 1.5, 0x8fa0a6, 0, 2.95, .08).rotation.x = .07;
    kotak(g, 1.9, .04, .7, 0xf6f6f2, 0, 1.45, 0); tumpukan(g, -.7, 1.52, .1, .24, .2, 22); tumpukan(g, -.05, 1.52, .1, .26, .2, 20, [0xb8651d, 0xc97a20]); for (let i = 0; i < 9; i++) kotak(g, .2, .13, .2, i % 2 ? 0xc98a35 : 0xd99a40, .55 + (i % 3) * .22, 1.54 + Math.floor(i / 3) * .13, .12);
    rodaJari(g, .2, .62, .58); rodaJari(g, .2, .62, -.58);
  } else {
    const M = 0xd8232b, P = 0xf3f5f6, H = 0x1f2024; kotak(g, 1.9, .95, 1.15, M, .55, 1.02, 0); kotak(g, 2, .1, 1.25, P, .55, 1.54, 0); kotak(g, .02, .03, 1.25, 0xb9c4ca, .55, 1.6, 0); kotak(g, 1.94, .05, 1.19, 0x9d161c, .55, .57, 0);
    kotak(g, .06, .06, 1.45, P, 1.72, .5, 0); for (const z of [-.7, .7]) kotak(g, 1.6, .06, .06, P, .92, .5, z); for (const z of [-.68, .68]) { bentuk(new T.TorusGeometry(.32, .1, 8, 22), H, .3, .4, z, g, true); bentuk(new T.CylinderGeometry(.22, .22, .12, 14).rotateX(Math.PI / 2), 0x9aa3a9, .3, .4, z, g, true); bentuk(new T.TorusGeometry(.47, .06, 6, 16, Math.PI), P, .3, .42, z, g, true); }
    const w = [0xb5702c, 0x6b3f22, 0x7fae3f, 0xa58cd0, 0xd88a2a]; w.forEach((c, i) => { const x = .02 + i * .27; bentuk(new T.CylinderGeometry(.1, .075, .26, 12), c, x, 1.73, .25, g, true); bentuk(new T.CylinderGeometry(.105, .105, .04, 12), 0xf7fafb, x, 1.88, .25, g, true); kotak(g, .02, .2, .02, 0xe5484d, x, 1.98, .25); });
    kotak(g, .5, .12, .3, H, -.9, .62, 0); batang(g, [-.5, .6, 0], [-.62, 1.75, 0], .05, H); batang(g, [-.62, 1.72, -.36], [-.62, 1.72, .36], .035, H); for (const z of [-.36, .36]) bentuk(new T.CylinderGeometry(.05, .05, .16, 10).rotateX(Math.PI / 2), 0x55595e, -.62, 1.72, z, g); bentuk(new T.SphereGeometry(.1, 10, 8), 0xeaf3f5, -.68, 1.55, 0, g, true);
    batang(g, [-.6, .6, 0], [-1.35, .62, 0], .09, P); batang(g, [-1.25, .6, 0], [-1.4, 1.1, 0], .05, H); { const m = bentuk(new T.SphereGeometry(.28, 14, 10), H, -1.4, 1.14, 0, g, true); m.scale.set(1.15, .35, .85); } { const m = bentuk(new T.SphereGeometry(.24, 14, 10), H, -1.95, 1.08, 0, g, true); m.scale.set(1.2, .35, .85); } kotak(g, .5, .2, .24, P, -1.75, .86, 0);
    bentuk(new T.TorusGeometry(.33, .09, 8, 24), H, -1.98, .42, 0, g, true); bentuk(new T.CylinderGeometry(.14, .14, .14, 12).rotateX(Math.PI / 2), 0x9aa3a9, -1.98, .42, 0, g, true); batang(g, [-1.35, .6, .12], [-1.98, .42, .12], .04, P);
  }
  { const y = jenis === 'es' ? 2.3 : 2.5, z = jenis === 'es' ? .2 : .1; if (jenis === 'es') batang(g, [.55, 1.6, -.4], [.55, 2.35, .1], .025, 0xf3f5f6); batang(g, [.15, y + .08, z], [.15, y + .3, z], .012, 0x24262a, 3); bohlam(g, bentuk, .15, y, z, { r: .09, pendar: 2.6, lantai: .06, luas: 3.2 }); }
  const PX = { gorengan: [[.42, 1.38, -.12, 1.35]], nasi: [[.05, 1.44, .28, 1.35]], kaca: [[-.35, 1.42, -.2, 1.3]] }[jenis] || []; for (const [x, y, z, k] of PX) { const m = aset('bumbu', null, k); m.position.set(x, y, z); g.add(m); } if (jenis === 'gorengan') { const m = aset('kompor', null, 1.5); m.position.set(-.9, 1.38, .3); g.add(m); }
  berlapis(g, { [KAYU]: 2, [KAYU2]: 2, [KAYU3]: 2, 0x9db3ae: 3, 0x8fa0a6: 3 }); benih = simpan; g.scale.setScalar(1.12); return g;
}
// kolam bundar bertingkat
function kolam() { const g = kel(); bentuk(new T.CylinderGeometry(6.6, 6.7, .5, 40), 0xe2807c, 0, .25, 0, g); bentuk(new T.CylinderGeometry(6.5, 6.5, .04, 40), 0xb9b4a8, 0, .52, 0, g); bentuk(new T.CylinderGeometry(5.5, 5.5, 1.15, 40), 0xeabf3c, 0, .6, 0, g); bentuk(new T.CylinderGeometry(4.7, 5.3, 1.9, 40), 0x2f62ad, 0, .98, 0, g); bentuk(new T.TorusGeometry(4.6, .26, 6, 40).rotateX(Math.PI / 2), 0xe9b9ae, 0, 1.95, 0, g); bentuk(new T.CylinderGeometry(4.4, 4.4, .06, 32), 0x7d8f63, 0, 1.93, 0, g); bentuk(new T.CylinderGeometry(1.5, 1.5, 1, 20), 0xb7b4aa, 0, 2.1, 0, g);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; const t = tanaman(i); t.position.set(Math.cos(a) * 4.6, 2.05, Math.sin(a) * 4.6); g.add(t); if (i % 2) { const q = kotak(g, 1, .7, .1, 0x1c2430, Math.cos(a + .3) * 5.06, 1.25, Math.sin(a + .3) * 5.06); q.rotation.y = Math.PI / 2 - a - .3; } } return g; }
function tanaman(i = 0) { const g = kel(); bentuk(new T.CylinderGeometry(.42, .3, .5, 9), 0x2f2f31, 0, .25, 0, g); bentuk(new T.CylinderGeometry(.05, .07, .6, 5), 0x6b4a33, 0, .7, 0, g); bentuk(pahat(new T.IcosahedronGeometry(.62, 1), .07), [0x2f7f42, 0x8a4a34, 0x4f9a45][i % 3], 0, 1.3, 0, g).scale.y = 1.25; return g; }
const pohon = (s = 1) => { const g = kel(); pohonAlam(g, 0, 0, s * 1.25); return g; };
export function buatPerahu(c = 0x2fa9c9, besar) { const g = kel(), m = besar ? aset('nelayan', c, 5.6) : aset('sampan', c, 4.6); m.rotation.y = Math.PI / 2; m.position.y = besar ? .1 : -.05; g.add(m); return g; }
function speedboat() { const g = kel(), s = new T.Shape(); s.moveTo(-3.2, .7); s.lineTo(-3, -.3); s.lineTo(2, -.3); s.quadraticCurveTo(3.6, 0, 4.4, .95); s.closePath(); bentuk(new T.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: false }), 0xf6f7f5, 0, 0, -.85, g); kotak(g, 6, .12, 1.75, 0x2f7fc1, 0, .35, 0); kotak(g, 4.4, .95, 1.5, 0xf6f7f5, -.5, 1.15, 0); kotak(g, 4.1, .42, 1.54, 0x28343d, -.5, 1.25, 0); kotak(g, .5, .7, .9, 0x26282b, -3.3, .6, 0); return g; }
// langit mendung berawan seperti di video
function langitAwan(adegan) { const m = new T.Mesh(new T.SphereGeometry(205, 40, 20, 0, 6.2832, 0, 1.68), rupaLangit(new T.MeshBasicMaterial({ map: petaLangit, side: T.BackSide, fog: false, depthWrite: false, toneMapped: false }))); m.renderOrder = -1; adegan.add(m); langitAir.value = petaLangit; return m; }

export const SURYA_WFC = [13, 18, -12];
export function buatPulau(adegan) {
  aturTeduh(SURYA_WFC); benih = 11; const halang = [], petak = {}, tambah = (o, x) => { const k = Math.floor((x + 200) / 34); (petak[k] ||= kel()).add(o); };
  const taruh = (o, x, z, r = 0, ry = 0, y = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; if (s !== 1) o.scale.multiplyScalar(s); tambah(o, x); if (r) halang.push({ x, z, r }); return o; };
  // lantai dan tiang beton
  LANTAI.forEach(([a, b, c, d], i) => { if (i === 2) return; for (let x = a; x < b; x += 22) { const e = Math.min(b, x + 22), g = kel(); kotak(g, e - x, .5, d - c, [0x5d5f60, 0x5d5f60, 0, 0xa39d90, 0x9b968b, 0x9b968b, 0x5d5f60, 0xa09a8c][i], (x + e) / 2, -.25 - i * .004, (c + d) / 2).userData.jalan = true; tambah(g, (x + e) / 2); } if (i !== 7) for (let x = a + 1.2; x <= b; x += 5.5) for (let z = c + 1.2; z <= d; z += 5.5) { const g = kel(); bentuk(new T.CylinderGeometry(.34, .34, 3.4, 7), BETON, x, -2, z, g); kotak(g, 1, .5, 1, BETON, x, -.7, z); tambah(g, x); } });
  jembatan(tambah);
  [[-46, 27, -46, -4], [-46, -4, -17, -4], [-17, -4, -17, -14], [-17, -14, -5, -14], [-5, -14, -5, -4], [-5, -4, 43, -4], [43, 4, -38, 4], [-38, 4, -38, 27], [97, -5, 97, -16], [97, -16, 99, -16], [99, -16, 99, -30], [99, -30, 115, -30], [115, -30, 115, -16], [115, -16, 141, -16], [141, -16, 141, 18], [141, 18, 124, 18], [124, 18, 124, 36], [114, 36, 114, 18], [114, 18, 97, 18], [97, 18, 97, 5]].forEach(([a, b, c, d]) => { const n = Math.max(1, Math.round(Math.hypot(c - a, d - b) / 26)); for (let i = 0; i < n; i++) { const g = kel(), l = (t) => [a + (c - a) * t, b + (d - b) * t]; pagar(g, ...l(i / n), ...l((i + 1) / n)); tambah(g, l((i + .5) / n)[0]); } });
  for (let x = -35; x <= 41; x += 10.5) { if (x < -18 || x > -4) taruh(lampuUkir(), x, -4.45, 0, -Math.PI / 2); taruh(lampuUkir(), x + 3, 4.45, 0, Math.PI / 2); }
  for (let z = 3; z < 26; z += 9) { taruh(lampuUkir(), -46.4, z, 0, 0); taruh(lampuUkir(), -37.6, z + 4, 0, Math.PI); } for (const x of [48, 92]) for (const k of [-1, 1]) taruh(lampuUkir(), x, k * 5.5, 0, k * Math.PI / 2, tinggi(x, 0));
  for (const [x, z] of [[98, -15], [140, -15], [140, 17], [113, 17], [125, 30], [100, -29]]) taruh(lampuUkir(), x, z, .3, acak(0, 6));
  // gerbang barat: pos kuning, warung biru, portal, kapal kayu tua
  { const g = kel(); kotak(g, 3.2, 2.9, 3, 0xf0b92f, 0, 1.45, 0); kotak(g, 3.24, .8, 3.04, 0x2f6fb8, 0, .4, 0); kotak(g, 4.4, .3, 4.2, 0x3a4a72, 0, 3.05, 0); nyala(kotak(g, 1.6, 1, .1, 0x2f3a44, 0, 1.8, -1.52), JENDELA, .8, 1.6); nyala(kotak(g, .1, 1, 1.6, 0x2f3a44, -1.62, 1.8, 0), JENDELA, .8); sorot(g, 0, .08, -3, 3); taruh(berdinding(g, 0, 3), -35.6, 26, 2.1); }
  { const g = kel(); kotak(g, 2.6, 2.3, 2.6, 0x3f8fae, 0, 1.15, 0); for (let i = 0; i < 6; i++) kotak(g, 2.66, .03, 2.66, 0x2c6b86, 0, .3 + i * .36, 0); nyala(kotak(g, 1.9, .9, .1, 0x46b3e6, 0, 1.7, -1.34), JENDELA, .8, 1.6); limas(g, 3.8, 3.8, 1, 0xc4623f, 0, 2.3, 0, .6); taruh(berdinding(g, 2, 3), -32.5, 34, 2); }
  { const g = kel(); kotak(g, .3, 1.3, .3, 0x2f6fb8, 0, .65, 0); batang(g, [0, 1.2, 0], [5.4, 4.8, 0], .09, 0x3f8fc9); taruh(g, -48.4, 28.4, .4); }
  GEROBAK.forEach((k) => { taruh(gerobakJajan(k.jenis), k.x, k.z, 1.15, k.a, tinggi(k.x, 0)); if (k.jenis === 'es') halang.push({ x: k.x - 2.1, z: k.z, r: .7 }); }); taruh(rukoBata(9, 4, 7, 0xb8b3a2), -26, 38.5, 0, -Math.PI / 2, -.2); taruh(rukoBata(8, 3, 7, 0xd8c98a), -62, 37, 0, Math.PI / 2, -.2);
  { const p = buatPerahu(0x3c3f42, 1); taruh(p, -53, 20, 0, 1.45, -1, 1.7); }
  // tenda terapung di titian
  taruh(tendaLengkung(9, 5.4, 0xe9ebea), -11, -10.4); [[-14.4, -11], [-11, -11.4], [-7.6, -11]].forEach(([x, z]) => taruh(mejaKursi(), x, z, 1.15)); 
  // pujasera utara: dua tenda putih
  taruh(tendaLengkung(13, 5.6, 0xf0f1ef), 107, -26); taruh(tendaLengkung(13, 5, 0x4a5258), 107, -19.6); for (let i = 0; i < 4; i++) { taruh(mejaKursi(), 102 + i * 3.4, -27, 1.1); if (i !== 2) taruh(mejaKursi(0x2f7fc1), 102 + i * 3.4, -20, 1.1); }
  // pelataran: papan nama, taring, kolam, tenda gelap, mobil
  { const g = kel(); kotak(g, 15, .95, 1.4, 0x6f7272, 0, .47, 0); for (const y of [1.35, 2.35, 2.9]) batang(g, [-6.6, y, -.15], [6.6, y, -.15], .05, 0xe9ecec); for (let i = 0; i < 12; i++) bentuk(pahat(new T.IcosahedronGeometry(.28, 0), .05), 0x4f8a45, -6 + i * 1.1, 1.05, .35, g); taruh(g, 127.5, -14.3); for (let x = 121; x <= 134; x += 1.6) halang.push({ x, z: -14.4, r: 1 }); }
  [[8.1, 5.4, 0x2b7cc4], [11, 5, 0xe3ae22], [13.4, 4.7, 0xb0262f]].forEach(([d, t, c]) => { taruh(taring(t, c), 127.5 - d, -14.4, .6); const o = taring(t, c); o.rotation.y = Math.PI; taruh(o, 127.5 + d, -14.4, .6, Math.PI); });
  taruh(kolam(), 113, 3, 6.7); taruh(tendaLengkung(11, 5, 0x4a5258), 137.4, 9, 0, Math.PI / 2); [[137.5, 5.5], [137.5, 9], [137.5, 12.5]].forEach(([x, z]) => taruh(mejaKursi(), x, z, 1.15)); [[101, 14, 0xf4f5f3, .1], [105, 14.4, 0x4a4f55, -.05], [101.4, -12, 0xc9d3d6, 1.5], [131, 15, 0xf4f5f3, 3.1], [135.5, 15.2, 0x24282c, 3.1]].forEach(([x, z, c, r]) => { taruh(mobil(c), x, z, 1.5, r + Math.PI / 2); });  [[117, -14.6], [138.6, -13.8], [98.6, 16.6]].forEach(([x, z], i) => taruh(tanaman(i), x, z, .6));
  // sisi kota di selatan
  { const g = kel(); kotak(g, 330, 1.6, 60, 0x85795f, 30, -1.6, 74); tambah(g, 30); }
  taruh(gedungBiru(), 79, 25); taruh(losPasar(20, 6, 0x4d92c4, 0x9aa7ad), 105, 27); taruh(losPasar(19, 5.4, 0xb8463f, 0xcfc4a6), 47, 25);
  { const g = kel(); for (const [x0, z0, x1, z1] of [[36, 19, 58, 19], [39, 13, 39, 19], [57, 14, 57, 19], [88, 12, 88, 17]]) { const L = Math.hypot(x1 - x0, z1 - z0), h = x1 > x0; kotak(g, h ? L : 1.3, .14, h ? 1.3 : L, 0x8a745a, (x0 + x1) / 2, .1, (z0 + z1) / 2); for (let i = 0; i <= L; i += 2) for (const s of [-.5, .5]) batang(g, [x0 + (h ? i : s), -2.4, z0 + (h ? s : i)], [x0 + (h ? i : s), .9, z0 + (h ? s : i)], .06, 0x6b5a48, 4); } tambah(g, 50); for (let i = 0; i < 26; i++) { const q = kel(), x = acak(8, 72), z = acak(9, 15); batang(q, [x, -2, z], [x + acak(-.3, .3), acak(.2, 1.2), z], .07, 0x8c7c66, 4); tambah(q, x); } }
  const dd = [0x9b8f7c, 0x5f8fa8, 0xb9ab8e, 0x7c8f86, 0xa8785a, 0x8a8f94], at = [0x8f959a, 0xa0503f, 0x4d92b8, 0x7a6a5a, 0xb9bcbd, 0x3f86b5];
  for (let i = 0; i < 62; i++) { const b = i % 2, x = -118 + i * 2.35 * 1.6 + acak(-.4, .4), z = 21 + b * 6 + acak(-1, 1); if ((x > -66 && x < -20) || (x > 34 && x < 101)) { if (z > 25 && x > 34 && x < 62) taruh(panggung(dd[i % 6], at[i % 6]), x, z + 7, 0, Math.PI, .1, 1.15); continue; } if (x > 109 && x < 129) continue; taruh(panggung(dd[i % 6], at[i % 6], acak(.9, 1.3)), x, z, 0, Math.PI + acak(-.1, .1), -.1, 1.15); }
  for (let i = 0; i < 40; i++) { const x = -110 + i * 5.4 + acak(-1, 1); if (x > 104) continue; taruh(rukoBata(acak(4.5, 7), 2 + Math.floor(acak(0, 3.4)), 6, [0xb0603f, 0xa8573c, 0xc9bda2, 0x9c9a92, 0xbd6d49, 0xd6cdb4][i % 6]), x, 46 + (i % 3) * 6, 0, acak(-.05, .05), -.8); }
  for (let i = 0; i < 48; i++) taruh(pohon(acak(1, 1.7)), acak(126, 185), acak(27, 52), 0, 0, -.9); for (let i = 0; i < 12; i++) taruh(kelapa(acak(1.6, 2.1)), acak(-100, 100), acak(38, 43), 0, 0, -.8);
  { const g = kel(); kotak(g, 8, 3, 5, 0xefe6c0, 0, 1.5, 0); kotak(g, 8.6, .4, 5.6, 0xd98a7a, 0, 3.1, 0); kotak(g, 1.2, 2, .1, 0x3a8a5a, -2, 1, -2.52); jendela(g, 1.6, 1.7, -2.5, 1.4, 1); bentuk(new T.CylinderGeometry(.6, .6, 1.2, 10), 0xe57a2e, 2, 3.9, 0, g); taruh(berdinding(g, 0, 3), 133, 25, 0, 0, -.3); const m = kel(); for (let i = 0; i < 12; i++) { const a = 1.5 - i * .1, b = a - .1; for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { batang(m, [p * a, i * 2, q * a], [p * b, i * 2 + 2, q * b], .08, i % 2 ? 0xf4f4f4 : 0xc93a34, 4); batang(m, [p * a, i * 2, q * a], [-p * b * (p === q ? 1 : -1), i * 2 + 2, q * b * (p === q ? 1 : -1)], .05, i % 2 ? 0xf4f4f4 : 0xc93a34, 3); } } taruh(m, 100, 52, 0, 0, -.8); }
  // seberang sungai dan perahu
  { for (let k = 0; k < 9; k++) { const g = kel(); kotak(g, 46, 1.4, 14, 0x4d6a3e, 0, -.9, 0); for (let i = 0; i < 15; i++) bentuk(pahat(new T.IcosahedronGeometry(acak(2, 3.6), 1), .3), i % 3 ? 0x38663a : 0x4d7d45, -22 + i * 3.1, acak(.2, 1.2), acak(2, 6), g).scale.y = .75; taruh(g, -150 + k * 45, -108); } }
  [[66, 14.5, 0x2fa9c9, 1, .1], [73, 13.6, 0x2fb3c9, 1, 3.2], [60, 14, 0x3d4a50, 1, .05], [52, 13, 0x2c6b4a, 0, .3], [44, 12, 0x5a4636, 0, 2.9], [94, 12, 0x35b3b0, 0, .2], [30, 13, 0x4a3b30, 0, .1], [-12, 14, 0x5a4636, 0, .2], [8, 15, 0x2c6b4a, 0, 3]].forEach(([x, z, c, b, r]) => taruh(buatPerahu(c, b), x, z, 0, r, -1, b ? 1.25 : 1)); taruh(speedboat(), 33, 18, 0, .1, -1, 1.2); taruh(speedboat(), 121, 24, 0, 1.5, -1, 1.2).position.x = 128;
  for (const k in petak) { const m = gabung(petak[k]); m.geometry.computeBoundingSphere(); adegan.add(m); }
  garisBilangan(adegan); const awan = langitAwan(adegan);
  const nama = papanTeks([['TITIAN  ORANG  KAYO', 62, 92, '#b98a3c', '#5b3d1a', "italic 700 92px Georgia,'Times New Roman',serif"], ['MUSTIKO RAJO ALAM', 208, 172, '#7d1626', '#3c0a12', "900 168px Impact,'Arial Black',sans-serif"]], 12.6, 2.9, 1536, 320); nama.position.set(127.5, 2.42, -14.15); adegan.add(nama);
  const lg = new T.PlaneGeometry(420, 260, 84, 52); lg.rotateX(-Math.PI / 2); const laut = new T.Mesh(lg, buatAir(0x7a664e, { pohon: [-101, 24, 4.6, 1], ombak: .13, kilau: [.45, .4, -.8] })); laut.position.set(20, -1.15, -20); adegan.add(laut);
  const armada = [[0x2f8fc1, -34, 1.6, 1], [0x2c6b4a, -46, -2.4, 0], [0x35b3b0, -64, 1.2, 1]].map(([c, z, v, b]) => { const p = gabung(buatPerahu(c, b)); p.scale.setScalar(1.3); p.position.set(acak(-30, 120), -1.1, z); p.rotation.y = v < 0 ? Math.PI : 0; const bl = buihLambung(b ? 1.5 : 1, b ? 5 : 3.4, .7, 2), ek = ombakTetap(b ? 7 : 4.5, b ? 26 : 15); bl.rotation.y = ek.rotation.y = Math.PI / 2; ek.position.x = b ? -4 : -2.6; bl.position.y = ek.position.y = .12; for (const m of [bl, ek]) { m.scale.setScalar(1 / 1.3); p.add(m); } adegan.add(p); return { p, v }; });
  let tl = 0;
  return { halang, laut, awan, siapAir(R) { petaTepi(R, adegan, laut, { x0: -78, x1: 162, z0: -46, z1: 48, y: -1.15, tanpa: [awan, ...armada.map((a) => a.p)] }); }, tik(t) { const d = Math.min(.05, t - tl); tl = t; for (const a of armada) { a.p.position.x += a.v * d; if (Math.abs(a.p.position.x - 40) > 140) a.p.position.x = 40 - Math.sign(a.v) * 139; a.p.position.y = -1.1 + Math.sin(t * 1.3 + a.v) * .1; } } };
}
export function diLantai(o, r) {
  let bx = 0, bz = 0, bd = 1e9; LANTAI.forEach(([a, b, c, d], i) => { const x = Math.min(b - r, Math.max(a + r, o.x)), z = Math.min(d - r, Math.max(c + r, o.z)), q = Math.hypot(x - o.x, z - o.z); if (q < bd) { bd = q; bx = x; bz = z; } }); if (bd) { o.x = bx; o.z = bz; }
}

// ---------- Humus dan warga ----------
export { buatHumus } from './humus.js';
export { buatOrang, siapWarga } from './warga.js';
export function buatJeruk() { const g = kel(); [[-.2, 0], [.2, 0], [0, .25]].forEach(([x, z]) => bentuk(new T.IcosahedronGeometry(.27, 1), 0xf58a1f, x, .27, z, g)); bentuk(new T.IcosahedronGeometry(.27, 1), 0xf79b38, 0, .6, .08, g); bentuk(new T.BoxGeometry(.2, .05, .12), 0x3f9a4a, .05, .88, .08, g); return gabung(g); }

export { kel, bentuk, kotak, batang, pahat, panggung, kelapa };
