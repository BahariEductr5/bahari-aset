// AYAM KAMPUNG berangka: badan mulus satu kulit, bulu berlapis, kaki bersisik; berjalan, mematuk, menoleh, dan lari mengepak.
import * as T from 'three';

export const TULANG = [['badan', -1, [0, .3, 0]], ['leher', 0, [0, .06, .12]], ['kepala', 1, [0, .155, .055]], ['sayapL', 0, [.066, .085, .06]], ['sayapR', 0, [-.066, .085, .06]], ['ekor', 0, [0, .085, -.16]], ['pahaL', 0, [.05, -.045, .0]], ['cekerL', 6, [.004, -.105, -.022]], ['telapakL', 7, [0, -.125, .02]], ['pahaR', 0, [-.05, -.045, .0]], ['cekerR', 9, [-.004, -.105, -.022]], ['telapakR', 10, [0, -.125, .02]]];
const IX = Object.fromEntries(TULANG.map(([n], i) => [n, i])), GL = []; TULANG.forEach(([, i, p], k) => (GL[k] = i < 0 ? p : p.map((v, j) => v + GL[i][j])));
const lin = (c) => { const w = new T.Color(c); return [w.r, w.g, w.b]; }, camp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), hal = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let sd = 5; const ac = (a, b) => { sd = (sd * 16807) % 2147483647; return a + (b - a) * sd / 2147483647; };

