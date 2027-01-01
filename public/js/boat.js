// BABAK SPEED BOAT: Humus menyusuri Sungai Pengabuan menuju Dermaga Teluk Nilau.
// Bentuk kapal mengikuti foto acuan, tanpa merek dan tulisan.
import { tingkat } from './catatan.js';
import { aturCahaya, ikutSurya, pasangBayangan, lampuSorot, warnaHari } from './cahaya.js';
import { aturTeduh } from './teduh.js';
import { buatDebu } from './debu.js';
import * as T from 'three';
import { aset, buatAir } from './aset.js';
import { buihLambung, ombakTetap, jejakKapal } from './air.js';
import { buatMotor } from './motor.js';
import { fx, salahSatu } from './suara.js';
import { label } from './petunjuk.js';
import { qJumlah, benar, salah } from './garis.js';
import { nyalakan, nyala, sorot, bohlam, HANGAT, JENDELA, MERAH, HIJAU as HIJAUL } from './nyala.js';
import { kel, bentuk, kotak, batang, pahat, panggung, gabung, acak, buatOrang, kelapa, berdinding, berlapis } from './dunia.js';
import { pohon, nipah, semak, pinang, batuAlam, tanah, TANAH, RUMPUT, warnaHijau, warnaLumpur } from './tanaman.js';

// ---------- angka yang gampang diubah ----------
const BUTUH = 6, JARAK = 90, LAJU = 11, LEBAR = 15, JALUR = [-9.6, 0, 9.6];
const KAYU = 0x8a4a2c, KAYU2 = 0x6d3520, KAYU3 = 0xa9633a, KREM = 0xe6d3a3, HIJAU = 0x2f8a4e, PIRUS = 0x159a94, BIRU = 0x3f93d6, HITAM = 0x222327;

// lambung kayu berlapis papan, haluan (+z) runcing dan naik
function lambung(g, P, L, lapis, naik = .75, dalam) {
  const N = 22, lebar = (t) => L / 2 * (t < .55 ? .93 + .07 * Math.sin(t / .55 * 1.57) : Math.max(.015, Math.pow(1 - Math.pow((t - .55) / .45, 2.1), .8))), titik = (t, k, q) => { const s = Math.max(0, (t - .5) / .5), a = -.45 + .55 * s * s, b = 1.05 + naik * s * s; return [q * lebar(t) * (.5 + .5 * Math.pow(k, .55)), a + (b - a) * k, (t - .5) * P + s * s * k * .7]; };
  lapis.forEach(([k0, k1, c]) => { const p = [], pd = []; for (const q of [-1, 1]) for (let i = 0; i < N; i++) { const a = titik(i / N, k0, q), b = titik((i + 1) / N, k0, q), d = titik(i / N, k1, q), e = titik((i + 1) / N, k1, q); p.push(...(q < 0 ? [a, b, e, a, e, d] : [a, e, b, a, d, e]).flat()); const w = (v) => [v[0] * .93, v[1], v[2]]; if (k1 > (dalam ? .45 : .7)) pd.push(...(q < 0 ? [w(a), w(e), w(b), w(a), w(d), w(e)] : [w(a), w(b), w(e), w(a), w(e), w(d)]).flat()); } const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(p, 3)); o.computeVertexNormals(); bentuk(o, c, 0, 0, 0, g); if (pd.length) { const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(pd, 3)); e.computeVertexNormals(); bentuk(e, dalam || c, 0, 0, 0, g); } });
  const datar = (t0, t1, k, c) => { const p = [], n = 12; for (let i = 0; i < n; i++) { const f = (j) => t0 + (t1 - t0) * j / n, a = titik(f(i), k, -1), b = titik(f(i), k, 1), d = titik(f(i + 1), k, -1), e = titik(f(i + 1), k, 1); p.push(...[a, e, b, a, d, e].flat()); } const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(p, 3)); o.computeVertexNormals(); bentuk(o, c, 0, 0, 0, g); };
  kotak(g, L * .84, 1.4, .1, lapis.at(-1)[2], 0, .38, -P / 2); const garis = (k, r, c) => { for (const q of [-1, 1]) for (let i = 0; i < N; i++) batang(g, titik(i / N, k, q), titik((i + 1) / N, k, q), r, c); }; return { titik, datar, garis, lebar };
}
const jendelaOval = (g, x, y, z, w = .5, h = .36) => { for (const [k, c, d] of [[1.28, 0xf2f4f3, 0], [1, 0x7fb4d6, .015]]) { const m = bentuk(new T.CylinderGeometry(.5, .5, .03, 16).rotateZ(Math.PI / 2), c, x + Math.sign(x) * d, y, z, g); m.scale.set(1, h * k, w * k * 1.25); if (d) nyala(m, JENDELA, .9); } };
const kacaDepan = (g, x, y, z, w, h, miring) => { const q = kel(); kotak(q, w + .12, h + .12, .05, 0xf2f4f3, 0, 0, 0); nyala(kotak(q, w, h, .07, 0x9cc3cf, 0, 0, 0), JENDELA, .4); q.position.set(x, y, z); q.rotation.x = miring; g.add(q); };
const ban = (g, x, y, z, r = .3) => bentuk(new T.TorusGeometry(r, .1, 8, 18).rotateY(Math.PI / 2), HITAM, x, y, z, g, true);

