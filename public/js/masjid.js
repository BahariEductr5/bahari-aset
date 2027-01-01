// MASJID IKONIK KUALA TUNGKAL, dibangun dari foto dan citra satelit: atap segi empat gelap dengan empat muka segitiga, empat menara putih, gapura, dan pagar lengkung.
// Ukuran dalam meter, muka utama menghadap +z, tanah y = 0. Tanpa tulisan. Area ini tenang: tidak ada robot dan tembakan di dekatnya.
import * as T from 'three';
import { kel, bentuk, kotak, batang } from './dunia.js';
import { nyala, bohlam, sorot, HANGAT, PUTIH as TERANG } from './nyala.js';

const PUTIH = 0xffffff, KREM = 0xf0e2bd, EMAS = 0xdcc385, KACA = 0x2b323c, ATAP = [0x2b2f36, 0x262a30, 0x30343b], BATU = 0xd9cdb8, BIRU = 0x9fb2c4;
const S = 20.8, PUNCAK = 22, TENGAH = 16.5, MAJU = 1.6;   // setengah sisi, tinggi puncak muka, tinggi titik tengah atap, puncak condong keluar
const V = (x, y, z) => new T.Vector3(x, y, z), putar = (p, k) => { for (let i = 0; i < k; i++) p = [p[2], p[1], -p[0]]; return p; };
const segi = (g, c, titik) => { const G = new T.BufferGeometry(), P = []; for (let i = 1; i < titik.length - 1; i++) P.push(...titik[0], ...titik[i], ...titik[i + 1]); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); return bentuk(G, c, 0, 0, 0, g); };
// potong segitiga di antara dua ketinggian, untuk baris sirap
function potong(A, y0, y1) { let P = A; for (const [y, s] of [[y0, 1], [y1, -1]]) { const R = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], da = (a[1] - y) * s, db = (b[1] - y) * s; if (da >= 0) R.push(a); if (da * db < 0) { const t = da / (da - db); R.push(a.map((v, j) => v + (b[j] - v) * t)); } } P = R; } return P; }
// lengkung runcing: lebar w, tinggi lurus h, tinggi lancip r
const lengkung = (w, h, r) => { const s = new T.Shape(), a = w / 2; s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, h); s.quadraticCurveTo(a * .92, h + r * .62, 0, h + r); s.quadraticCurveTo(-a * .92, h + r * .62, -a, h); s.closePath(); return s; };
const lempeng = (g, s, c, x, y, z, ry = 0, tebal = .12) => { const m = bentuk(new T.ExtrudeGeometry(s, { depth: tebal, bevelEnabled: false, curveSegments: 5 }), c, x, y, z, g); m.rotation.y = ry; return m; };

