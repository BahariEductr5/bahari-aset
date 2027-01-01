// ROBOT SALAH, RAJA SALAH, dan ROBOT RAMAH (sesuai gambar acuan Pak Rahmat).
import * as T from 'three';
import { gabung } from './dunia.js';

const bahan = {}, W = (c) => bahan[c] ||= Object.assign(new T.MeshLambertMaterial({ color: c }), { halus: true });
const V = (x, y, z) => new T.Vector3(x, y, z);
// bola persegi membulat: bentuk dasar badan robot
function bulat(a, b, c, n = 2.6, s = 18) {
  const g = new T.SphereGeometry(1, sg(s, 8), sg(s * .7, 6)), p = g.attributes.position, q = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const d = [p.getX(i), p.getY(i), p.getZ(i)], r = [a, b, c], k = Math.pow(d.reduce((t, v, j) => t + Math.pow(Math.abs(v / r[j]), n), 0), -1 / n), h = d.map((v) => v * k);
    p.setXYZ(i, ...h); const e = V(...h.map((v, j) => Math.sign(v) * Math.pow(Math.abs(v / r[j]), n - 1) / r[j])).normalize(); q.setXYZ(i, e.x, e.y, e.z);
  }
  return g;
}
const zKepala = (x, y, a, b, c, n) => c * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x / a), n) - Math.pow(Math.abs(y / b), n)), 1 / n);
const KABEL = [0xe8662a, 0x3a6fd8, 0xc8303c, 0xe0a52c, 0x3f8f5a];
const TEMA = {
  salah: { kulit: 0xf3f0f8, sela: 0xc9bfe0, tua: 0x5b2fa3, cincin: 0xe63e6d, bola: 0xd02b96, bintang: 0x8a55d6, layar: '#3a0f66', layar2: '#1c0636', tepi: 0x32155c },
  ramah: { kulit: 0xf1ebdd, sela: 0xcfc4ac, tua: 0x2c6fc4, cincin: 0xf0dca0, bola: 0xf2b22c, bintang: 0xe9b63a, layar: '#0b3f86', layar2: '#061f4a', tepi: 0x123a78 },
  raja: { kulit: 0xf1e9d8, sela: 0xc9bb9d, tua: 0x2c6fc4, cincin: 0xe9b63a, bola: 0xf2b22c, bintang: 0xe9b63a, layar: '#0b3f86', layar2: '#061f4a', tepi: 0x1f5fb4 }
};
const PUSAT = [V(0, .8, 0), V(0, 1.24, 0), V(-.45, 1.1, 0), V(.45, 1.1, 0), V(-.27, .46, 0), V(.27, .46, 0), V(0, 1.2, -.3)];