// Foto 1: speed boat kayu dengan bangku merah dan rangka pipa biru
export function kapalHumus() {
  const g = kel(), P = 12.5, L = 3.5, { datar, garis, titik } = lambung(g, P, L, [[0, .3, KAYU2], [.3, .55, KAYU], [.55, .62, KREM], [.62, .82, KAYU3], [.82, 1, KAYU]]); garis(1, .06, KREM); garis(.6, .05, HIJAU);
  datar(.02, .72, .5, 0x7a4a30); datar(.71, .995, .97, KAYU3); for (let i = 0; i < 5; i++) kotak(g, 2.6 - i * .36, .02, .03, KAYU2, 0, 1.44 + i * .09, 3 + i * .55);
  for (let i = 0; i < 4; i++) { const z = -2.1 + i * 1.02; kotak(g, 2.9, .34, .5, 0xc22a2c, 0, .72, z); kotak(g, 2.9, .5, .14, 0xd93a38, 0, 1.02, z - .28); }
  for (let i = 0; i < 6; i++) { const z = -2.7 + i * .98, t = z / P + .5, w = 1.62; const n = 9; for (let j = 0; j < n; j++) { const a = Math.PI * j / n, b = Math.PI * (j + 1) / n; if (i > 3 && j > 1 && j < n - 2) continue; batang(g, [Math.cos(a) * w, 1.1 + Math.sin(a) * .95, z], [Math.cos(b) * w, 1.1 + Math.sin(b) * .95, z], .045, BIRU, 7); } }
  for (const q of [-1, 1]) for (let i = 0; i < 5; i++) jendelaOval(g, q * 1.735, .86, -2.2 + i * 1.02, .42, .34);
  kotak(g, 3.1, .1, .1, KAYU2, 0, 1.2, 2.55); kacaDepan(g, -.95, 1.62, 2.55, 1.05, .62, -.25); kacaDepan(g, .95, 1.62, 2.55, 1.05, .62, -.25); kacaDepan(g, 0, 1.56, 2.56, .4, .46, -.25); kotak(g, 3.2, .09, .1, KAYU, 0, 2.02, 2.46); kotak(g, 3.2, .4, .08, KAYU, 0, 1.18, 2.62);
  kotak(g, 3.05, 1.15, 2.9, KAYU, 0, 1.55, -4.55); kotak(g, 3.25, .1, 3.1, 0x8b7a68, 0, 2.16, -4.55); for (let i = -3; i <= 3; i++) kotak(g, .05, .03, 3, 0x5f5145, i * .45, 2.22, -4.55); for (const q of [-1, 1]) { kotak(g, .12, .2, 3.15, HIJAU, q * 1.62, 2.24, -4.55); kotak(g, 3.3, .2, .12, HIJAU, 0, 2.24, -4.55 + q * 1.55); jendelaOval(g, q * 1.54, 1.62, -3.9, .5, .4); jendelaOval(g, q * 1.54, 1.62, -5.1, .5, .4); }
  { const m = kel(); for (let i = 0; i < 9; i++) { const b = bentuk(pahat(new T.IcosahedronGeometry(.42, 1), .08), i % 2 ? PIRUS : 0x1fb0a6, -.75 - .05 * Math.sin(i), 2.12, -2.8 + i * .42, m); b.scale.set(1.15, .4, .9); } g.add(m); }
  bentuk(new T.TorusGeometry(.32, .06, 6, 18).rotateX(Math.PI / 2), 0xd8c08a, .1, 1.72, 4.1, g); bentuk(new T.TorusGeometry(.2, .06, 6, 16).rotateX(Math.PI / 2), 0xc9ae74, .1, 1.79, 4.1, g); ban(g, -1.86, .7, -3); bentuk(new T.CapsuleGeometry(.15, .42, 4, 10), 0xf0ece0, -1.9, .65, .4, g, true); ban(g, 1.86, .7, -3);
  kotak(g, .5, .8, .5, HITAM, 0, .8, -6.6); kotak(g, .16, .9, .2, 0x44484c, 0, .1, -6.6); const m = gabung(g); m.userData.haluan = titik(.99, 1, 1); return m;
}
// Foto 2: kapal kayu pengangkut barang
// karung goni: bantal gemuk yang agak kempis di tepinya
const karung = (g, x, y, z, c, w = 1.15, t = .5, d = .75, a = 0) => { const q = new T.BoxGeometry(1, 1, 1, 8, 5, 6), p = q.attributes.position, s = acak(0, 9); for (let i = 0; i < p.count; i++) { const v = [p.getX(i) * 2, p.getY(i) * 2, p.getZ(i) * 2], n = 1 / Math.pow(Math.abs(v[0]) ** 5 + Math.abs(v[1]) ** 2.6 + Math.abs(v[2]) ** 4.2, .235), k = 1 + .05 * Math.sin(v[0] * 5 + s) * Math.cos(v[2] * 4 + s); p.setXYZ(i, v[0] * n * w / 2 * k, v[1] * n * t / 2 * (1 - .32 * Math.abs(v[0] * n) ** 3) * k, v[2] * n * d / 2 * k); } const m = bentuk(q, c, x, y, z, g, true); q.computeVertexNormals(); m.rotation.y = a; return m; };
const jeriken = (g, x, y, z, c, a = 0) => { const q = kel(); { const m = bentuk(new T.CapsuleGeometry(.16, .3, 4, 10), c, 0, .3, 0, q, true); m.scale.set(1.15, 1, .75); } bentuk(new T.CylinderGeometry(.05, .05, .08, 8), 0xf3f4f2, .1, .62, 0, q); bentuk(new T.TorusGeometry(.07, .02, 5, 10, Math.PI), c, -.06, .56, 0, q, true); q.position.set(x, y, z); q.rotation.y = a; g.add(q); };
export function kapalBarang() {
  const g = kel(), { garis, datar, titik } = lambung(g, 11, 3.9, [[0, .55, 0x1f5a3a], [.55, .66, 0xd9b23c], [.66, .84, KAYU], [.84, 1, KAYU2]], 1.15); garis(1, .08, 0xb98a5a); garis(.78, .05, 0xb98a5a); garis(.66, .04, 0xe3bd49); garis(.55, .05, 0xe3bd49); datar(.02, .99, .95, KAYU3);
  for (const q of [-1, 1]) for (let i = 1; i < 12; i++) { const a = titik(i / 13, .56, q), c = titik(i / 13, .99, q); batang(g, a, c, .035, KAYU2, 5); }   // gading-gading lambung
  // rumah kapal: dinding papan, tiang sudut, atap papan melengkung berlapis terpal
  kotak(g, 3.2, 1.35, 6.9, KAYU, 0, 1.7, -1.6); for (const q of [-1, 1]) for (const z of [-5.02, -3.3, -1.6, .1, 1.82]) kotak(g, .1, 1.42, .1, KAYU2, q * 1.61, 1.72, z); for (const q of [-1, 1]) { kotak(g, .07, .09, 6.95, 0xe3d2a8, q * 1.63, 1.42, -1.6); kotak(g, .07, .09, 6.95, 0xe3d2a8, q * 1.63, 2.32, -1.6); }
  { const n = 8; for (let i = 0; i < n; i++) { const a = -.36 + .72 * i / n, c = -.36 + .72 * (i + 1) / n, m = kotak(g, .5, .07, 7.4, KAYU2, Math.sin((a + c) / 2) * 4.9, 2.42 - 4.9 + Math.cos((a + c) / 2) * 4.9 + .05, -1.6); m.rotation.z = -(a + c) / 2; } }
  kacaDepan(g, -.95, 1.86, 1.93, 1.15, .66, -.12); kacaDepan(g, 1, 1.86, 1.93, 1.15, .66, -.12); kacaDepan(g, .02, 1.9, 1.93, .3, .5, -.12);
  for (const q of [-1, 1]) { for (let i = 0; i < 4; i++) jendelaOval(g, q * 1.615, 1.87, .95 - i * 1.7, .5, .5); ban(g, q * 2.02, 1.0, -2.6, .34); ban(g, q * 1.98, 1.0, .9, .34); batang(g, [q * 2.02, 1.35, -2.6], [q * 1.9, 1.9, -2.6], .02, 0xd8c79a, 4); batang(g, [q * 1.98, 1.35, .9], [q * 1.86, 1.9, .9], .02, 0xd8c79a, 4); }
  // pagar haluan, tiang, lampu, tali tambat
  for (const q of [-1, 1]) { const P = [.72, .8, .88, .95].map((t) => titik(t, 1, q)); P.forEach(([x, y, z]) => batang(g, [x, y, z], [x * .97, y + .5, z], .03, 0x3fae8c, 6)); for (let i = 0; i < 3; i++) batang(g, [P[i][0] * .97, P[i][1] + .5, P[i][2]], [P[i + 1][0] * .97, P[i + 1][1] + .5, P[i + 1][2]], .03, 0x3fae8c, 6); } batang(g, [0, 2.4, 1.2], [0, 4.6, 1.1], .055, 0xf0efe8, 8); batang(g, [-.6, 4, 1.12], [.6, 4, 1.12], .03, 0xf0efe8, 6); batang(g, [0, 4.5, 1.1], [0, 2.5, -4.8], .012, 0x3a3e43, 3); nyala(bentuk(new T.SphereGeometry(.09, 10, 8), 0xe5484d, -.55, 4.1, 1.12, g, true), MERAH, 1.6, 1.8); nyala(bentuk(new T.SphereGeometry(.09, 10, 8), 0x4fb85c, .55, 4.1, 1.12, g, true), HIJAUL, 1.3, 1.8); bohlam(g, bentuk, 0, 2.75, 2.15, { r: .1, pendar: 2.4 });
  for (let i = 0; i < 3; i++) bentuk(new T.TorusGeometry(.3 - i * .03, .045, 6, 20).rotateX(Math.PI / 2), 0xcdb67e, .1, 1.95 + i * .08, 3.6, g, true); { const [x, y, z] = titik(.985, 1, 1); batang(g, [0, y - .1, z - .25], [0, y + .55, z - .1], .09, KAYU2, 8); }
  // muatan: karung, peti kayu, jeriken, pisang, terpal menutup bagian belakang
  const KR = [0xc9b692, 0xb9a582, 0xd3c3a2, 0xbfae8c]; [[-1, .7, 0], [.1, .8, .1], [1.05, .65, -.1], [-.95, -.15, .1], [.15, -.1, 0], [1.1, -.2, .15], [-.5, .3, .2, 1], [.6, .28, -.15, 1], [0, .25, .05, 2]].forEach(([x, z, a, t = 0], i) => karung(g, x, 2.72 - x * x * .1 + t * .38, z, KR[i % 4], 1.12, .5, .78, a));
  for (const [x, y, z, s] of [[-.85, 2.72, -1.25, .72], [.05, 2.78, -1.3, .72], [-.4, 3.45, -1.3, .66]]) { kotak(g, s, s, s, KAYU3, x, y + .1, z); for (const e of [-1, 1]) { kotak(g, s + .04, .08, s + .04, KAYU2, x, y + .1 + e * s * .42, z); for (const f of [-1, 1]) kotak(g, .07, s, .07, KAYU2, x + e * s * .5, y + .1, z + f * s * .5); } } [[1, -1, 0x2f6fb8], [1.3, -1.4, 0xf3f1e6], [.95, -1.5, 0xe0a42c]].forEach(([x, z, c], i) => jeriken(g, x, 2.55, z, c, i));
  { const q = new T.PlaneGeometry(3.7, 3.2, 14, 14).rotateX(-Math.PI / 2), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), u = Math.abs(x) / 1.85, v = Math.abs(z) / 1.6; p.setY(i, .85 * Math.sqrt(Math.max(0, 1 - u ** 4)) * (1 - .55 * Math.max(0, v - .7) * 3.3) + .06 * Math.sin(x * 5 + z * 2) * Math.cos(z * 4) - (u > .95 ? .25 : 0)); } q.computeVertexNormals(); bentuk(q, PIRUS, 0, 2.5, -3.5, g, true); for (const z of [-4.4, -3.5, -2.6]) { let a = null; for (let i = 0; i <= 10; i++) { const x = -1.85 + i * .37, u = Math.abs(x) / 1.85, c = [x, 2.53 + .85 * Math.sqrt(Math.max(0, 1 - u ** 4)), z]; if (a) batang(g, a, c, .018, 0xe9dfc2, 4); a = c; } } }
  for (let i = 0; i < 9; i++) { const m = bentuk(new T.CapsuleGeometry(.05, .24, 3, 7), 0xd9c02f, .9 + (i % 3) * .11, 3.12 + Math.floor(i / 3) * .1, -.1, g, true); m.rotation.set(.9, 0, .2 * (i % 3 - 1)); }
  return gabung(berlapis(g, { [KAYU]: 2, [KAYU2]: 2, [KAYU3]: 2, 0x1f5a3a: 2, 0xd9b23c: 2 }));
}
// Foto: kapal tunda biru menarik ponton batu bara
export function ponton() {
  const g = kel(), t = kel(), { garis, datar, titik } = lambung(t, 11, 4.6, [[0, .35, 0x174a6e], [.35, 1, 0x1f74b3]], .9); garis(1, .1, HITAM); datar(.02, .99, .9, 0x2f6b4a);
  for (const q of [-1, 1]) for (let i = 1; i < 15; i++) { const [x, y, z] = titik(i / 15.5, .82, q); bentuk(new T.TorusGeometry(.26, .1, 6, 12).rotateY(Math.PI / 2), HITAM, x, y, z, t, true); } for (const x of [-1.5, -.75, 0, .75, 1.5]) bentuk(new T.TorusGeometry(.26, .1, 6, 12), HITAM, x, .75, -5.6, t, true);
  const P = 0xf3f4f2, M = 0xc9302f; kotak(t, 2.9, 1.5, 4.2, P, 0, 1.75, .7); kotak(t, 2.2, 1.3, 2.3, P, 0, 3.1, 1.2); nyala(kotak(t, 2.26, .6, 2.36, 0x27343d, 0, 3.3, 1.2), JENDELA, .85, 2.4); for (const x of [-1.14, -.38, .38, 1.14]) kotak(t, .1, .64, 2.42, P, x, 3.3, 1.2); kotak(t, 2.6, .16, 2.8, M, 0, 3.84, 1.2);
  for (const q of [-1, 1]) { const c = kotak(t, .62, 2.7, .8, P, q * 1.25, 2.3, -1.6); c.rotation.x = .1; kotak(t, .66, .5, .84, M, q * 1.25, 3.75, -1.46); bentuk(new T.CylinderGeometry(.16, .16, .5, 10), HITAM, q * 1.25, 4.2, -1.45, t, true); bentuk(new T.TorusGeometry(.24, .07, 6, 14), 0xf0702a, q * .75, 2, -1.45, t); for (let i = 0; i < 3; i++) jendelaOval(t, q * 1.46, 1.95, 2 - i * 1, .36, .34); }
  batang(t, [0, 3.8, .6], [0, 6, .6], .07, P); batang(t, [-.8, 5.1, .6], [.8, 5.1, .6], .05, P); nyala(bentuk(new T.SphereGeometry(.17, 10, 8), P, -.7, 5.3, .6, t), MERAH, 1.5, 2.6); nyala(bentuk(new T.SphereGeometry(.17, 10, 8), P, .7, 5.3, .6, t), HIJAUL, 1.3, 2.6); nyala(bentuk(new T.SphereGeometry(.13, 10, 8), P, 0, 6, .6, t, true), 0xffffff, 1.8, 3); for (const x of [-.4, .1]) bentuk(new T.CylinderGeometry(.2, .2, .5, 10), 0xc22a2c, x, 1.25, -2.6, t, true); bentuk(new T.CylinderGeometry(.4, .4, .5, 12), 0x33383c, 0, 1.25, -3.7, t, true); t.position.z = 14.5; g.add(t);
  const B = 0x2c2f33; kotak(g, 8.6, 1.5, 24, B, 0, .55, -5); kotak(g, 8.7, .22, 24.1, 0x7a4a34, 0, .1, -5); for (const q of [-1, 1]) { kotak(g, .16, 1.2, 23.4, 0x3a3e43, q * 4.2, 1.85, -5); kotak(g, 8.4, 1.2, .16, 0x3a3e43, 0, 1.85, -5 + q * 11.7); for (let i = 0; i < 14; i++) kotak(g, .3, 1.3, .16, 0x4a4f55, q * 4.28, 1.8, -16.2 + i * 1.72); kotak(g, .4, .4, .4, 0xb98a2c, q * 3.6, 1.5, 6.6); for (const z of [6.7, -16.7]) nyala(bentuk(new T.SphereGeometry(.16, 9, 7), 0xf0c8c0, q * 4.2, 2.65, z, g, true), MERAH, 1.6, 2.8); }
  { const p = new T.PlaneGeometry(8.1, 23, 12, 26).rotateX(-Math.PI / 2), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const x = Math.abs(a.getX(i)) / 4.05, z = Math.abs(a.getZ(i)) / 11.5, tepi = Math.min(1 - x, (1 - z) * 2.2); a.setY(i, tepi <= .01 ? 0 : Math.min(2.9, tepi * 3.5) + acak(-.16, .16)); } p.computeVertexNormals(); bentuk(p.toNonIndexed(), 0x1d1e21, 0, 1.75, -5, g); }
  for (const q of [-1, 1]) batang(g, [q * .6, 1.5, 9.2], [q * 3.6, 1.6, 6.7], .07, 0xc9ae74);
  // rincian: garis las, ban penahan, tangga, bolder, pagar kapal tunda, radar, noda karat dari tekstur
  for (const q of [-1, 1]) { for (let i = 0; i < 9; i++) kotak(g, .05, 1.45, .05, 0x3c4147, q * 4.32, .55, -15.8 + i * 2.7); for (let i = 0; i < 5; i++) bentuk(new T.TorusGeometry(.42, .16, 8, 16).rotateY(Math.PI / 2), HITAM, q * 4.42, .7, -14.5 + i * 4.7, g, true); for (const z of [6.2, -16.4]) bentuk(new T.CylinderGeometry(.16, .2, .5, 12), 0xb98a2c, q * 3.2, 1.55, z, g, true); for (let i = 0; i < 6; i++) kotak(g, .5, .05, .05, 0xd9b23c, q * 2.5, .1 + i * .24, 7.05); }
  for (const q of [-1, 1]) { for (let i = 0; i < 5; i++) batang(t, [q * 1.4, 2.5, 2.6 - i * 1.0], [q * 1.4, 3.1, 2.6 - i * 1.0], .03, 0xf3f4f2, 5); batang(t, [q * 1.4, 3.1, 2.6], [q * 1.4, 3.1, -1.1], .03, 0xf3f4f2, 5); batang(t, [q * 1.4, 2.8, 2.6], [q * 1.4, 2.8, -1.1], .02, 0xf3f4f2, 5); } batang(t, [-1.4, 3.1, 2.6], [1.4, 3.1, 2.6], .03, 0xf3f4f2, 5); { const r = kotak(t, 1.5, .12, .14, 0xf3f4f2, 0, 4.25, 1.5); r.rotation.y = .5; batang(t, [0, 3.9, 1.5], [0, 4.2, 1.5], .08, 0xd9dcdc, 8); } kotak(t, .7, 1.1, .06, 0x6b4a33, 0, 1.55, 2.82); batang(t, [0, 5.9, .6], [0, 3.9, 2.4], .012, 0x3a3e43, 3);
  berlapis(g, { [B]: 6, 0x7a4a34: 6, 0x3a3e43: 6, 0x4a4f55: 6, 0x174a6e: 6, 0x1f74b3: 6, [M]: 6, 0x2f6b4a: 6 }); return gabung(g);
}
const denganOrang = (g, rupa, x, y, z, a) => { const o = new T.Group(), k = gabung(g), n = buatOrang(rupa); n.position.set(x, y, z); n.rotation.y = a; o.add(k, n); return o; };
// Foto: sampan merah dengan bangku kayu, nelayannya memancing
export function sampan() {
  const g = kel(), m = aset('sampan', 0xc4582f, 4.7); m.scale.set(6.2, 5.2, 4.7); g.add(m); for (const z of [-1.7, 1.2]) kotak(g, 1.55, .07, .42, 0xd9b98a, 0, .5, z);
  batang(g, [.55, 1.75, -.2], [3.2, 3.5, .5], .035, 0x8a6a3a); batang(g, [3.2, 3.5, .5], [3.5, -.2, .55], .012, 0xf3f5f4, 3); bentuk(new T.CylinderGeometry(.24, .2, .36, 12), 0x2f8fc9, -.1, .42, 1.9, g, true); batang(g, [0, .5, 1.3], [0, 1.5, 1.3], .025, 0x6b4a33); bohlam(g, bentuk, 0, 1.55, 1.3, { r: .1, pendar: 2.6, lantai: .1, luas: 3.4 }); return denganOrang(g, { baju: 0x3f8f5a, topi: 0xe2c27c, bawah: 0x4a5a49, duduk: 1 }, 0, .12, -.55, .5);
}
// Foto: perahu haluan tinggi bertenda toska, mesin tempel bertangkai panjang
export function perahuTenda() {
  const g = kel(), { garis, datar } = lambung(g, 9.5, 2.3, [[0, .2, 0x5f2a1a], [.2, .32, KREM], [.32, .88, 0xa8542a], [.88, 1, 0x3f9fa6]], 1); garis(1, .06, 0x3f9fa6); datar(.03, .95, .55, 0x8a5a38);
  { const m = kotak(g, .4, 2.7, .55, 0x8f3f22, 0, 2.9, 5.35); m.rotation.x = .42; } [0xf2c53d, 0x2f6fb8, 0xe8742a, 0xd9332f].forEach((c, i) => { bentuk(new T.TorusGeometry(.36, .07, 6, 14).rotateX(Math.PI / 2 + .4), c, 0, 2.15 + i * .13, 4.98 + i * .055, g, true); batang(g, [-.2 + i * .13, 2.2, 5.35], [-.24 + i * .15, .9, 5.5], .05, c); });
  for (const x of [-.95, .95]) { for (const z of [-2.4, -.4, 1.6]) batang(g, [x, .9, z], [x, 2.75, z], .05, 0x6b4a33); kotak(g, .05, .6, 4, PIRUS, x, 1.35, -.4); } { const a = bentuk(new T.CylinderGeometry(1.7, 1.7, 4.7, 10, 1, true, -.7, 1.4).rotateX(-Math.PI / 2), 0x2bb3b5, 0, 1.4, -.4, g), d = bentuk(a.geometry.clone().scale(.98, .98, 1), 0x1b7f84, 0, 1.4, -.4, g), i = d.geometry.index.array; for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]]; d.geometry.computeVertexNormals(); }
  kotak(g, .6, .55, .8, 0x3a3e43, 0, 1.45, -4.1); bentuk(new T.CylinderGeometry(.16, .16, .3, 10), 0x2f8fc9, 0, 1.9, -4.1, g); batang(g, [0, 1.4, -4.4], [0, -.2, -8], .06, 0x9aa3a9); batang(g, [0, 1.5, -3.8], [.3, 1.8, -2.7], .05, 0x9aa3a9); for (const z of [-2, .8]) bohlam(g, bentuk, 0, 2.72, z, { r: .09, pendar: 2.2 }); sorot(g, 0, .1, 4, 4.5); return denganOrang(g, { baju: 0xd97b3a, topi: 0xd9b36a, duduk: 1 }, .1, .5, -3, 0);
}
// Aset: perahu nelayan berkabin dengan mesin tempel
export function perahuNelayan() { const g = kel(), m = aset('nelayan', 0xf2efe6, 6.6); m.position.y = .15; g.add(m); batang(g, [0, 1.2, -1.2], [0, 3.9, -1.2], .035, 0xe8ebe6); bohlam(g, bentuk, 0, 3.95, -1.2, { r: .11, pendar: 2.8, lantai: .1, luas: 4.5 }); return denganOrang(g, { baju: 0x2f6fb8, topi: 0xd9b36a, bawah: 0x39424d, duduk: 1 }, 0, 1.05, -2.6, .3); }
// Foto: hamparan eceng gondok
function eceng(n = 46, R = 3.4) {
  const g = kel(), H = [0x4f9a3a, 0x66b04a, 0x3f8433, 0x7bbf55]; for (let i = 0; i < n; i++) { const a = i * 2.4, d = Math.sqrt(i / n) * R, x = Math.cos(a) * d * 1.15 + acak(-.2, .2), z = Math.sin(a) * d + acak(-.2, .2), s = acak(.36, .6); const m = bentuk(new T.IcosahedronGeometry(s, 0), H[i % 4], x, .1 + acak(0, .22), z, g); m.scale.y = .42; m.rotation.set(acak(-.5, .5), acak(0, 6), acak(-.5, .5)); if (i % 3 === 0) { const l = bentuk(new T.IcosahedronGeometry(.24, 0), H[(i + 1) % 4], x + .15, .5, z, g); l.scale.set(1, .35, .8); l.rotation.z = .5; } if (i % 9 === 4) { batang(g, [x, .1, z], [x, .75, z], .03, 0x4f9a3a, 4); bentuk(new T.ConeGeometry(.13, .36, 6), 0xa98be0, x, .9, z, g); } } return g;
}
function bakau(z0, kosong) { // satu petak tepian 60 satuan
  const g = kel(); for (const q of [-1, 1]) { kotak(g, 60, .5, 60, 0x5f5a43, q * (LEBAR + 35), -.05, 0); for (let i = 0; i < 34; i++) { if (kosong && q < 0) { if (i % 9 === 0) { pohon(g, -(LEBAR + 36 + i % 4), -26 + i * 1.6, 2.6); } continue; } const x = q * (LEBAR + 4.6 + (i % 3) * 4 + acak(0, 2.5)), z = -30 + i * 1.78, s = acak(1.6, 2.6) * (1 + (i % 3) * .28), y = s * 1.5; if (i % 3 === 0 && i % 2) nipah(g, x - q * 1.4, z, acak(1, 1.35)); else if (i % 7 === 5) pinang(g, x + q * 3, z, acak(8, 11)); else pohon(g, x, z, s * 1.12, i % 3 > 0); if (i % 3 === 0) semak(g, q * (LEBAR + 3.6), z + .8, acak(.8, 1.25)); if (i % 11 === 3) batuAlam(g, q * (LEBAR + 1.7), z, acak(1, 1.9), i); } }
  for (const q of [-1, 1]) tanah(g, 56, 60, q * (LEBAR + 33), .215, 0, RUMPUT, warnaHijau, 4);
  for (const [x, z] of [[LEBAR + 1.6, -20 + z0 * 3], [-LEBAR - 1.6, 14 - z0 * 4], [LEBAR + 2, 22]]) { const e = eceng(20, 2.3); e.position.set(x, 0, z); g.add(e); }
  if (z0 % 2) [[-1, -14, 0x7fb6a8, 0xb0603c], [1, 9, 0xd2b06a, 0x5d8fb0]].forEach(([q, z, c, a]) => { const r = panggung(c, a); r.position.set(q * (LEBAR + 2.2), .6, z); r.rotation.y = -q * Math.PI / 2; r.scale.setScalar(1.15); g.add(r); });
  const m = gabung(g); m.castShadow = false; m.children.forEach((c) => (c.castShadow = false)); return m;
}
function batangKayu() { const g = kel(); bentuk(pahat(new T.CylinderGeometry(.36, .42, 4.6, 9, 4), .05).rotateZ(Math.PI / 2), 0x6b4a33, 0, .1, 0, g); for (const x of [-2.3, 2.3]) bentuk(new T.CylinderGeometry(.33, .33, .04, 9).rotateZ(Math.PI / 2), 0xc79a68, x, .1, 0, g); return gabung(g); }
// Dermaga penyeberangan Teluk Nilau, dari dua foto acuan. +x ke darat, +z ke arah kapal datang.
const GARIS = [[-13.5, -.35], [-10.5, .3], [-4.6, 1.95], [-2.6, 2.25], [1.2, 3.1], [2, 3.15]], TINGGI = 3.15;
const lantaiD = (x) => { for (let i = 1; i < GARIS.length; i++) if (x < GARIS[i][0]) { const [a, p] = GARIS[i - 1], [c, q] = GARIS[i]; return p + (q - p) * (x - a) / (c - a); } return TINGGI; };
function pagarSilang(g, x0, z0, x1, z1, y) {
  const W = 0x23415a, n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.6)), t = (i) => [x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n]; batang(g, [x0, y + 1.2, z0], [x1, y + 1.2, z1], .06, W, 6); for (const h of [1, .2]) batang(g, [x0, y + h, z0], [x1, y + h, z1], .035, W, 4);
  for (let i = 0; i <= n; i++) { const [x, z] = t(i); kotak(g, .1, 1.25, .1, W, x, y + .62, z); if (i < n) { const [a, c] = t(i + 1); batang(g, [x, y + .2, z], [a, y + 1, c], .03, W, 4); batang(g, [x, y + 1, z], [a, y + .2, c], .03, W, 4); } }
}
const motor = (g, x, y, z) => { const m = buatMotor(); m.position.set(x, y, z); m.rotation.y = 2.07; g.add(m); };
export function dermagaNilau() {
  const g = kel(), BET = 0xa8a196, BET2 = 0x8b8479, TIANG = 0x9c8275, ATAP = 0x1f5f86, SENG2 = 0x8f9aa0;
  const kolom = (x, z, y, r = .4) => { bentuk(new T.CylinderGeometry(r, r, y + 1.6, 14), TIANG, x, (y - 1.6) / 2, z, g, true); bentuk(new T.CylinderGeometry(r + .02, r + .02, .7, 14), 0x5f5145, x, .1, z, g, true); };
  // landaian beton yang turun ke air (foto 1)
  for (let i = 1; i < GARIS.length; i++) { const [a, p] = GARIS[i - 1], [c, q] = GARIS[i], l = Math.hypot(c - a, q - p), s = Math.atan2(q - p, c - a); for (const [t, w, c2, y] of [[.22, 5, 0xb8b1a5, -.11], [.42, 4.6, BET2, -.4]]) { const m = kotak(g, l + .1, t, w, c2, (a + c) / 2, (p + q) / 2 + y, 0); m.rotation.z = s; } }
  for (const [x, w] of [[-4.6, 1], [-2.6, 1], [1, 1.2]]) { kotak(g, w, .7, 5.1, BET, x, lantaiD(x) - .75, 0); for (const z of [-1.7, 1.7]) kolom(x, z, lantaiD(x) - 1); }
  for (const [x, z] of [[-8.6, 2.3], [-3.6, -2.3], [2.4, 2.9], [5, -7], [5, 7]]) { const y = lantaiD(x); batang(g, [x, y - .3, z], [x, y + 4, z], .07, 0x23415a, 7); batang(g, [x, y + 4, z], [x, y + 4.2, z * .72], .045, 0x23415a, 5); bohlam(g, bentuk, x, y + 4.05, z * .72, { r: .15, pendar: 3, lantai: y + .12, luas: 3.6 }); }
  // pelataran ujung dan lorong panjang beratap (foto 2)
  const lantaiB = (x, z, w, d) => { kotak(g, w, .22, d, 0xb8b1a5, x, TINGGI - .11, z); kotak(g, w - .3, .5, d - .3, BET2, x, TINGGI - .45, z); }; lantaiB(5, 0, 6.2, 15); lantaiB(20, 0, 24, 4.6);
  for (const z of [-6.4, -2.2, 2.2, 6.4]) { kotak(g, 5.6, .5, .9, BET, 5, TINGGI - .9, z); for (const x of [2.8, 7.2]) kolom(x, z, TINGGI - 1.1); } for (let x = 11; x <= 31; x += 4) { kotak(g, .9, .5, 4.6, BET, x, TINGGI - .9, 0); for (const z of [-1.7, 1.7]) kolom(x, z, TINGGI - 1.1); }
  pagarSilang(g, 2, 7.4, 8, 7.4, TINGGI); pagarSilang(g, 2, -7.4, 8, -7.4, TINGGI); for (const q of [-1, 1]) { pagarSilang(g, 2, q * 2.7, 2, q * 7.4, TINGGI); pagarSilang(g, 8, q * 2.3, 8, q * 7.4, TINGGI); pagarSilang(g, 8, q * 2.2, 31, q * 2.2, TINGGI); }
  for (let x = 8.4; x <= 31; x += 3.2) { for (const z of [-2.2, 2.2]) batang(g, [x, TINGGI, z], [x, TINGGI + 3.3, z], .09, ATAP, 8); batang(g, [x, TINGGI + 3.3, -2.5], [x, TINGGI + 3.3, 2.5], .07, ATAP); batang(g, [x, TINGGI + 3.3, 0], [x, TINGGI + 4.5, 0], .06, ATAP); bohlam(g, bentuk, x, TINGGI + 3.12, 0, { r: .12, pendar: 2.6, lantai: TINGGI + .05, luas: 2.6 }); for (const q of [-1, 1]) batang(g, [x, TINGGI + 3.4, q * 1.4], [x, TINGGI + 4.4, 0], .05, ATAP); }
  for (const q of [-1, 1]) { const m = kotak(g, 24.5, .08, 3.5, SENG2, 19.8, TINGGI + 4, q * 1.52); m.rotation.x = q * .39; const n = kel(); for (let i = 0; i < 40; i++) kotak(n, .1, .05, 3.5, i % 2 ? 0xa9b3b8 : 0x7c878d, -12 + i * .615, .05, 0); n.position.copy(m.position); n.rotation.copy(m.rotation); g.add(n); kotak(g, 24.7, .34, .1, ATAP, 19.8, TINGGI + 3.36, q * 3.16); }
  for (const x of [7.6, 32]) for (const q of [-1, 1]) batang(g, [x, TINGGI + 3.36, q * 3.16], [x, TINGGI + 4.66, 0], .12, ATAP, 6);
  // jaring peneduh hitam, tiang bambu, dan bendera
  { const p = new T.PlaneGeometry(11, 5.6, 12, 5).rotateX(-Math.PI / 2), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i) / 5.5, v = a.getZ(i) / 2.8; a.setY(i, u * .55 - (1 - u * u) * .5 - (1 - v * v) * .12); } p.computeVertexNormals(); bentuk(p, 0x1b1d1f, 1.8, 6.45, 0, g); const d = p.clone(), k = d.index.array; for (let i = 0; i < k.length; i += 3) [k[i], k[i + 1]] = [k[i + 1], k[i]]; d.computeVertexNormals(); bentuk(d, 0x26292c, 1.8, 6.43, 0, g); }
  for (const [x, z] of [[-3.6, -2.7], [-3.6, 2.7], [7.2, -2.7], [7.2, 2.7]]) batang(g, [x, lantaiD(x), z], [x, x < 0 ? 5.95 : 7, z], .06, 0xc7b184);
  const umbul = (x, z, h) => { batang(g, [x, lantaiD(x) - 1, z], [x + .15, h, z], .07, 0xc9b48a, 6); kotak(g, .9, .28, .04, 0xd9302c, x + .6, h - .2, z); kotak(g, .9, .28, .04, 0xffffff, x + .6, h - .48, z); [0xd9302c, 0xffffff, 0x2f6fb8, 0xf2c53d, 0x222327].forEach((c, i) => kotak(g, .3, .42, .03, c, x + .3, h - 1.5 - i * .44, z)); }; umbul(-4.4, 2.8, 10.4); umbul(4.4, 7.6, 11.2); umbul(-4.4, -2.8, 10);
  for (const x of [-18.6]) { batang(g, [x, -1, 3.6], [x + .4, 5.6, 3.6], .22, 0x8a4a34, 10); batang(g, [x + .4, 5.5, 3.7], [x - 1.8, 5.5, 3.7], .16, 0x33383c, 6); }
  // lumpur surut dan tunggul kayu lama
  { const m = kotak(g, 14, .16, 44, 0x7b6750, 8.4, .02, 6); m.rotation.z = .012; } for (let i = 0; i < 46; i++) { const x = 2.4 + (i * 1.37) % 9, z = 4 + (i * 2.71) % 21, h = acak(.35, 1.25); bentuk(new T.CylinderGeometry(.09, .12, h, 6), i % 3 ? 0x2c241f : 0x4a3a2e, x, h / 2, z, g).rotation.set(acak(-.12, .12), 0, acak(-.12, .12)); }
  motor(g, 5.4, TINGGI, 4.4); motor(g, 4.6, TINGGI, -5);
  // hutan nipah dan bakau di belakang
  for (let i = 0; i < 30; i++) { const x = 7 + (i * 3.7) % 28, z = -7 - (i * 5.3) % 22, s = acak(2, 3.3), y = s * 1.4; batang(g, [x, 0, z], [x, y, z], .2, 0x6b5a48, 4); bentuk(pahat(new T.IcosahedronGeometry(s, 1), s * .14), [0x3f7d43, 0x2f6a3a, 0x4c8f49, 0x5a8f4a][i % 4], x, y + s * .5, z, g).scale.y = .95; }
  for (const [x, z, s] of [[13, -8, 1.7], [20, -6.5, 1.9], [27, -8, 1.8], [12, 9, 1.5], [18, 11, 1.8], [25, 9, 1.7], [31, 14, 1.9]]) { const k = kelapa(s); k.position.set(x, .2, z); g.add(k); }
  const o = new T.Group(); o.add(gabung(berdinding(g, 5, 3)));
  // orang yang menunggu di dermaga: warga dan siswa berseragam
  const SMP = { baju: 0xffffff, bawah: 0x1f3f7a, s: .78 }, KRD = [0xe58fb4, 0xf2c9a0, 0x3f8fc4, 0x8f6fc2, 0xf3f4f2]; o.orang = [[-8.6, 1.2, SMP], [-8, -1, { ...SMP, rok: 1, kerudung: 0xffffff }], [-6.4, .9, { baju: 0xd98a2c, rok: 1, bawah: 0x5a3f34, kerudung: KRD[0], klip: 'talk' }], [-5.2, -.8, { baju: 0x2f6fb8, bawah: 0x2c3440, klip: 'talk' }], [-3.2, 1.3, { sarung: 1 }], [-1.6, -1, { ...SMP, rok: 1, kerudung: 0xffffff }], [-.4, 1.4, { baju: 0x1f9a94, rok: 1, bawah: 0x233a55, kerudung: KRD[1] }], [1.4, .2, SMP], [3.6, 2.6, { baju: 0xc2302f, rok: 1, bawah: 0x2c2f33, kerudung: 0x2c2f33 }], [6, -1.5, { baju: 0xe9d8b8, bawah: 0x5a4a3a }], [7, 2, { baju: 0x3050c0, rok: 1, bawah: 0x24305f, kerudung: KRD[2], klip: 'talk' }]].map(([x, z, rupa], i) => { const m = buatOrang(rupa); m.position.set(x, lantaiD(x), z); m.rotation.y = .1 + (i % 3 - 1) * .35; m.dasar = lantaiD(x); m.castShadow = i % 2 === 0; o.add(m); return m; });
  return o;
}