class Kulit {
  constructor() { this.p = []; this.n = []; this.c = []; this.b = []; this.w = []; this.i = []; }
  tambah(g, warna, bobot) { // warna dan bobot: nilai tetap atau fungsi (x, y, z)
    g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, o = this.p.length / 3, ix = g.index ? g.index.array : [...Array(p.count).keys()];
    for (let k = 0; k < p.count; k++) { const v = [p.getX(k), p.getY(k), p.getZ(k)], q = typeof bobot === 'function' ? bobot(...v) : [[bobot, 1]]; this.p.push(...v); this.n.push(n.getX(k), n.getY(k), n.getZ(k)); this.c.push(...(typeof warna === 'function' ? warna(...v, k) : warna)); for (let j = 0; j < 4; j++) { this.b.push(q[j] ? IX[q[j][0]] : 0); this.w.push(q[j] ? q[j][1] : 0); } }
    for (const k of ix) this.i.push(k + o);
  }
  jadi() { const g = new T.BufferGeometry(); for (const [k, a, m] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['skinWeight', this.w, 4]]) g.setAttribute(k, new T.Float32BufferAttribute(a, m)); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.b, 4)); g.setIndex(this.i); return g; }
}
// kulit mulus melewati cincin-cincin [y, z, setengah lebar, setengah tinggi]
function gelondong(R, n = 18, m = 34) {
  const K = R.map((r) => new T.Vector3(r[0], r[1], 0)), C = new T.CatmullRomCurve3(K), W = new T.CatmullRomCurve3(R.map((r) => new T.Vector3(r[2], r[3], 0))), p = [], ix = [];
  for (let j = 0; j <= m; j++) { const t = j / m, c = C.getPoint(t), a = C.getTangent(t).normalize(), w = W.getPoint(t); for (let i = 0; i < n; i++) { const q = i / n * Math.PI * 2, s = Math.cos(q) * w.y; p.push(Math.sin(q) * w.x, c.x + s * a.y, c.y - s * a.x); } }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; ix.push(a, a + n, b, b, a + n, b + n); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g;
}
// sehelai bulu melengkung: titik tengah P, arah lebar X, lebar l, agak cembung
function helai(P, X, l, runcing = .75) {
  const p = [], ix = [], n = P.length - 1, x = new T.Vector3(...X).normalize(); P.forEach((q, i) => { const t = i / n, w = l * Math.pow(Math.sin(Math.PI * (.12 + .88 * Math.pow(t, runcing))), .7), a = new T.Vector3(...P[Math.min(n, i + 1)]).sub(new T.Vector3(...P[Math.max(0, i - 1)])).normalize(), u = a.cross(x).normalize().multiplyScalar(w * .22); p.push(q[0] - x.x * w, q[1] - x.y * w, q[2] - x.z * w, q[0] + u.x, q[1] + u.y, q[2] + u.z, q[0] + x.x * w, q[1] + x.y * w, q[2] + x.z * w); });
  for (let i = 0; i < n; i++) for (const k of [0, 1]) { const a = i * 3 + k; ix.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g;
}
const pipa = (P, r, n = 7) => { const c = new T.CatmullRomCurve3(P.map((q) => new T.Vector3(...q))), g = new T.TubeGeometry(c, 8, 1, n), p = g.attributes.position; for (let j = 0; j <= 8; j++) { const o = c.getPointAt(j / 8), k = typeof r === 'function' ? r(j / 8) : r; for (let i = 0; i <= n; i++) { const q = j * (n + 1) + i; p.setXYZ(q, o.x + (p.getX(q) - o.x) * k, o.y + (p.getY(q) - o.y) * k, o.z + (p.getZ(q) - o.z) * k); } } return g; };
const telur = (r, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0) => { const g = new T.SphereGeometry(r, 12, 9); g.scale(sx, sy, sz); g.rotateX(rx); g.translate(x, y, z); return g; };

function bangun(jantan) {
  const K = new Kulit(), J = jantan, badan = lin(J ? 0xa8481c : 0xb0763f), dada = lin(J ? 0x33190f : 0xc79a63), perut = lin(J ? 0x24130e : 0xd2ad7c), leher = lin(J ? 0xf0932a : 0xc48a4a), leher2 = lin(J ? 0xc4571a : 0x8f5f31), hijau = [lin(0x0f3a34), lin(0x1b5446), lin(0x102a38)], cok = [lin(0x7a4d28), lin(0x94643a), lin(0x5f3c20)], kaki = lin(0xe2a02c), merah = lin(0xd4201f), corak = (c, x, y, z, a = .13) => { const f = 1 + a * (Math.sin(z * 150 + Math.sin(x * 90) * 1.6) * Math.sin(y * 130 + z * 40)); return c.map((v) => v * f); };
  // badan sampai kepala satu kulit; bobot leher bertahap supaya lenturnya halus
  const bobot = (x, y, z) => { const a = hal(.36, .45, y + Math.max(0, z - .02) * .35) * hal(.02, .1, z), b = hal(.47, .53, y) * a; return [['badan', 1 - a], ['leher', a - b], ['kepala', b]]; };
  K.tambah(gelondong([[.365, -.2, .004, .004], [.36, -.185, .03, .035], [.335, -.13, .07, .075], [.305, -.05, .1, .105], [.297, .04, .1, .11], [.325, .115, .08, .088], [.385, .15, .052, .055], [.445, .165, .036, .04], [.495, .176, .029, .032], [.53, .186, .032, .034], [.552, .194, .024, .026], [.565, .2, .003, .003]]), (x, y, z) => {
    let c = camp(badan, dada, hal(.33, .24, y) * hal(-.12, .05, z)); c = camp(c, perut, hal(.24, .2, y)); c = camp(c, camp(leher2, leher, hal(.37, .47, y)), hal(.35, .4, y + z * .22) * hal(.03, .09, z)); c = camp(c, merah, hal(.505, .52, y) * hal(.186, .2, z)); return corak(c, x, y, z); }, bobot);
  // bulu leher menjuntai
  for (let r = 0; r < 4; r++) for (let i = 0; i < 11; i++) { const a = (i + (r % 2) * .5) / 11 * Math.PI * 2, y = .49 - r * .035, R = .03 + r * .011, z0 = .176 - r * .008, P = []; for (let k = 0; k <= 3; k++) { const t = k / 3; P.push([Math.sin(a) * (R + t * .022), y - t * .075, z0 + Math.cos(a) * (R + t * .024) * 1.05 - t * .008]); } K.tambah(helai(P, [Math.cos(a), 0, -Math.sin(a)], .0125, .6), camp(leher, leher2, r / 4 + ac(-.1, .1)), bobot); }
  // sayap: badan sayap, bulu penutup, bulu terbang
  for (const q of [1, -1]) { const S = q > 0 ? 'sayapL' : 'sayapR', bidang = (z, y) => q * (.106 - Math.abs(z + .01) * .13 - Math.max(0, y - .35) * .5); K.tambah(telur(.09, q * .083, .335, -.012, .33, .64, 1.12, -.12), (x, y, z) => corak(lin(J ? 0x8c3515 : 0x9a6534), x, y, z), S);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const z = .055 - r * .042 - (i % 2) * .008, y = .375 - i * .0165, l = r > 1 ? .105 : .07, P = []; for (let k = 0; k <= 3; k++) { const t = k / 3; P.push([bidang(z - l * t, y) + q * (.012 + r * .003 + i * .0008), y - t * .014 - t * t * .006, z - l * t]); } K.tambah(helai(P, [0, 1, .1], r > 1 ? .0125 : .0145, .6), J ? (r === 0 ? lin(0x8a2f12) : r === 1 ? hijau[i % 3] : camp(lin(0xb5551c), lin(0x3a1a0e), i / 6)) : cok[(i + r) % 3], S); } }
  // ekor: jantan sabit panjang, betina kipas pendek
  for (let i = 0; i < (J ? 13 : 9); i++) { const s = J ? (i % 5 - 2) / 2 : (i - 4) / 4, t0 = Math.floor(i / 5), pj = J ? .3 - t0 * .045 - Math.abs(s) * .03 : .13, naik = J ? 1.15 - t0 * .28 : .75, P = []; for (let k = 0; k <= 6; k++) { const t = k / 6, a = naik - t * (J ? 2.3 : .35); const v = P.at(-1) || [s * .012, .365 - t0 * .012, -.165]; P.push(k ? [v[0] + s * (J ? .009 : .012), v[1] + Math.sin(a) * pj / 6, v[2] - Math.cos(a) * pj / 6] : v); } K.tambah(helai(P, [1, 0, 0], J ? .017 : .021, .8), J ? hijau[i % 3] : cok[i % 3], 'ekor'); if (J) K.tambah(helai(P, [.25, .7, .7], .013, .8), hijau[(i + 1) % 3], 'ekor'); }
  // paha berbulu, ceker bersisik, jari berkuku
  for (const q of [1, -1]) { const s = q > 0 ? 'L' : 'R', x = q * .054; K.tambah(pipa([[q * .048, .285, .005], [x, .22, .004], [x, .158, -.018]], (t) => .046 - t * .032, 10), (a, b, c) => corak(camp(perut, badan, .5), a, b, c), (a, b) => { const k = hal(.19, .15, b); return [['paha' + s, 1 - k], ['ceker' + s, k]]; });
    K.tambah(pipa([[x, .165, -.017], [x, .1, -.012], [x, .028, .0]], (t) => .0098 - t * .002), (a, b) => kaki.map((v) => v * (.82 + .25 * (Math.sin(b * 420) > 0 ? 1 : 0))), (a, b) => { const k = hal(.05, .025, b); return [['ceker' + s, 1 - k], ['telapak' + s, k]]; }); K.tambah(pipa([[x, .07, -.012], [x, .068, -.024], [x, .072, -.034]], (t) => .005 - t * .0042, 5), lin(0xc9b48a), 'ceker' + s);
    for (const [a, l] of [[-.5, .062], [0, .075], [.5, .062], [Math.PI, .035]]) { const u = Math.sin(a), v = Math.cos(a), P = (t, y) => [x + u * l * t, y, .002 + v * l * t]; K.tambah(pipa([P(0, .022), P(.45, .013), P(1, .007)], (t) => .0068 - t * .0026, 6), kaki, 'telapak' + s); K.tambah(pipa([P(1, .007), P(1.13, .007), P(1.25, .002)], (t) => .0038 - t * .0034, 5), lin(0x3a2f26), 'telapak' + s); } }
  // paruh, mata, jengger bergerigi, pial
  K.tambah(pipa([[0, .53, .212], [0, .53, .235], [0, .518, .254]], (t) => .0135 - t * .0125, 8), lin(0xe0a63a), 'kepala'); K.tambah(pipa([[0, .52, .21], [0, .515, .228], [0, .512, .24]], (t) => .0095 - t * .0085, 7), lin(0xb97f28), 'kepala');
  for (const q of [1, -1]) { K.tambah(telur(.0095, q * .0265, .5365, .2, .6, 1, 1), lin(0xe89020), 'kepala'); K.tambah(telur(.0062, q * .0298, .537, .2015, .6, 1, 1), lin(0x0c0806), 'kepala'); K.tambah(telur(.0018, q * .0335, .5395, .204), [1, 1, 1], 'kepala'); K.tambah(telur(J ? .014 : .008, q * .011, .494, .213, .5, 1.75, .8), merah, 'kepala'); K.tambah(telur(.009, q * .028, .518, .183, .4, 1.2, 1), lin(0xf0dcc4), 'kepala'); }
  { const h = J ? 1 : .45, P = [[.222, .545]]; for (let i = 0; i < 5; i++) { const z = .218 - i * .017; P.push([z, .553 + h * (.03 - Math.abs(i - 1.6) * .005)], [z - .009, .552 + h * .009]); } P.push([.136, .545], [.16, .535]); const s = new T.Shape(P.map(([z, y]) => new T.Vector2(z, y))), g = new T.ExtrudeGeometry(s, { depth: .004, bevelEnabled: true, bevelSize: .0022, bevelThickness: .003, bevelSegments: 2 }); g.translate(0, 0, -.002); g.rotateY(-Math.PI / 2); K.tambah(g, merah, 'kepala'); }
  return K.jadi();
}
// GERAK: t = detik, laju 0..1, patuk 0..1, lari 0..1
export function polaAyam(B, t, { laju = 0, patuk = 0, lari = 0, tengok = 0 } = {}) {
  const w = t * (6.5 + lari * 11), s = Math.sin(w), c = Math.cos(w), l = laju, set = (n, x, y = 0, z = 0) => B[n].rotation.set(x, y, z), ang = (f) => ((f % 1) + 1) % 1, mel = Math.sin(t * 2.1) * .02;
  const f = ang(w / Math.PI), maju = f < .28 ? f / .28 : 1 - (f - .28) / .72, dorong = (maju - .5) * l;   // kepala menyentak ke depan lalu diam saat badan menyusul
  B.badan.position.set(0, .3 + Math.abs(c) * .012 * l - patuk * .022, 0); set('badan', patuk * .62 + lari * .22 - dorong * .04, s * .05 * l, s * .07 * l * (1 - patuk));
  set('leher', patuk * 1.25 + dorong * .42 + lari * .55 + mel, tengok * .35 - s * .04 * l, -s * .05 * l); set('kepala', patuk * .55 - dorong * .42 - lari * .75 - mel, tengok * .8, tengok * .12); set('ekor', Math.sin(t * 3.1) * .05 + patuk * .25 - lari * .3, s * .1 * l, 0);
  const kepak = lari ? Math.sin(t * 34) : 0; for (const [n, q] of [['sayapL', 1], ['sayapR', -1]]) set(n, 0, -q * lari * .5, q * (lari * (.7 + kepak * .55) + Math.max(0, Math.sin(t * .7 - 1) - .96) * 6));
  for (const [q, a] of [['L', w], ['R', w + Math.PI]]) { const y = Math.sin(a), u = Math.max(0, Math.cos(a)); const p = -y * (.5 + lari * .3) * l - patuk * .62 * 1, k = u * (.95 + lari * .4) * l; set('paha' + q, p - k * .45); set('ceker' + q, k); set('telapak' + q, -(p - k * .45) - k + (u * .7 * l) - (B.badan.rotation.x)); }
}
const rupa = {}; const BAHAN = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
export function buatAyam(jantan = true, skala = 1.85) {
  const g = (rupa[jantan] ||= bangun(jantan)), tl = TULANG.map(([n, , p]) => { const b = new T.Bone(); b.name = n; b.position.set(...p); return b; }); TULANG.forEach(([, i], k) => i >= 0 && tl[i].add(tl[k]));
  const m = new T.SkinnedMesh(g, BAHAN); m.add(tl[0]); m.updateMatrixWorld(true); m.bind(new T.Skeleton(tl)); m.castShadow = true; m.boundingSphere = new T.Sphere(new T.Vector3(0, .3, 0), .5); m.scale.setScalar(skala * (jantan ? 1 : .9)); m.tulang = Object.fromEntries(tl.map((b) => [b.name, b])); return m;
}