let F = 1; const sg = (n, k = 5) => Math.max(k, Math.round(n * F));
const bola = (r, a = 12, c = 9, ...s) => new T.SphereGeometry(r, sg(a), sg(c, 4), ...s), cincin = (r, q, a, c, l) => new T.TorusGeometry(r, q, sg(a, 3), sg(c), l), tabung = (a, c, h, n, ...s) => new T.CylinderGeometry(a, c, h, sg(n), ...s);
// lempeng bersudut membulat (l lebar, h tinggi, d tebal, r sudut, bv tepi serong)
function papan(l, h, d, r, bv = 0, rebah) {
  const s = new T.Shape(), x = l / 2 - bv, y = h / 2 - bv; s.moveTo(-x + r, -y); s.lineTo(0, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(0, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * bv), bevelEnabled: bv > 0, bevelSize: bv, bevelThickness: bv, bevelSegments: 2, curveSegments: sg(5, 2) }); g.translate(0, 0, -d / 2 + bv); if (rebah) g.rotateX(-Math.PI / 2); return g;
}
function rakit(jenis, f) {
  F = f;
  const t = TEMA[jenis], raja = jenis === 'raja', B = PUSAT.map(() => new T.Group());
  const taruh = (b, g, c, x = 0, y = 0, z = 0, r) => { const m = new T.Mesh(g, W(c)); m.position.set(x, y, z); r && m.rotation.set(...r); B[b].add(m); return m; };
  const pipa = (b, P, r, c, n = 12, k = 5, tutup = false) => taruh(b, new T.TubeGeometry(new T.CatmullRomCurve3(P.map((p) => V(...p)), tutup), Math.max(5, Math.round(n * F)), r, Math.max(3, Math.round(k * F)), tutup), c);
  const ruas = (b, p, q, r1, r2, c) => { const u = V(...p), v = V(...q).sub(u), m = taruh(b, tabung(r2, r1, v.length(), 12), c); m.position.copy(u).addScaledVector(v, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize()); return m; };
  const kusut = (b, x, y, z, s, n) => { for (let i = 0; i < n; i++) { const a = i * 2.4; taruh(b, cincin(s * (.45 + (i % 3) * .16), s * .1, 4, 9, 4.6), KABEL[i % 5], x + Math.cos(a) * s * .3, y + Math.sin(a) * s * .3, z + (i % 2) * s * .12, [a, a * .7, a * 1.3]); } };
  const GEL = 0x2b2a35, TGN = 0x4c4d5a, EMAS = 0xe2a92e;

  // badan
  taruh(0, bulat(.47, .47, .37, 2.9, 22), t.kulit, 0, .8, 0); taruh(0, bulat(.4, .13, .31, 2.4, 14), t.sela, 0, .4, 0);
  taruh(0, papan(.63, .47, .09, .08, .02), t.tua, 0, .9, .345); taruh(0, papan(.53, .37, .03, .05), t.tepi, 0, .9, .388);
  for (const q of [-1, 1]) { const b = taruh(0, tabung(.03, .03, .03, 9), t.tua, q * .2, .56, .335, [1.45, 0, 0]); b.scale.set(1, 1, 1); }
  taruh(0, tabung(.2, .24, .12, 14), GEL, 0, 1.245, 0); for (let i = 0; i < 3; i++) taruh(0, cincin(.225, .016, 4, 16), KABEL[i], 0, 1.215 + i * .03, 0, [1.57, 0, 0]);
  // kotak samping yang terbuka
  { const g = new T.Group(); g.position.set(.5, .5, .16); g.rotation.set(-.1, .75, .4); B[0].add(g); const k = (geo, c, x, y, z) => { const m = new T.Mesh(geo, W(c)); m.position.set(x, y, z); g.add(m); return m; }; k(papan(.34, .46, .1, .07, .018), t.kulit, 0, 0, 0); k(papan(.24, .35, .02, .05), 0x241a2c, 0, 0, .062); for (let i = 0; i < 6; i++) k(cincin(.045 + (i % 3) * .012, .012, 4, 8, 5), KABEL[i % 5], ((i % 2) - .5) * .1, -.1 + i * .04, .075).rotation.set(i, i * .4, i * 2); for (const a of [-1, 1]) for (const b of [-1, 1]) k(bola(.018, 6, 5), t.tua, a * .135, b * .195, .066); }
  pipa(0, [[.5, .32, .12], [.62, .14, .04], [.66, .22, -.14], [.52, .45, -.2]], .016, KABEL[1]); pipa(0, [[.52, .3, .08], [.74, .2, -.08], [.66, .55, -.24], [.4, .72, -.34]], .016, KABEL[0]);

  // kepala
  const K = [.52, .43, .48, 2.5], ky = 1.68;
  taruh(1, bulat(...K, 26), t.kulit, 0, ky, 0); taruh(1, bulat(.405, .3, .24, 2.7, 22), 0x0d0c14, 0, ky - .03, .3);
  { const P = []; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832, c = Math.cos(a), s = Math.sin(a), k = Math.pow(Math.pow(Math.abs(c / .415), 2.7) + Math.pow(Math.abs(s / .31), 2.7), -1 / 2.7), x = c * k, y = s * k - .03; P.push([x, ky + y, zKepala(x, y, ...K) + .022]); } pipa(1, P, .042, t.kulit, 40, 6, true); }
  for (const q of [-1, 1]) { taruh(1, bulat(.075, .2, .2, 2.4, 16), t.tua, q * .53, ky - .05, -.02); taruh(1, cincin(.1, .026, 7, 18), t.cincin, q * .6, ky - .05, -.02, [0, 1.57, 0]).scale.y = 1.15; taruh(1, bulat(.02, .06, .055, 2.2, 10), GEL, q * .6, ky - .05, -.02); }
  // lempeng ubun-ubun, kabel, antena
  taruh(1, bulat(.2, .04, .17, 3, 14), 0x241a2c, .1, ky + .405, -.02); kusut(1, .12, ky + .43, -.03, .13, 7);
  { const g = new T.Group(); raja ? (g.position.set(-.2, ky + .43, .3), g.rotation.set(.85, -.2, .3)) : (g.position.set(-.1, ky + .455, .2), g.rotation.set(.5, -.12, .1)); B[1].add(g); const k = (geo, c, x, y, z) => { const m = new T.Mesh(geo, W(c)); m.position.set(x, y, z); g.add(m); return m; }; const l = k(papan(.5, .34, .03, .05, .008, true), t.kulit, 0, 0, 0), p = l.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - p.getX(i) ** 2 * .55); const S = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .034 : .078, a = i / 10 * 6.2832 + 1.571; S[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } k(new T.ExtrudeGeometry(S, { depth: .012, bevelEnabled: false }), t.bintang, 0, .018, 0).rotation.x = -1.571; for (const a of [-1, 1]) for (const b of [-1, 1]) k(bola(.017, 6, 5), t.tua, a * .195, -.004, b * .12); }
  { const x = .31, y = ky + .36, H = []; for (let i = 0; i <= 26; i++) { const a = i * .85, h = i / 26; H.push([x + .05 + h * .11 + Math.cos(a) * .032, y + .06 + h * .22, Math.sin(a) * .032 - .04]); } taruh(1, tabung(.045, .065, .1, 10), 0xa9a7b8, x + .02, y + .02, -.04, [0, 0, -.45]); pipa(1, H, .011, 0x9b98ab, 52, 4); taruh(1, bola(.07, 14, 11), t.bola, x + .18, y + .34, -.04); pipa(1, [[x + .03, y + .05, -.1], [x + .2, y + .05, -.16], [x + .22, y - .18, -.18], [x + .13, y - .3, -.16]], .014, t.sela); }

  // lengan dan tangan
  for (const q of [-1, 1]) { const b = q < 0 ? 2 : 3, S = [q * .47, 1.08, 0], E = [q * .66, .86, .01], P = [q * .73, .66, .07];
    taruh(b, bola(.15, 12, 9), GEL, ...S); kusut(b, S[0], S[1], .06, .12, 3); ruas(b, S, E, .135, .15, t.kulit); taruh(b, bola(.15, 14, 11), t.kulit, ...E); ruas(b, E, P, .15, .165, t.kulit); taruh(b, bola(.163, 14, 11), t.sela, P[0], P[1] - .01, P[2]).scale.set(1.04, .9, 1.04);
    ruas(b, P, [q * .765, .56, .11], .08, .085, GEL); taruh(b, bulat(.085, .085, .075, 3, 12), TGN, q * .775, .5, .125); for (let i = 0; i < 3; i++) { const z = .075 + i * .05; ruas(b, [q * .79, .46, z], [q * .79, .385, z + .012], .026, .025, TGN); taruh(b, bola(.027, 7, 6), TGN, q * .785, .38, z + .014); } ruas(b, [q * .71, .5, .19], [q * .69, .425, .215], .027, .024, TGN);
    if (raja) { const g = new T.Group(); g.position.set(q * .55, 1.15, 0); g.rotation.z = q * -.42; B[b].add(g); const k = (geo, c, x, y, z) => { const m = new T.Mesh(geo, W(c)); m.position.set(x, y, z); g.add(m); return m; }; k(bola(.29, 18, 9, 0, 6.2832, 0, 1.6), t.kulit, 0, -.06, 0).scale.set(1.08, .85, 1.08); k(cincin(.31, .035, 7, 22), 0x4c2f9c, 0, -.065, 0).rotation.x = 1.571; k(bola(.04, 9, 7), EMAS, q * -.1, .02, .285); const h = new T.Shape(); h.moveTo(0, -.07); h.bezierCurveTo(-.12, .02, -.06, .1, 0, .045); h.bezierCurveTo(.06, .1, .12, .02, 0, -.07); const hm = k(new T.ExtrudeGeometry(h, { depth: .03, bevelEnabled: false }), EMAS, q * .07, .06, .245); hm.rotation.x = -.45; hm.scale.setScalar(.95); } }
  // kaki dan sepatu
  for (const q of [-1, 1]) { const b = q < 0 ? 4 : 5, x = q * .27; taruh(b, bola(.17, 12, 9), GEL, x, .44, 0); taruh(b, bulat(.225, .19, .225, 2.6, 16), t.kulit, x + q * .02, .32, 0); taruh(b, bulat(.215, .05, .22, 2.6, 14), t.sela, x + q * .02, .175, .01); taruh(b, bulat(.225, .13, .3, 2.4, 16), t.tua, x + q * .03, .115, .08); taruh(b, papan(.44, .58, .05, .19, 0, true), new T.Color(t.tua).multiplyScalar(.6).getHex(), x + q * .03, .03, .08); }

  if (raja) {
    // mahkota emas
    const g = new T.Group(); g.position.set(.06, ky + .4, -.06); g.rotation.set(-.1, 0, -.12); B[1].add(g); const k = (geo, c, x, y, z, r) => { const m = new T.Mesh(geo, W(c)); m.position.set(x, y, z); r && m.rotation.set(...r); g.add(m); return m; };
    k(tabung(.36, .345, .12, 24, 1, true), EMAS, 0, .06, 0); { const d = tabung(.33, .325, .12, 24, 1, true); d.scale(-1, 1, 1); const n = d.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -Math.abs(n.getX(i)) * Math.sign(d.attributes.position.getX(i)), 0, -n.getZ(i)); k(d, 0xa87418, 0, .06, 0); }
    for (const y of [0, .12]) k(cincin(.352, .022, 6, 26), 0xf4c84e, 0, y, 0, [1.571, 0, 0]);
    for (let i = 0; i < 8; i++) { const a = i * .7854, h = i ? (i % 2 ? .17 : .25) : .34, r = .345; const c = k(new T.ConeGeometry(i ? .085 : .12, h, 4), i % 2 ? 0xf4c84e : EMAS, Math.sin(a) * r, .12 + h / 2, Math.cos(a) * r, [0, a, 0]); c.scale.z = .45; if (i % 2 === 0) k(new T.OctahedronGeometry(i ? .032 : .05), 0xd32640, Math.sin(a) * (r + .03), .15, Math.cos(a) * (r + .03)); else k(cincin(.045, .016, 5, 10), EMAS, Math.sin(a) * (r + .015), .12, Math.cos(a) * (r + .015), [0, a, 0]); }
    // jubah ungu berlipit, dalamnya merah, tepinya emas
    const jubah = (r0, c, balik, v0 = 0, v1 = 1) => { const N = 26, M = 8, P = [], I = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const v = v0 + (v1 - v0) * j / M, u = i / N, a = Math.PI + (u - .5) * (2.1 + v * .75), l = Math.cos(u * 6.2832 * 4.5) * .035 * v, r = r0 + .5 + v * .3 + l, uj = Math.abs(u - .5) * 2; P.push(Math.sin(a) * r, 1.27 - v * (1.02 + Math.cos(uj * 9) * .035 * v - uj * uj * .06), Math.cos(a) * r * .9 + .02); } for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; balik ? I.push(a, a + 1, b, b, a + 1, b + 1) : I.push(a, b, a + 1, b, b + 1, a + 1); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); taruh(6, q, c); };
    jubah(0, 0x54309f, false); jubah(-.012, 0xb23145, true); jubah(.008, EMAS, false, .94, 1.01);
    pipa(6, [[-.44, 1.2, .16], [-.4, 1.27, -.26], [0, 1.28, -.46], [.4, 1.27, -.26], [.44, 1.2, .16]], .055, 0x6239b4, 18, 7);
    { const h = new T.Group(); h.position.set(0, .6, -.69); h.rotation.set(.24, Math.PI, 0); B[6].add(h); const k = (geo, x, y, z, r) => { const m = new T.Mesh(geo, W(EMAS)); m.position.set(x, y, z); r && (m.rotation.z = r); h.add(m); return m; }; k(cincin(.15, .028, 6, 22), 0, 0, .03); k(tabung(.045, .045, .05, 10), 0, 0, .03).rotation.x = 1.571; for (let i = 0; i < 8; i++) { const a = i * .7854; k(new T.BoxGeometry(.022, .15, .022), Math.sin(a) * .08, Math.cos(a) * .08, .03, -a); k(new T.BoxGeometry(.055, .06, .04), Math.sin(a) * .195, Math.cos(a) * .195, .03, -a); } k(new T.ConeGeometry(.035, .1, 4), 0, .26, .03); }
  } else {
    // ransel
    taruh(0, bulat(.3, .37, .14, 4, 18), t.tua, 0, .84, -.4); taruh(0, bulat(.2, .14, .05, 5, 14), new T.Color(t.tua).multiplyScalar(.75).getHex(), 0, .7, -.52); taruh(0, bulat(.2, .035, .04, 4, 12), 0x241a2c, 0, .93, -.53); kusut(0, 0, .93, -.54, .08, 4);
    for (const q of [-1, 1]) pipa(0, [[q * .25, 1.13, -.32], [q * .29, 1.22, -.1], [q * .3, 1.12, .2]], .028, new T.Color(t.tua).multiplyScalar(.75).getHex(), 10, 5);
    pipa(0, [[-.1, .92, -.56], [-.2, .5, -.68], [-.46, .3, -.5], [-.44, .5, -.25]], .018, KABEL[0], 16); pipa(0, [[.1, .92, -.56], [.14, .55, -.66], [.3, .38, -.5], [.36, .55, -.28]], .016, KABEL[1], 16);
  }
  const A = { position: [], normal: [], color: [], si: [] };
  B.forEach((g, i) => { if (!g.children.length) return; const q = gabung(g).geometry; for (const n of ['position', 'normal', 'color']) A[n].push(...q.attributes[n].array); for (let j = 0; j < q.attributes.position.count; j++) A.si.push(i, 0, 0, 0); });
  const G = new T.BufferGeometry(); for (const n of ['position', 'normal', 'color']) G.setAttribute(n, new T.Float32BufferAttribute(A[n], 3));
  G.setAttribute('skinIndex', new T.Uint16BufferAttribute(A.si, 4)); G.setAttribute('skinWeight', new T.Float32BufferAttribute(A.si.map((_, i) => i % 4 ? 0 : 1), 4)); return G;
}