// soal bilangan bulat, makin lama makin menantang
const tulis = (n) => (n < 0 ? '\u2212' + -n : '' + n), kurung = (n) => (n < 0 ? `(${tulis(n)})` : tulis(n)), I = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
// bilangan mengikuti tingkat siswa untuk jenis soal itu (1 dasar, 2 sedang, 3 menantang)
function buatSoal(ke) {
  const jenis = ['jumlah', 'kurang', 'kali'][ke % 3], tk = tingkat(jenis); let a, b, h, t, cara, lain, q;
  if (jenis === 'jumlah') {
    const [lo, hi] = [[2, 6], [4, 15], [11, 30]][tk - 1]; do { a = I(lo, hi); b = I(lo, hi); } while (a === b); const dua = tk > 1 && Math.random() < .3; a = -a; if (dua) b = -b; else if (Math.random() < .35) { a = -a; b = -b; }
    h = a + b; t = `${tulis(a)} + ${kurung(b)}`; lain = [-h, a - b, b - a]; cara = `mulai di ${tulis(a)}, ${b > 0 ? 'maju' : 'mundur'} ${Math.abs(b)} langkah`; q = qJumlah(a, b, { judul: t + ' = ?' });
  } else if (jenis === 'kurang') {
    if (tk === 1) { a = I(1, 8); do b = I(2, 9); while (b === a); } else if (tk === 2) { a = -I(3, 12); b = I(3, 12); } else { do { a = I(5, 20); b = -I(5, 20); } while (a === -b); if (Math.random() < .65) a = -a; }
    h = a - b; t = `${tulis(a)} ${'\u2212'} ${kurung(b)}`; lain = [-h, a + b, b - a, -a - b]; const n = Math.abs(b);
    cara = b > 0 ? `mulai di ${tulis(a)}, mundur ${b} langkah` : `mengurangi ${tulis(b)} sama dengan menambah ${n}`;
    q = qJumlah(a, -b, { jenis, judul: t + ' = ?', bantu: b > 0 ? `Mulai dari ${tulis(a)}, lalu mundur ${b} langkah` : `Mengurangi ${tulis(b)} sama dengan menambah ${n}`, ...(b < 0 ? { jelas: `Mengurangi ${tulis(b)} sama dengan menambah ${n}, jadi kita berhenti di ${tulis(h)}.` } : {}) });
  } else {
    const [lo, hi] = [[2, 5], [3, 9], [3, 9]][tk - 1], x = I(lo, hi), y = I(lo, hi), dua = tk === 3 && Math.random() < .7; a = -x; b = dua ? -y : y; h = a * b; t = `${tulis(a)} ${'\u00d7'} ${kurung(b)}`; lain = [-h, a + b, x + y];
    cara = dua ? 'negatif kali negatif, hasilnya positif' : 'tanda berbeda, hasil kalinya negatif';
    q = { jenis, judul: t + ' = ?', a: 0, loncat: [{ n: y, s: dua ? x : -x }], h, bantu: dua ? 'Negatif kali negatif, hasilnya positif' : `Mulai dari 0, lalu melompat ${y} kali ke kiri`, ikuti: dua ? `Negatif kali negatif berbalik ke kanan. Ada ${y} lompatan, masing-masing ${x} langkah.` : `Mulai dari 0, melompat ${y} kali ke kiri. Tiap lompatan ${x} langkah.`, jelas: dua ? `Negatif kali negatif hasilnya positif, jadi ${x} ${'\u00d7'} ${y} = ${h}.` : `Melompat ${x} langkah ke kiri sebanyak ${y} kali, kita berhenti di ${tulis(h)}.` };
  }
  q.tk = tk; const p = [h]; for (const v of [...lain, h + 1, h - 1, h + 2]) if (p.length < 3 && !p.includes(v)) p.push(v); for (let i = 2; i > 0; i--) { const k = I(0, i); [p[i], p[k]] = [p[k], p[i]]; }
  return { t, h, cara, p, q };
}