function atapMasjid(g) {
  const C = [0, TENGAH, 0]; for (let k = 0; k < 4; k++) { const M = putar([0, PUNCAK, S + MAJU], k), K1 = putar([-S, .5, S], k), K2 = putar([S, .5, S], k);
    for (const A of [[C, K1, M], [C, M, K2]]) { for (let i = 0; i < 24; i++) { const p = potong(A, i * .92, (i + 1) * .92 + .02); if (p.length > 2) segi(g, ATAP[(i * 2 + k) % 3], p); } segi(g, 0xe9e0cb, [A[0], A[2], A[1]].map((p) => [p[0], p[1] - .42, p[2]])); }
    // talang perak dari tengah ke sudut
    { const a = V(...C), b = V(...K1), m = kotak(g, .5, .12, a.distanceTo(b), 0x9aa3aa, 0, 0, 0); m.position.copy(a).lerp(b, .5); m.position.y += .1; m.quaternion.setFromRotationMatrix(new T.Matrix4().lookAt(b, a, V(0, 1, 0))); }
    const q = kel(); q.rotation.y = -k * Math.PI / 2; q.scale.x = 1; g.add(q); muka(q, k === 0); }
  bentuk(new T.CylinderGeometry(.1, .3, 1.3, 8), 0xc9ced2, 0, TENGAH + .6, 0, g); nyala(bentuk(new T.SphereGeometry(.34, 10, 8), 0xe8dcae, 0, TENGAH + 1.35, 0, g, true), HANGAT, 1.2, 3);
}
// satu muka segitiga menghadap +z: bingkai krem, tanduk bersilang, dinding menjorok ke dalam
function muka(g, utama) {
  const b = kel(); b.position.z = S; b.rotation.x = Math.atan2(MAJU, PUNCAK); g.add(b); const s = new T.Shape(), h = PUNCAK + .35; s.moveTo(-S - .7, 0); s.lineTo(0, h); s.lineTo(S + .7, 0); s.lineTo(S - 2, 0); s.lineTo(0, h - 2.35); s.lineTo(-S + 2, 0); s.closePath();
  bentuk(new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }), KREM, 0, 0, -.55, b); for (const q of [-1, 1]) { const l = Math.hypot(S, h), m = kotak(b, .24, l - 1.6, .1, EMAS, q * (S / 2 + .02), h / 2 - .72, .5); m.rotation.z = q * Math.atan2(S, h); }
  for (const q of [-1, 1]) { const m = kotak(b, .5, 3, .34, KREM, q * .62, PUNCAK + 1.1, .1); m.rotation.z = -q * .42; }   // tanduk bersilang
  const z = S - 4.6, t = z / S, yT = TENGAH + (PUNCAK - TENGAH) * z / (S + MAJU) - .5, yS = TENGAH * (1 - t) - .1, D = new T.Shape(); D.moveTo(-z, 0); D.lineTo(z, 0); D.lineTo(z, yS); D.lineTo(0, yT); D.lineTo(-z, yS); D.closePath(); bentuk(new T.ShapeGeometry(D), PUTIH, 0, 0, z, g);
  const batas = (x) => yS + (yT - yS) * (1 - Math.abs(x) / z);
  if (utama) {
    for (const [x, w, a] of [[0, 3.3, 13.6], [3.55, 2.5, 10.2], [6.35, 2.4, 8.3], [9.05, 2.2, 6.5], [-3.55, 2.5, 10.2], [-6.35, 2.4, 8.3], [-9.05, 2.2, 6.5]]) { const y = 4.6, r = x ? 1.05 : 2.6, hl = a - y - r; lempeng(g, lengkung(w + .5, hl + .1, r + .25), EMAS, x, y - .12, z + .01); nyala(lempeng(g, lengkung(w, hl, r), KACA, x, y, z + .08), HANGAT, .95); for (let i = 1; i < 4; i++) kotak(g, .07, hl + r * .5, .06, 0xe9ebec, x - w / 2 + i * w / 4, y + (hl + r * .5) / 2, z + .24); for (let i = 1; i < (hl + .6) / .95; i++) kotak(g, w - .1, .07, .06, 0xe9ebec, x, y + i * .95, z + .24); }
    kotak(g, 22.6, .5, .5, KREM, 0, 4.15, z + .2); nyala(kotak(g, 22, 2.9, .1, KACA, 0, 2.35, z + .06), HANGAT, .8); for (let i = 0; i <= 14; i++) kotak(g, i % 2 ? .1 : .26, 3.1, .22, i % 2 ? 0xe9ebec : PUTIH, -11 + i * 22 / 14, 2.35, z + .16); kotak(g, 22, .09, .2, 0xe9ebec, 0, 3, z + .16);
    for (const q of [-1, 1]) { kotak(g, .5, batas(12.6) - .8, .4, KREM, q * 12.4, (batas(12.6) - .8) / 2, z + .1); bohlam(g, bentuk, q * 8, 9.6 - 1, z + 1.8, { r: .22, c: HANGAT, pendar: 5 }); } bohlam(g, bentuk, 0, 15.6, z + 2.2, { r: .3, pendar: 8 }); sorot(g, 0, 1.02, z + 3.4, 13, HANGAT, 1.1, 5.5);
  } else {
    for (const x of [-12.2, -6.2, 0, 6.2, 12.2]) kotak(g, .42, batas(x) - .6, .34, EMAS, x, (batas(x) - .6) / 2, z + .1); for (const [x, y0, y1, w] of [[-3.1, 5.5, 14.4, 2.6], [3.1, 5.5, 14.4, 2.6], [-9.2, 3.6, 8.2, 2.4], [9.2, 3.6, 8.2, 2.4]]) { const v = new T.Shape(); v.moveTo(0, y0); v.lineTo(w / 2, y1 - 1.6); v.lineTo(0, y1); v.lineTo(-w / 2, y1 - 1.6); v.closePath(); nyala(lempeng(g, v, KACA, x, 0, z + .04, 0, .1), HANGAT, .8); }
    for (let i = 0; i < 9; i++) kotak(g, 2 * (z - .3), .04, .05, 0xdcd8ce, 0, 1.6 + i * .42, z + .03);
  }
}
function menara(g, x, z) {
  const m = kel(); m.position.set(x, 0, z); g.add(m); const seg8 = (r0, r1, h, c, y) => { const o = bentuk(new T.CylinderGeometry(r1, r0, h, 8), c, 0, y + h / 2, 0, m); o.rotation.y = Math.PI / 8; return o; };
  kotak(m, 9, .5, 9, BATU, 0, .25, 0); kotak(m, 8, .5, 8, 0xe5dcc9, 0, .7, 0); kotak(m, 6, 5, 6, PUTIH, 0, 3.4, 0); kotak(m, 6.9, .35, 6.9, KREM, 0, 5.75, 0); kotak(m, 6.4, .4, 6.4, KREM, 0, 6.1, 0); for (const q of [-1, 1]) for (const p of [-1, 1]) kotak(m, .6, 4.7, .6, KREM, q * 2.85, 3.3, p * 2.85);
  for (let k = 0; k < 4; k++) { const q = kel(); q.rotation.y = k * Math.PI / 2; m.add(q); lempeng(q, lengkung(2.5, 2.3, 1.1), EMAS, 0, .95, 3); nyala(lempeng(q, lengkung(1.9, 2.1, .95), KACA, 0, .95, 3.06), HANGAT, .7); for (let i = 0; i < 7; i++) kotak(q, .13, 3, .1, KREM, -1.5 + i * .5, 8.1, 2.24); }
  kotak(m, 4.4, 3.8, 4.4, PUTIH, 0, 8.1, 0); kotak(m, 5.3, .35, 5.3, KREM, 0, 10.1, 0); kotak(m, 4.8, .4, 4.8, EMAS, 0, 10.45, 0); seg8(1.95, 1.62, 9.2, PUTIH, 10.6); for (let i = 1; i < 6; i++) seg8(1.97 - i * .055, 1.96 - i * .055, .07, 0xdcd8ce, 10.6 + i * 1.5);
  for (const [y, r] of [[19.6, 2.15], [24.1, 1.85]]) { seg8(r - .35, r, .35, KREM, y); seg8(r, r, .2, EMAS, y + .35); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .785; nyala(bentuk(new T.SphereGeometry(.13, 6, 5), 0xfdf6e4, Math.cos(a) * r, y + .7, Math.sin(a) * r, m, true), HANGAT, 1.6, 2.4); } }
  seg8(1.5, 1.34, 4, PUTIH, 20.1); seg8(1.2, 1.16, 2, KREM, 24.6); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, o = nyala(lempeng(m, lengkung(.8, .9, .5), KACA, Math.sin(a) * 1.08, 24.85, Math.cos(a) * 1.08, a, .06), HANGAT, 1.3); o.castShadow = false; }
  { const d = bentuk(new T.SphereGeometry(1.24, 12, 9, 0, 6.3, 0, 1.75), KREM, 0, 26.75, 0, m, true); d.scale.y = 1.15; } batang(m, [0, 28, 0], [0, 29.6, 0], .07, 0xcfd4d8, 6); bentuk(new T.TorusGeometry(.26, .05, 5, 12, 4.6), 0xe8dcae, 0, 29.8, 0, m).rotation.z = .85; sorot(m, 0, .99, 4.4, 3.4, HANGAT, 1);
}
export const PAGAR = 52;   // jarak muka pagar dari pusat masjid
function gapura(g, x, z) {
  const q = kel(); q.position.set(x, 0, z); g.add(q); for (const s of [-1, 1]) { kotak(q, 2.6, 6.6, 2.4, PUTIH, s * 5.4, 3.3, 0); kotak(q, 2.8, .5, 2.6, BATU, s * 5.4, .25, 0); for (const f of [-1, 1]) { kotak(q, 1.9, 2.5, .1, BIRU, s * 5.4, 1.9, f * 1.22); lempeng(q, lengkung(1.5, 1.6, .8), KREM, s * 5.4, 3.5, f > 0 ? 1.2 : -1.32); lempeng(q, lengkung(1, 1.3, .55), PUTIH, s * 5.4, 3.62, f > 0 ? 1.26 : -1.38); } nyala(bentuk(new T.SphereGeometry(.24, 8, 6), 0xfdf6e4, s * 5.4, 6.1, 1.5, q, true), HANGAT, 1.6, 3); }
  const s = new T.Shape(); s.moveTo(-4.1, 4.4); s.quadraticCurveTo(-2.6, 5.75, 0, 5.85); s.quadraticCurveTo(2.6, 5.75, 4.1, 4.4); s.lineTo(4.1, 6.6); s.lineTo(-4.1, 6.6); s.closePath(); bentuk(new T.ExtrudeGeometry(s, { depth: 2, bevelEnabled: false, curveSegments: 7 }), PUTIH, 0, 0, -1, q); for (const f of [-1.06, 1.06]) for (let i = 0; i < 9; i++) kotak(q, .5, .5, .08, KREM, -3.2 + i * .8, 6.2, f).rotation.z = .785;
  kotak(q, 14.4, .4, 3.4, KREM, 0, 6.8, 0); kotak(q, 15.2, .3, 4, PUTIH, 0, 7.15, 0); kotak(q, 15.8, .22, 4.5, KREM, 0, 7.4, 0); sorot(q, 0, .1, 2.4, 6, HANGAT, 1.1, 4);
}
// pagar: bilah berbentuk lengkung runcing tiap 5 m, di antaranya besi melengkung bersilang di atas tembok rendah
function pagar(g, x0, x1, z) {
  const n = Math.round((x1 - x0) / 5), l = (x1 - x0) / n; for (let i = 0; i <= n; i++) { const x = x0 + i * l; lempeng(g, lengkung(1.5, 2, .95), PUTIH, x, 0, z - .22, 0, .44); for (const f of [.225, -.285]) { lempeng(g, lengkung(1.05, 1.7, .75), KREM, x, .1, z + f, 0, .06); kotak(g, .8, .8, .1, BIRU, x, .65, z + f + .05); } if (i % 3 === 1) nyala(bentuk(new T.SphereGeometry(.16, 7, 6), 0xfdf6e4, x, 3.15, z, g, true), HANGAT, 1.5, 2.6); }
  for (let i = 0; i < n; i++) { const a = x0 + i * l + .75, w = l - 1.5; kotak(g, w, .55, .3, 0xe7dfcd, a + w / 2, .27, z); kotak(g, w, .06, .06, 0xdfe3e6, a + w / 2, .75, z); for (let k = 0; k < 6; k++) { const r = .5, m = bentuk(new T.TorusGeometry(r, .035, 3, 7, Math.PI), 0xdfe3e6, a + .5 + k * (w - 1) / 5, 1.35, z, g); m.scale.y = 1.35; for (const s of [-1, 1]) kotak(g, .06, .85, .06, 0xdfe3e6, a + .5 + k * (w - 1) / 5 + s * r, .98, z); } }
}
// masjid lengkap dengan halaman, gapura, dan pagar depan; lebar = panjang pagar ke tiap sisi
export function buatMasjid(lebar = 62) {
  const g = kel(); kotak(g, 47, .5, 47, 0xcfc3b0, 0, .22, 0); kotak(g, 40, .95, 40, BATU, 0, .47, 0); for (let i = 0; i < 4; i++) { kotak(g, 34 - i * .1, .95 - i * .22, 1, i % 2 ? 0xe0d5c1 : BATU, 0, (.95 - i * .22) / 2, 20.4 + i * .7); }
  atapMasjid(g); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) menara(g, x * 27.5, z * 25.5); gapura(g, 0, PAGAR); pagar(g, -lebar, -7.6, PAGAR); pagar(g, 7.6, lebar, PAGAR); return g;
}