// ---------- wajah dan layar dada ----------
const kain = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.MeshBasicMaterial({ map: t, transparent: true }); };
const muka = {}, layar = {};
function wajah(tema, e) {
  return muka[tema + e] ||= kain(256, 192, (x) => {
    const ungu = tema === 'salah', C = ungu ? '#b684ff' : '#4fb0ff', T2 = ungu ? '#efe2ff' : '#dff1ff', alis = ungu ? '#ff4f8b' : '#4fb0ff'; x.lineCap = x.lineJoin = 'round'; x.shadowColor = C; x.shadowBlur = 12; x.strokeStyle = x.fillStyle = C;
    const garis = (P, w, c = C) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(P[0], P[1]); P.length === 4 ? x.lineTo(P[2], P[3]) : x.quadraticCurveTo(P[2], P[3], P[4], P[5]); x.stroke(); };
    for (const q of [-1, 1]) { const cx = 128 + q * 58; x.save(); x.translate(cx, 84); x.scale(q, 1);
      if (e === 'jahat' || e === 'garang') { x.beginPath(); x.moveTo(-34, -4); x.lineTo(34, -22); x.quadraticCurveTo(38, 26, 2, 28); x.quadraticCurveTo(-28, 24, -34, -4); x.fillStyle = ungu ? '#c9a4ff' : '#5bb6ff'; x.fill(); x.shadowBlur = 0; x.save(); x.clip(); x.fillStyle = ungu ? '#3b1470' : '#0b3f9a'; x.beginPath(); x.ellipse(-2, 4, 12, 17, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(4, -3, 5, 0, 7); x.fill(); x.restore(); x.shadowBlur = 12; garis([-38, -14 + (e === 'garang' ? 4 : 0), 34, -44], 8, alis); }
      else if (e === 'kaget') { x.lineWidth = 9; x.beginPath(); x.ellipse(0, 2, 19, 25, 0, 0, 7); x.stroke(); }
      else if (e === 'pusing') { x.lineWidth = 6; x.beginPath(); for (let a = 0; a < 15; a += .25) { const r = 2 + a * 1.9; x[a ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } x.stroke(); }
      else if (e === 'kedip') garis([-26, 2, 0, 10, 26, -2], 8);
      else garis([-25, 18, 0, -42, 25, 18], 11);
      x.restore(); }
    if (e === 'jahat') { garis([92, 146, 132, 160, 168, 138], 6, T2); x.fillStyle = T2; x.beginPath(); x.moveTo(150, 147); x.lineTo(163, 142); x.lineTo(160, 160); x.fill(); }
    else if (e === 'garang') { x.fillStyle = T2; x.beginPath(); x.moveTo(82, 132); x.quadraticCurveTo(128, 148, 176, 126); x.quadraticCurveTo(164, 178, 120, 174); x.quadraticCurveTo(92, 168, 82, 132); x.fill(); x.shadowBlur = 0; garis([90, 150, 130, 162, 170, 146], 3, ungu ? '#7a48c8' : '#2c6fc4'); for (const i of [108, 128, 148]) garis([i, 140, i + 1, 170], 2.5, ungu ? '#7a48c8' : '#2c6fc4'); }
    else if (e === 'kaget') { x.fillStyle = '#ff8f7a'; x.beginPath(); x.ellipse(128, 148, 11, 13, 0, 0, 7); x.fill(); }
    else if (e === 'pusing') { garis([104, 148, 116, 136, 128, 148], 6); garis([128, 148, 140, 160, 152, 146], 6); }
    else garis([102, 134, 128, 162, 154, 134], 8);
    x.shadowBlur = 0; x.fillStyle = 'rgba(255,240,225,.75)'; x.beginPath(); x.ellipse(206, 26, 13, 10, .5, 0, 7); x.fill();
  });
}
const tulis = (n) => (n < 0 ? '\u2212' : '') + Math.abs(n);
function dada(tema, v) {
  return layar[tema + v] ||= kain(224, 160, (x) => { const t = TEMA[tema], g = x.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, t.layar); g.addColorStop(1, t.layar2); x.fillStyle = g; x.beginPath(); x.roundRect(0, 0, 224, 160, 22); x.fill(); x.strokeStyle = 'rgba(255,255,255,.07)'; for (let i = 8; i < 160; i += 8) { x.beginPath(); x.moveTo(0, i); x.lineTo(224, i); x.stroke(); }
    const c = !v ? '#a6ffd0' : v < 0 ? '#9fdcff' : '#ffdf8a'; x.shadowColor = c; x.shadowBlur = 16; x.fillStyle = c; x.font = `800 ${Math.abs(v) > 9 ? 124 : 146}px 'Baloo 2',system-ui`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(tulis(v), 112, 92, 204); });
}
let RUPA, geoMuka, geoDada; const KULIT = new T.MeshLambertMaterial({ vertexColors: true }), GARIS = new T.MeshBasicMaterial({ color: 0x1c1530, side: T.BackSide });
GARIS.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * .01;'); };