// alat = { $, bunyi, kabar, papan(v), pop, awan }
export function buatBoat(alat) {
  const { $, bunyi, kabar, papan, pop } = alat, adegan = new T.Scene(), kamera = new T.PerspectiveCamera(50, 1, .2, 420), langit = new T.HemisphereLight(0xffffff, 0xb9a888, 1.65), surya = new T.DirectionalLight(0xfff0cf, 2.3);
  adegan.background = new T.Color(0xd3dfe2); adegan.fog = new T.Fog(0xd3dfe2, 70, 210); adegan.add(langit, surya, surya.target); pasangBayangan(surya); const D = [12, 19, -11], debu = buatDebu(adegan); aturTeduh(D);
  const awan = alat.awan.clone(); adegan.add(awan);
  // air sungai berombak, memantulkan langit
  const air = new T.Mesh(new T.PlaneGeometry(420, 420).rotateX(-Math.PI / 2), buatAir(0x80694e, { sisi: LEBAR + 5, pohon: [-LEBAR - 6, LEBAR + 6, 8.5, 0], kilau: [.28, .36, .89] })); adegan.add(air);
  const kapal = new T.Group(), badan = kapalHumus(); kapal.add(badan); adegan.add(kapal); const senter = new T.SpotLight(0xfff1d6, 260, 60, .5, .7, 1.25); senter.position.set(0, 3.2, 4.5); senter.target.position.set(0, -.5, 26); senter.visible = false; kapal.add(senter, senter.target); const sorotKapal = lampuSorot(alat.R, adegan, kamera, senter, 260); const riakSenter = new T.Group(); { const g = kel(); sorot(g, 0, .14, 24, 6, 0xffe7b8, 1.1, 15); riakSenter.add(gabung(g)); } kapal.add(riakSenter);
  const petak = [0, 1, 2, 3, 4].map((i) => { const m = bakau(i); adegan.add(m); return m; }), tepi = bakau(2, true), dermaga = dermagaNilau(); tepi.visible = false; adegan.add(tepi); dermaga.visible = false; adegan.add(dermaga);
  // r = setengah lebar, p = setengah panjang (kapal Humus sudah dihitung), v = laju, luka = kerusakan
  const JENIS = { kayu: { r: 3, p: 5.6, v: 0, luka: 10, warna: '#5a3c28', t: 'Menabrak batang kayu!' }, kapal: { r: 4.2, p: 9.5, v: -4.5, luka: 20, warna: '#1f5a3a', t: 'Awas, ada kapal barang!' }, sampan: { r: 2.6, p: 7.6, v: -.6, luka: 10, warna: '#d8452f', t: 'Awas, ada nelayan!' }, tenda: { r: 2.7, p: 9.2, v: -3, luka: 15, warna: '#2bb3b5', t: 'Awas, ada perahu nelayan!' }, nelayan: { r: 2.9, p: 8, v: -2.4, luka: 15, warna: '#2f6fb8', t: 'Awas, ada kapal nelayan!' }, eceng: { r: 4.2, p: 7, v: 0, luka: 0, warna: '#66b04a', t: 'Tersangkut eceng gondok!' }, ponton: { r: 5.9, p: 24, v: -1.5, luka: 25, warna: '#1d1e21', t: 'Menabrak ponton batu bara!' } };
  const buatR = (jenis, m) => ({ m, jenis, ...JENIS[jenis] }), rintang = [buatR('eceng', gabung(eceng())), buatR('sampan', sampan()), buatR('kayu', batangKayu()), buatR('eceng', gabung(eceng(38, 3))), buatR('tenda', perahuTenda()), buatR('nelayan', perahuNelayan()), buatR('eceng', gabung(eceng())), buatR('kapal', kapalBarang())], tongkang = buatR('ponton', ponton()); rintang.push(tongkang); rintang.forEach((r) => adegan.add(r.m));
  // gerbang: pelampung merah kuning dan papan jawaban
  const gerbang = kel(); { const g = kel(); for (const s of [-14.4, -4.8, 4.8, 14.4]) { bentuk(new T.CylinderGeometry(.55, .75, .9, 12), 0xe5484d, s, .3, 0, g, true); bentuk(new T.CylinderGeometry(.56, .56, .22, 12), 0xffffff, s, .5, 0, g, true); batang(g, [s, .6, 0], [s, 5.6, 0], .09, 0xf4f4ee, 8); nyala(bentuk(new T.SphereGeometry(.24, 12, 8), 0xffc93c, s, 5.7, 0, g, true), 0xffc040, 1.4, 2.6); sorot(g, s, .1, 0, 3.4, 0xffc040, .8); } for (let i = 0; i < 24; i++) { const a = -14.4 + i * 1.2; kotak(g, .8, .5, .04, [0xffc93c, 0x29c2d3, 0xe5484d][i % 3], a + .6, 5.25, 0).rotation.z = i % 2 ? .1 : -.1; if (i % 2) nyala(bentuk(new T.SphereGeometry(.09, 7, 5), 0xfdf6e4, a, 5.52, 0, g, true), [0xffc93c, 0x5fe6f5, 0xff6a5a][i % 3], 1.5, .9); } batang(g, [-14.4, 5.55, 0], [14.4, 5.55, 0], .04, 0xf4f4ee); gerbang.add(gabung(g)); }
  const papanS = JALUR.map((q) => { const s = new T.Sprite(papan(0)); s.position.set(q, 3.4, 0); s.scale.set(5, 2.9, 1); s.renderOrder = 5; gerbang.add(s); return s; }); adegan.add(gerbang);
  // buih di lambung dan jejak ombak yang memanjang di belakang kapal
  const jejak = jejakKapal(); adegan.add(jejak.mesh); { const b = buihLambung(1.98, 6.3, .92, 7); b.position.y = -.2; kapal.add(b); }
  for (const r of rintang) { if (r.jenis === 'eceng') continue; const bs = r === tongkang, [a, p] = bs ? [4.6, 18] : r.jenis === 'kayu' ? [.5, 2.4] : r.jenis === 'sampan' ? [.75, 2.7] : r.jenis === 'kapal' ? [2.2, 7.5] : [1.4, 5], b = buihLambung(a, p, r.jenis === 'kayu' ? .1 : bs ? .15 : .6, Math.abs(r.v)); b.position.y = .02; if (r.jenis === 'kayu') b.rotation.y = Math.PI / 2; r.m.add(b); if (r.v < -1) { const e = ombakTetap(bs ? 15 : 8, bs ? 44 : 26); e.position.set(0, .03, -p * .8); r.m.add(e); } }
  let B = null, dariAtas = false;
  const taruhRintang = (r, z) => { r.z = z; r.kena = 0; r.x = (Math.random() * 2 - 1) * (LEBAR - 4); r.arah = r.v < -2 ? Math.PI : r.jenis === 'sampan' ? 2 + Math.random() : r.jenis === 'eceng' ? Math.random() * 6 : Math.random() * .8 - .4;  r.m.position.set(r.x, 0, z); };
  // ponton lewat di antara dua gerbang supaya tidak pernah menutup papan jawaban
  const panggilPonton = (z) => { tongkang.z = z; tongkang.x = (Math.random() < .5 ? -1 : 1) * 9; tongkang.arah = Math.PI; tongkang.kena = 0; };
  function soalBaru(z) { if (B.ke % 2 === 0 && tongkang.z < B.z) panggilPonton(z + 62); if (B.ulang) { B.soal = B.ulang; B.soal.p.sort(() => Math.random() - .5); } else B.soal = buatSoal(B.ke++); B.zg = z; gerbang.position.z = z; gerbang.visible = true; B.soal.p.forEach((v, i) => { papanS[i].material = papan(v); }); hud(); }
  function hud() {
    $('misiJ').textContent = 'Misi'; $('misiT').textContent = B.benar < BUTUH ? `Lewati gerbang yang benar: ${B.benar} dari ${BUTUH}` : 'Merapat ke dermaga Teluk Nilau'; $('nyawa').style.transform = `scaleX(${B.hp / 100})`; $('nyawaT').textContent = 'Kapal ' + Math.ceil(B.hp);
    $('bos').hidden = B.benar >= BUTUH; if (B.soal) $('bosN').textContent = B.soal.t + ' = ?';
  }
  function kena(n, a, b) { B.hp -= n; B.getar = .7; B.laju = Math.min(B.laju, 4); for (const q of [-1, 1]) debu.hembus(B.x + q * 1.3 + Math.sin(B.arah) * 4.4, .1, B.z + Math.cos(B.arah) * 4.4, 9, { warna: 0xe9e2d2, sebar: 2.6, naik: 4.2, u: .26, a: .8, lama: .75, jatuh: 9 }); fx('tabrak', { v: .9 }); salahSatu('ciprat', 3, { v: .6, tunda: .06 }); bunyi(130, .3, 'sawtooth', 60, .09); if (B.hp <= 0) { B.hp = 100; B.mogok = 3; kabar('Mesin mogok!', 'Tunggu, tukang sedang memperbaiki'); } else kabar(a, b); hud(); }
  // nyawa kapal pulih sedikit setiap gerbang benar
  const sembuh = (n) => { const d = Math.min(n, 100 - B.hp); if (d <= 0) return; B.hp += d; pop(`+${Math.round(d)} HP`, B.x - 3.2, 1.2, B.z, 'hp', kamera); label('hp'); hud(); };
  function lewat() {
    const i = JALUR.reduce((b, q, k) => (Math.abs(q - B.x) < Math.abs(JALUR[b] - B.x) ? k : b), 0), s = B.soal, v = s.p[i];
    if (v === s.h) { B.ulang = null; benar(s.q); sembuh(10); B.benar++; B.turbo = 2.4; B.koin += 500; [523, 659, 784].forEach((f, k) => setTimeout(() => bunyi(f, .2, 'triangle'), k * 80)); kabar('Tepat, turbo!', `${s.t} = ${tulis(s.h)} \u00b7 +Rp500`); }
    else { const k = salah(s.q, (n) => n === 2 ? kabar('Soalnya datang lagi', 'Coba di gerbang berikutnya') : kabar('Sudah dipelajari', 'Gerbang berikutnya soal baru')); B.ulang = k < 3 ? s : null; if (k < 3) { B.salah++; kena(15, 'Belum tepat', s.q.bantu); if (B.mogok && k === 1) setTimeout(() => B.mogok && kabar('Belum tepat', s.q.bantu), 2400); } }
    if (B.benar >= BUTUH) { B.soal = null; gerbang.visible = false; B.zd = Math.ceil((B.z + 110 + 30) / 60) * 60 - 30; petak.forEach((m) => { if (Math.abs(m.position.z - B.zd) < 5) m.visible = false; }); tepi.position.z = B.zd; tepi.visible = true; dermaga.position.set(-LEBAR + 1, 0, B.zd); dermaga.rotation.y = Math.PI; dermaga.visible = true; hud(); setTimeout(() => kabar('Dermaga Teluk Nilau terlihat!', 'Terus maju sampai merapat'), 2300); } else B.tunda = B.z + JARAK;
  }
  return {
    adegan, kamera, awan, kapal, rintang, get B() { return B; },
    mulai(humus, uang) { B = { ulang: null, x: 0, z: 0, laju: 0, hp: 100, arah: 0, t: 0, benar: 0, salah: 0, ke: 0, koin: 0, turbo: 0, getar: 0, mogok: 0, tunda: 0, soal: null, uang, tamat: 0, zd: 0 }; jejak.kosongkan(); kapal.position.set(0, 0, 0); kapal.rotation.set(0, 0, 0); kapal.add(humus.akar); humus.akar.position.set(0, .42, 1.75); humus.akar.rotation.set(0, 0, 0); humus.akar.visible = true; dermaga.visible = tepi.visible = false; petak.forEach((m, i) => { m.visible = true; m.position.z = -30 + i * 60; }); tongkang.z = -99; tongkang.m.visible = false; tongkang.m.position.z = -99; tongkang.x = 9; tongkang.arah = Math.PI; rintang.forEach((r, i) => r !== tongkang && taruhRintang(r, 46 + i * 24)); soalBaru(125); kamera.position.set(0, 7, -14); },
    pandangan() { dariAtas = !dariAtas; return dariAtas; },
    malam(h) { sorotKapal(h); nyalakan(h); aturCahaya(alat.R, h, { adegan, langit, surya, awan }); warnaHari(air.material.color, h, 0x86704f, 0x544d49); },
    langkah(dt, sx, sy, humus) { // sx kanan, sy maju
      B.t += dt; B.mogok = Math.max(0, B.mogok - dt); B.turbo = Math.max(0, B.turbo - dt); B.getar = Math.max(0, B.getar - dt); const mau = B.tamat ? 0 : B.mogok ? .5 : LAJU + (sy > 0 ? sy * 4 : sy * 6) + (B.turbo ? 9 : 0); B.laju += (mau - B.laju) * Math.min(1, dt * (B.tamat ? 1.4 : 1.8)); if (B.zd && B.z > B.zd - 60) sx = B.tamat ? 0 : Math.max(-1, Math.min(1, sx * .4 + (B.x + 1) * .25)); if (B.tamat) B.x += (-1 - B.x) * Math.min(1, dt * 1.5); if (dermaga.visible) dermaga.orang.forEach((m, i) => (m.position.y = m.dasar + (B.tamat ? Math.abs(Math.sin(B.t * 6 + i)) * .18 : 0)));
      B.vx = (B.vx || 0) + (-sx * 11 * Math.min(1, B.laju / 7) - (B.vx || 0)) * Math.min(1, dt * 3.2); B.x += B.vx * dt; B.z += B.laju * dt; if (Math.abs(B.x) > LEBAR - 2.2) { B.x = Math.sign(B.x) * (LEBAR - 2.2); B.vx *= -.2; }
      B.arah += (Math.atan2(B.vx, Math.max(6, B.laju)) * .8 - B.arah) * Math.min(1, dt * 5);
      kapal.position.set(B.x, .25 + Math.sin(B.t * 2.1) * .09, B.z); kapal.rotation.set(-.025 - B.laju * .0035 + Math.sin(B.t * 1.7) * .012, B.arah, -B.vx * .018 + Math.sin(B.t * 1.3) * .02 + (B.getar ? Math.sin(B.t * 40) * .07 * B.getar : 0), 'YXZ');
      humus.gerak(dt, { laju: 0, langkah: 0, bidik: 0, t: B.t, luka: B.getar > .2, riang: B.turbo > 1.2 });
      if (B.soal) { if (B.z + 5 > B.zg) { lewat(); B.lalu = B.zg; B.soal = null; } } else if (B.tunda && B.z > B.lalu + 8 && B.benar < BUTUH) { const z = B.tunda + 14; B.tunda = 0; soalBaru(z); }
      if (B.soal) { const j = Math.max(0, B.zg - B.z - 5); $('bosBar').style.transform = `scaleX(${Math.min(1, j / JARAK)})`; $('bosT').textContent = 'Gerbang ' + Math.round(j) + ' m lagi'; }
      for (const r of rintang) {
        const besar = r === tongkang, apung = r.jenis === 'eceng' || r.jenis === 'kayu'; if (!besar || r.z - B.z < 70) r.z += r.v * dt; r.kena = Math.max(0, r.kena - dt);
        if (!besar && Math.abs(r.z - tongkang.z) < 34) r.x += (-Math.sign(tongkang.x) * Math.max(4, Math.abs(r.x)) - r.x) * Math.min(1, dt * 1.2);
        r.m.position.set(r.x, besar ? .1 : apung ? Math.sin(B.t * 1.4 + r.x) * .06 : .15 + Math.sin(B.t * 1.6 + r.x) * .08, r.z); r.m.rotation.set(0, r.arah, apung || besar ? 0 : Math.sin(B.t * 1.2 + r.x) * .035);
        if (!besar && r.z < B.z - 20) { taruhRintang(r, B.z + 125 + Math.random() * 60); if (B.soal && Math.abs(r.z - B.zg) < 16) r.z += 30; }
        r.m.visible = r.z > B.z - 45 && !(B.zd && r.z > B.zd - (besar ? 40 : 30)); if (!r.m.visible || B.tamat) continue;
        const dx = B.x - r.x, dz = B.z - r.z; if (Math.abs(dz) > r.p || Math.abs(dx) > r.r) continue;
        if (r.jenis === 'eceng') { B.laju = Math.min(B.laju, 4.5); if (!r.kena) kabar(r.t, 'Kapal jadi pelan, cari jalur yang bersih'); r.kena = 1; continue; }
        if (besar) { B.x += (r.x + (Math.sign(dx) || -Math.sign(r.x)) * (r.r + .05) - B.x) * Math.min(1, dt * 7); if (Math.abs(r.x) > 5 && Math.sign(dx) === Math.sign(r.x)) B.x += -Math.sign(r.x) * dt * 14; }
        if (r.kena) continue; r.kena = 3; B.vx += (Math.sign(dx) || 1) * (besar ? 5 : 9); kena(r.luka, r.t, 'Geser joystick untuk menghindar');
      }
      petak.forEach((m) => { if (m.position.z < B.z - 60) { m.position.z += 300; if (B.zd && Math.abs(m.position.z - B.zd) < 5) m.visible = false; } });
      jejak.maju(B.x - Math.sin(B.arah) * 4.6, B.z - Math.cos(B.arah) * 4.6, B.arah, Math.min(1, B.laju / 7) * (1 + B.turbo * .1));
      if (B.zd && !B.tamat && B.z > B.zd - 11) { B.tamat = 1; [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => bunyi(f, .3, 'triangle'), i * 110)); return 'tiba'; }
    },
    gambar(dt, w, h) {
      const tegak = w < h, j = tegak ? 1.35 : 1; kamera.aspect = w / h; kamera.fov = tegak ? 64 : 50; kamera.updateProjectionMatrix(); const v = dariAtas ? [B.x * .8, 19 * j, B.z - 13 * j] : [B.x * .82 + (B.x - tongkang.x) * .12 * (B.dekat = (B.dekat || 0) + ((Math.abs(tongkang.z - B.z + 8) < 34 ? 1 : 0) - (B.dekat || 0)) * Math.min(1, dt * 2)), 7.4 * j + B.dekat * 3.2, B.z - 15.5 * j - B.turbo * .8]; kamera.position.lerp(new T.Vector3(...v), Math.min(1, dt * 6)); if (B.tamat) { B.dekat = Math.min(1, (B.dekat || 0) + dt * .55); const e = B.dekat * B.dekat * (3 - 2 * B.dekat); kamera.position.set(v[0] + (7 - v[0]) * e, v[1] + (4.2 - v[1]) * e, v[2] + (B.zd - 25 * j - v[2]) * e); kamera.lookAt(B.x * .86 + (-6 - B.x * .86) * e, 2.6 + 1.2 * e, B.z + 11 + (B.zd - B.z - 11) * e); } else kamera.position.z = v[2]; if (!B.tamat) kamera.lookAt(B.x * .86, dariAtas ? 0 : tegak ? 6.5 : 2.6, B.z + (dariAtas ? 7 : 11));
      ikutSurya(surya, B.x, 0, B.z, D); debu.maju(dt); air.position.set(0, 0, B.z); awan.position.set(kamera.position.x, -12, kamera.position.z);
    },
    peta(P) { const q = (x, z) => [108 - (x - 0) * 4.6, 178 - (z - B.z) * 1.25], b = (x, z, r, c) => { P.fillStyle = c; P.beginPath(); P.arc(...q(x, z), r, 0, 7); P.fill(); }; P.fillStyle = '#4f8a4c'; P.fillRect(0, 0, 216, 216); P.fillStyle = '#a98d6c'; P.fillRect(108 - LEBAR * 4.6, 0, LEBAR * 9.2, 216); if (B.soal) { P.fillStyle = '#ffc93c'; const [, y] = q(0, B.zg); P.fillRect(108 - LEBAR * 4.6, y - 3, LEBAR * 9.2, 6); } if (B.zd) { P.fillStyle = '#fff'; const [, y] = q(0, B.zd); P.fillRect(100, y - 5, 80, 10); } rintang.forEach((r) => { if (!r.m.visible) return; if (r === tongkang) { const [a, y] = q(r.x, r.z); P.fillStyle = r.warna; P.fillRect(a - 18, y - 24, 36, 48); } else b(r.x, r.z, r.jenis === 'kayu' ? 5 : 9, r.warna); }); P.fillStyle = '#ff5a3c'; P.strokeStyle = '#fff'; P.lineWidth = 3; const [a, y] = q(B.x, B.z); P.beginPath(); P.moveTo(a, y - 15); P.lineTo(a + 9, y + 9); P.lineTo(a - 9, y + 9); P.closePath(); P.stroke(); P.fill(); }
  };
}