export function buatRobot(bos) {
  if (!RUPA) {
    RUPA = {}; geoMuka = new T.PlaneGeometry(.68, .5, 14, 10); const p = geoMuka.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, zKepala(p.getX(i), p.getY(i), .405, .3, .24, 2.7) + .309); geoDada = new T.PlaneGeometry(.52, .36);
  }
  const asal = bos ? 'raja' : 'salah', ambil = (n, dkt = true) => { const g = RUPA[n + dkt] ||= rakit(n, dkt ? .58 : .36); g.boundingSphere ||= new T.Sphere(V(0, 1.3, 0), 2.2); return g; };
  const g = new T.Group(), tl = PUSAT.map((p) => { const b = new T.Bone(); b.position.copy(p); return b; }), rangka = new T.Skeleton(tl, PUSAT.map((p) => new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z)));
  const kulit = new T.SkinnedMesh(ambil(asal), KULIT), garis = new T.SkinnedMesh(kulit.geometry, GARIS); kulit.castShadow = true; for (const m of [kulit, garis]) { m.bind(rangka, new T.Matrix4()); m.boundingSphere = new T.Sphere(V(0, 1.3, 0), 2.2); g.add(m); } tl.forEach((b) => g.add(b));
  // kepala, lengan, dan jubah ikut condong bersama badan
  tl.slice(1).forEach((b, i) => { if (i === 3 || i === 4) return; tl[0].add(b); b.position.sub(PUSAT[0]); });
  const mk = new T.Mesh(geoMuka, wajah(asal, 'jahat')), dd = new T.Mesh(geoDada, dada(asal, 0)); mk.position.set(0, 1.65 - PUSAT[1].y, 0); dd.position.set(0, .1, .408); tl[1].add(mk); tl[0].add(dd);
  let tema = asal, t = Math.random() * 9, kini = '', P = { l: 0, a: 0, h: 0, w: 0 };
  const R = { mesh: g, rupa(v, jinak) { tema = jinak && !bos ? 'ramah' : asal; garis.geometry = ambil(tema); kulit.geometry = ambil(tema, garis.visible); dd.material = dada(tema, v); kini = ''; },
    // s: laju 0-1, marah, pusing, raung, tunjuk, jinak (detik), dekat
    gerak(dt, s) {
      t += dt; if (garis.visible !== s.dekat) { garis.visible = kulit.castShadow = s.dekat; kulit.geometry = ambil(tema, s.dekat); } const k = 1 - Math.exp(-dt * 10), ke = (n, v) => (P[n] += (v - P[n]) * k), l = ke('l', s.laju), a = ke('a', s.marah), h = ke('h', s.pusing ? 1 : 0), r = ke('r1', s.raung ? 1 : 0) || 0, tj = ke('tj', s.tunjuk ? 1 : 0) || 0, j = s.jinak, lompat = ke('lp', j && j < 1.9 ? 1 : 0) || 0, sapa = ke('w', j > 1.9 && s.sapa ? 1 : 0), c = Math.sin(t * 9) * l, n = Math.sin(t * 2.2);
      tl[4].rotation.x = -c * .75 - lompat * .5; tl[5].rotation.x = c * .75 + lompat * .35; tl[0].rotation.set(a * .14 * (1 - r) - r * .16, 0, Math.sin(t * 9) * .06 * l + (h * Math.sin(t * 14) * .12)); tl[0].position.y = PUSAT[0].y + n * .012;
      tl[1].rotation.set(-a * .1 + r * -.2, h * Math.sin(t * 8) * .35, n * .05 + h * .22 + sapa * .14);
      // lengan: ayun, terkam ke depan, angkat tinggi
      const naik = Math.max(r, lompat), L = (q) => q * (naik * 2.3 + Math.sin(t * 13) * .16 * naik); tl[2].rotation.set(c * .6 - a * 1.15 * (1 - naik) - n * .04, 0, -L(1) - h * .35); tl[3].rotation.set(-c * .6 - a * .95 * (1 - naik) * (1 - tj) - tj * 1.5 - h * 1.1, 0, L(1) + sapa * (2.25 + Math.sin(t * 9) * .3));
      tl[6].rotation.x = -.05 - l * .32 - r * .35 - Math.sin(t * 3) * .035;
      const e = j ? (j < .25 ? 'kaget' : (t % 3.4) < .13 ? 'kedip' : 'senang') : s.pusing ? 'pusing' : s.raung || s.marah > .5 ? 'garang' : (t % 4.1) < .12 ? 'kedip' : 'jahat'; if (e !== kini) { kini = e; mk.material = wajah(tema, e); }
    } };
  Object.assign(P, { r1: 0, tj: 0, lp: 0 }); return R;
}
