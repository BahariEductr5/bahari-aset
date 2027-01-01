// JALAN RUKO di gerbang WFC, disusun dari foto jalan pasar kiriman Pak Rahmat: gedung beton tua berbalkon hijau di kiri, ruko modern berkanopi hitam di kanan. Tanpa tulisan dan merek.
// Ukuran meter, jalan memanjang ke +z. Dilihat dari titian ke arah kota: kiri = +x, kanan = -x.
import * as T from 'three';
import { kel, bentuk, kotak, batang } from './dunia.js';
import { aset } from './aset.js';
import { METER, buatOrang } from './warga.js';
import { nyala, bohlam, JENDELA } from './nyala.js';

export const PUSATX = -44;   // sumbu jalan pada peta WFC
const HITAM = 0x1f2124, KACA = 0x2a363d, TUA = 0xa39c8d, LUMUT = 0x35322e, KUSAM = 0x6d675c, LIME = 0x9fce4a, BIRUR = 0x2f6fc0, TEMBAGA = 0x8d4a2c;
let benih = 7; const acak = (a = 0, b = 1) => { benih = (benih * 16807) % 2147483647; return a + (b - a) * benih / 2147483647; };
// kotak dari batas ke batas; lap = lapisan tekstur (0 plester, 1 bata, 5 beton, 9 seng berkarat, 10 papan)
const B = (g, x0, x1, y0, y1, z0, z1, c, lap) => { const m = kotak(g, Math.abs(x1 - x0), y1 - y0, z1 - z0, c, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); if (lap != null) m.userData.lapis = lap; return m; };
// jendela pada muka x; s = arah muka (ke jalan)
function jendela(g, x, s, y0, y1, z0, z1, { bingkai = 0xe9e7e0, bagi = 2, terang = acak(.4, .9) } = {}) {
  nyala(B(g, x, x + s * .05, y0, y1, z0, z1, KACA), JENDELA, terang); const t = .07, a = x, b = x + s * .1; B(g, a, b, y0 - t, y0, z0 - t, z1 + t, bingkai); B(g, a, b, y1, y1 + t, z0 - t, z1 + t, bingkai);
  for (let i = 0; i <= bagi; i++) { const z = z0 + (z1 - z0) * i / bagi; B(g, a, b, y0, y1, z - t / 2, z + t / 2, bingkai); } if (y1 - y0 > 1.3) B(g, a, b, y0 + (y1 - y0) * .68, y0 + (y1 - y0) * .68 + .05, z0, z1, bingkai);
}
function ac(g, x, s, y, z) { B(g, x, x + s * .34, y, y + .6, z - .42, z + .42, 0xd9d8d0); const k = bentuk(new T.CylinderGeometry(.23, .23, .03, 14).rotateZ(Math.PI / 2), 0x3a3d40, x + s * .35, y + .3, z - .08, g, true); k.userData.polos = 1; for (const q of [-.3, .3]) B(g, x, x + s * .36, y - .06, y, z + q - .02, z + q + .02, HITAM); }
function peneduh(g, x, s, y, z0, z1, keluar = .9, c = HITAM) { const m = kotak(g, keluar, .05, z1 - z0, c, x + s * keluar / 2, y, (z0 + z1) / 2); m.rotation.z = -s * .33; for (const z of [z0 + .08, z1 - .08]) batang(g, [x, y - .5, z], [x + s * keluar * .9, y - .14, z], .02, HITAM, 4); }
// pintu lipat ruko: bilah tegak cokelat
function pintuLipat(g, x, s, y1, z0, z1, c = 0x6e543a) { B(g, x, x + s * .05, 0, y1, z0, z1, c); const n = Math.round((z1 - z0) / .24); for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; B(g, x, x + s * (i % 2 ? .1 : .14), 0, y1, z - .035, z + .035, i % 2 ? 0x5c452f : 0x7d6044); } B(g, x, x + s * .18, y1, y1 + .12, z0, z1, 0x4b3a2b); }

// ---------- kiri: gedung beton tua ----------
function gedungTua(g) {
  const X = 7.7, D = 9.3, Z0 = 18.7, Z1 = 50, H = 12.6, ATAS = 3.75, x1 = 17;
  B(g, D, x1, 0, ATAS, Z0, Z1, 0x857b6a, 5);   // lantai dasar menjorok ke dalam
  for (let z = Z0; z <= Z1 + .1; z += 3.28) { const q = Math.min(Z1 - .2, z); B(g, D - .22, D, 0, ATAS, q, q + .42, 0x938a78, 5); }
  for (let i = 0; i < 16; i++) { const z = acak(Z0 + .5, Z1 - 2), t = acak(.5, 1.5), l = acak(.5, 1.6); B(g, D - .015, D, 0, t * acak(.5, 1), z, z + l, 0x554e43, 5); }   // noda lembap dari tanah
  for (let i = 0; i < 9; i++) { const z = acak(Z0 + 1, 33), y = acak(1.3, 2.1); B(g, D - .02, D, y, y + acak(.22, .42), z, z + acak(.18, .3), 0xd3cfc2); }   // sisa kertas tempelan, tanpa tulisan
  B(g, X, x1, ATAS, ATAS + .25, Z0, Z1, LUMUT, 5);   // dasar lantai dua
  const k = X + .28, LB = [[23.6, 28.9], [29.7, 35.6]], y0 = 5.25, y1 = 7.75;   // dua balkon hijau
  B(g, X, k, ATAS + .25, y0, Z0, 36.4, TUA, 5); B(g, X, k, y1, H, Z0, 36.4, TUA, 5); let z = Z0; for (const [a, b] of [...LB, [36.4, 36.4]]) { B(g, X, k, y0, y1, z, a, TUA, 5); z = b; }
  B(g, X, x1, ATAS + .25, H, 36.4, Z1, TUA, 5); B(g, k, x1, ATAS + .25, H, Z0, Z0 + .3, 0x968f80, 5); B(g, X + 2.1, x1, ATAS + .25, H, Z0 + .3, 36.4, LIME, 0); B(g, X, x1, H, H + .22, Z0 - .1, Z1 + .1, 0x8b8577, 5);
  for (const [a, b] of LB) {
    B(g, k, X + 2.1, y0 - .1, y0, a, b, 0x86b53c, 0); B(g, k, X + 2.1, y1, y1 + .1, a, b, 0xb4e05e, 0); B(g, k, X + 2.1, y0, y1, a - .1, a, 0x8fc043, 0); B(g, k, X + 2.1, y0, y1, b, b + .1, 0x8fc043, 0);
    for (const s of [0, 1]) { const q = new T.Shape(); q.moveTo(0, 0); q.lineTo(.75, 0); q.quadraticCurveTo(.1, -.08, 0, -.75); q.closePath(); const m = bentuk(new T.ExtrudeGeometry(q, { depth: .12, bevelEnabled: false }), 0xa9d654, X + .9, y1, s ? b : a, g); m.rotation.y = s ? Math.PI / 2 : -Math.PI / 2; }   // sudut lengkung
    for (const y of [y0 + .45, y0 + .85]) batang(g, [X + .1, y, a], [X + .1, y, b], .035, BIRUR, 6); nyala(B(g, X + 2.02, X + 2.1, y0 + .1, y0 + 2.1, (a + b) / 2 - .5, (a + b) / 2 + .5, 0x3d4a3a), JENDELA, .8); bohlam(g, bentuk, X + 1.2, y1 - .12, (a + b) / 2, { r: .07, pendar: 1.2 });
  }
  // pita lumut hitam dan lelehan di atas bibir lantai dua
  for (let q = Z0; q < Z1; q += .55) { const e = Math.min(Z1, q + .55), h = acak(.35, .95); B(g, X - .02, X, ATAS + .2, ATAS + .25 + h, q, e, LUMUT, 5); B(g, X - .012, X, ATAS + .25 + h, ATAS + .25 + h + acak(.15, .5), q, e, KUSAM, 5); if (acak() > .6) B(g, X - .01, X, H - acak(.8, 2.6), H, q + .1, q + acak(.2, .45), 0x817a6c, 5); }
  B(g, X - .025, X, ATAS + .25, H, 43.8, Z1, 0xd29a62, 0); B(g, X - .1, X, ATAS, H, 36.3, 36.55, 0x7d776a, 5); B(g, X - .1, X, ATAS, H, 43.6, 43.85, 0x7d776a, 5);
  for (const [a, y] of [[37.5, 5.3], [40.8, 5.3], [37.5, 8.9], [40.8, 8.9], [45, 5.3], [47.5, 5.3], [45, 8.9], [47.5, 8.9], [20.9, 9], [25.6, 9], [32, 9]]) { jendela(g, X, -1, y, y + 1.35, a, a + 1.25, { bingkai: 0x55514a }); if (a > 36 && y < 6) peneduh(g, X, -1, y + 1.75, a - .2, a + 1.5); }
  ac(g, X, -1, 4.45, 40.1); ac(g, X, -1, 7.9, 46.8);
  for (let i = 0; i < 5; i++) { const y = 4.65 + i * .13; for (let q = 0; q < 7; q++) { const a = Z0 + q * 4.4, b = a + 4.4, t = (u) => [X - .09 - i * .012, y - Math.sin(u * 2.1 + i) * .12 + .1, Math.min(u, Z1)]; batang(g, t(a), t(b), .014, 0x17181a, 3); } }   // kabel
  batang(g, [X - .08, ATAS, 36.9], [X - .08, H, 36.9], .05, 0x4b4f52, 5); for (const y of [5.2, 8.8]) for (const q of [20.4, 23]) { B(g, x1 - 6 + (q - 20.4) * 1.4, x1 - 4.7 + (q - 20.4) * 1.4, y, y + 1.3, Z0 - .05, Z0, 0x3b4145); }
  // muka utara yang terlihat dari titian: noda di bawah
  B(g, D, x1, 0, 1.1, Z0 - .02, Z0, 0x5e574b, 5);
}
// gerobak dorong kayu pasar: bak papan, dua roda, dua gagang panjang ke arah jalan
function gerobakKayu(c, c2) {
  const g = kel(), L = 1.75, W = .95, y = .74; B(g, 0, L, y, y + .05, -W / 2, W / 2, c2, 10); for (const s of [-1, 1]) { B(g, -.02, L, y, y + .36, s * W / 2 - .025, s * W / 2 + .025, c, 10); for (const x of [.12, L - .12]) B(g, x - .05, x + .05, 0, y + .36, s * W / 2 - .05, s * W / 2 + .05, c2, 10); const t = kotak(g, 3.1, .08, .07, c, -.35, y + .4, s * (W / 2 + .05)); t.userData.lapis = 10; t.rotation.z = .035; }
  B(g, L - .05, L, y, y + .36, -W / 2, W / 2, c, 10); B(g, 0, .05, y, y + .24, -W / 2, W / 2, c, 10);
  for (const s of [-1, 1]) { const R = .36, z = s * (W / 2 - .14); bentuk(new T.TorusGeometry(R, .032, 6, 20), 0x1d1d1f, L * .56, R + .03, z, g, true); for (let i = 0; i < 4; i++) kotak(g, R * 2, .014, .014, 0x9a9c9e, L * .56, R + .03, z).rotation.z = i * Math.PI / 4; } batang(g, [L * .56, .39, -W / 2], [L * .56, .39, W / 2], .025, 0x4c4a47, 5);
  return g;
}
function motor(c) { const g = kel(); g.add(aset('motor', c)); for (const [n, y, z] of [['rodaD', .283, .619], ['rodaB', .288, -.62]]) { const m = aset(n, null); m.position.set(0, y, z); g.add(m); } batang(g, [.1, .3, -.02], [.21, .015, -.12], .013, HITAM, 5); g.rotation.z = -.09; const o = kel(); o.add(g); return o; }
// becak: bak penumpang biru di depan, tudung, sadel di belakang
function becak() {
  const g = kel(), C = 0x2a78c8, roda = (x, z) => { bentuk(new T.TorusGeometry(.33, .03, 6, 20).rotateY(Math.PI / 2), 0x1c1d1f, x, .36, z, g, true); for (let i = 0; i < 4; i++) kotak(g, .014, .64, .014, 0xa4a8ab, x, .36, z).rotation.x = i * Math.PI / 4; };
  roda(-.52, .55); roda(.52, .55); roda(0, -1); B(g, -.42, .42, .42, .52, .1, .95, 0x2b2c30); B(g, -.42, .42, .52, .66, .12, .7, 0xb52d2d); B(g, -.42, .42, .5, 1.15, .05, .12, 0xb52d2d); for (const s of [-1, 1]) B(g, s * .42, s * .46, .4, .92, .08, .92, C); B(g, -.44, .44, .36, .7, .92, .96, C);
  const h = bentuk(new T.CylinderGeometry(.55, .55, .96, 12, 1, true, -.5, 2.1).rotateZ(Math.PI / 2), C, 0, 1.15, .42, g); h.rotation.x = -.35; for (const s of [-1, 1]) batang(g, [s * .44, .9, .1], [s * .44, 1.62, .2], .016, HITAM, 4);
  batang(g, [0, .45, .05], [0, .55, -1], .03, C, 5); batang(g, [0, .5, -.62], [0, .95, -.72], .025, C, 5); B(g, -.1, .1, .95, 1.03, -.86, -.58, HITAM); batang(g, [-.35, 1.02, -.05], [.35, 1.02, -.05], .02, 0xb9bdc0, 5); return g;
}
// ---------- kanan: ruko modern ----------
function rukoModern(g) {
  const X = -8.9, L = -18, Z0 = 21.6, Z1 = 32.4, BATU = 0x55585a, KR = 0xe6d2ad, TR = 0xc98a6c, H = 8.1;
  B(g, L, X + .5, 0, 9.6, 19.6, Z0, 0x3a3b3d, 5); for (let y = .3; y < 9.5; y += .32) for (let i = 0; i < 2; i++) { const z = 19.6 + i * 1 + acak(-.1, .1); B(g, X + .5, X + .5 + acak(.02, .07), y, y + .28, Math.max(19.6, z), Math.min(Z0, z + .95), [0x2d2e30, 0x414245, 0x36373a][Math.floor(acak(0, 2.99))], 5); }   // kolom batu gelap
  B(g, L, X, 0, H, Z0, Z1, KR, 0); B(g, X, X + .55, 7.3, 8.5, Z0, Z1, BATU, 5); B(g, L, X, H, 8.5, Z0, Z1, BATU, 5); B(g, X, X + .45, 3.9, 4.3, Z0, Z1, KR, 0);
  B(g, X, X + .45, 4.3, 7.3, 29.1, Z1, BATU, 5); jendela(g, X + .45, 1, 4.6, 7, 30, 31.7, { bagi: 2 });   // bagian batu dengan jendela tinggi
  B(g, X, X + .5, 4.3, 7.3, 28.7, 29.1, KR, 0); B(g, X, X + .5, 4.3, 7.3, 24.9, 25.3, KR, 0); B(g, X, X + .03, 4.3, 7.3, 25.3, 28.7, TR, 0);   // relung terakota, AC, pagar kaca
  ac(g, X + .03, 1, 6.1, 26.1); ac(g, X + .03, 1, 5.35, 26.1); batang(g, [X + .06, 5.3, 26.7], [X + .06, 4.5, 27.1], .025, HITAM, 4); nyala(B(g, X + .03, X + .07, 4.3, 6.5, 27.5, 28.4, 0x3a3029), JENDELA, .7); const kaca = B(g, X + .42, X + .45, 4.4, 5.2, 25.3, 28.7, 0xb7a798); kaca.userData.polos = 1; batang(g, [X + .44, 5.22, 25.3], [X + .44, 5.22, 28.7], .03, 0xd5d8da, 5);
  B(g, X, X + .5, 4.3, 7.3, Z0, 24.9, KR, 0); jendela(g, X + .5, 1, 4.9, 6.5, 22.6, 23.9, { bagi: 2 }); peneduh(g, X + .5, 1, 7, 22.4, 24.1, .5, KR); B(g, X, X + .12, 3.3, 3.9, Z0, Z1, 0x6b5f50, 0);
  for (let z = Z0 + .5; z < Z1 - .6; z += 3.5) { B(g, X, X + .14, 2.95, 3.25, z + .5, z + 2.5, 0x8d8272, 5); for (let i = 0; i < 9; i++) B(g, X + .1, X + .16, 3, 3.2, z + .6 + i * .21, z + .7 + i * .21, 0x2a2622); pintuLipat(g, X, 1, 2.75, z, z + 3.1); }
  // kanopi hitam, tiang, lampu gantung, pagar hitam
  const K0 = 21.2, K1 = 33, xk = X + 3.5; { const m = kotak(g, 3.7, .07, K1 - K0, 0x26282b, X + 1.75, 3.42, (K0 + K1) / 2); m.rotation.z = -.09; m.userData.lapis = 3; const n = kotak(g, 3.7, .03, K1 - K0, 0x3a3c40, X + 1.75, 3.35, (K0 + K1) / 2); n.rotation.z = -.09; } B(g, xk - .03, xk + .03, 3.02, 3.26, K0, K1, 0x1d1f21);
  for (let z = K0 + .2; z <= K1; z += 3.8) { B(g, xk - .1, xk, 0, 3.2, z - .05, z + .05, HITAM); batang(g, [X, 3.45, z], [xk, 3.12, z], .035, HITAM, 4); } batang(g, [xk - .1, 2.98, K0], [xk - .1, 2.98, K1], .01, HITAM, 3); for (let z = K0 + .8; z < K1; z += 1.3) bohlam(g, bentuk, xk - .1, 2.9, z, { r: .055, pendar: .9 });
  for (const y of [.5, .95]) batang(g, [xk - .5, y, 26], [xk - .5, y, K1], .028, HITAM, 5); for (let z = 26; z <= K1; z += 1.4) batang(g, [xk - .5, 0, z], [xk - .5, .98, z], .028, HITAM, 5); B(g, L, xk - .6, 0, .12, Z0, K1, 0x8e8a80, 5);
}
// gedung polos di kejauhan; s = arah muka
function rukoJauh(g, X, s, z0, z1, n, c, lap, { atap, teras } = {}) {
  const H = n * 3.2, L = X - s * 9; B(g, Math.min(X, L), Math.max(X, L), 0, H, z0, z1, c, lap); for (let i = 1; i <= n; i++) B(g, X, X + s * .1, i * 3.2 - .2, i * 3.2, z0, z1, 0xb7b0a2, 5); const m = Math.max(1, Math.round((z1 - z0) / 3)), l = (z1 - z0) / m; for (let j = 0; j <= m; j++) B(g, X, X + s * .08, 0, H, Math.min(z1 - .25, z0 + j * l), Math.min(z1, z0 + j * l + .25), 0xa9a294, 5);
  for (let j = 0; j < m; j++) { const z = z0 + j * l + .6; pintuLipat(g, X, s, 2.5, z, z + l - 1, [0x6e543a, 0x5f7382, 0x7b7f82][j % 3]); for (let i = 1; i < n; i++) jendela(g, X, s, i * 3.2 + .8, i * 3.2 + 2.2, z + .2, z + l - 1.3, { bingkai: 0x8d877a }); }
  if (teras) { const q = kotak(g, 2.2, .05, z1 - z0, teras, X + s * 1.05, 3, (z0 + z1) / 2); q.rotation.z = -s * .17; q.userData.lapis = 3; } if (atap) { const q = kotak(g, 9.6, .08, z1 - z0 + .4, atap, X - s * 4.3, H + 1.9, (z0 + z1) / 2); q.rotation.z = -s * .07; q.userData.lapis = 3; for (const x of [X - s * .4, X - s * 8.4]) for (const z of [z0 + .3, (z0 + z1) / 2, z1 - .3]) batang(g, [x, H, z], [x, H + 1.85, z], .05, 0x8a8f93, 4); }
}
function perancah(g, x, z0, z1, H) { const C = TEMBAGA; for (let z = z0; z <= z1 + .01; z += (z1 - z0) / 3) for (const q of [0, 1.1]) batang(g, [x + q, 0, z], [x + q, H, z], .045, C, 4); for (let y = 1.7; y <= H; y += 1.9) { for (const q of [0, 1.1]) batang(g, [x + q, y, z0], [x + q, y, z1], .035, C, 4); B(g, x + .1, x + 1, y, y + .05, z0, z1, 0x8a6a45, 10); } for (let y = 1.7; y < H - 1.9; y += 1.9) batang(g, [x + 1.1, y, z0], [x + 1.1, y + 1.9, z0 + (z1 - z0) / 3], .03, C, 4); }

// susun seluruh jalan. tambah(grup) memasang benda diam, halang = lingkaran penghalang (satuan peta)
export function buatJalanRuko(tambah, halang) {
  benih = 7; const g = kel(), S = METER, taruh = (o, x, z, ry = 0, y = 0) => { o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; }, cegah = (x, z, r) => halang.push({ x: PUSATX + x * S, z: z * S, r: r * S });
  const alas = kotak(g, 24, 1, 62, 0x6b7178, 0, -.53, 47.3); alas.userData.jalan = 'semen';
  gedungTua(g); { const q = kel(); rukoModern(q); q.position.z = 3.6; g.add(q); }
  // gerobak kayu berderet di bawah gedung tua
  [[19.9, 0x8a7355, 0x6d5a42], [21.3, 0x3a82d0, 0x2f6db4], [22.6, 0x7f6a4f, 0x66543e], [24, 0x94795a, 0x6e5b44], [25.4, 0x7a6750, 0x5f4f3c], [26.8, 0x8d6f50, 0x6a5640], [28.2, 0x80694c, 0x62513c], [29.7, 0x6f8a5a, 0x6a5640]].forEach(([z, a, b], i) => { taruh(gerobakKayu(a, b), 6.9 + acak(-.15, .15), z, acak(-.06, .06)); if (i < 5) { cegah(7.5, z, .72); cegah(6.3, z, .6); cegah(5.5, z, .45); } });
  // kios kecil beratap seng berkarat, tangga kayu bersandar
  { const q = kel(); B(q, -1.3, 1.3, 0, 2.3, -1.3, 1.3, 0x8f8672, 10); B(q, -1.36, -1.3, 1, 1.9, -.9, .9, 0x3b3a35); const a = kotak(q, 3.5, .06, 3.4, 0xa8593c, 0, 2.55, 0); a.rotation.z = .12; a.userData.lapis = 9; taruh(q, 7.2, 42); for (const s of [-.22, .22]) batang(g, [8.1, 0, 38.4 + s], [9.1, 3.2, 38.4 + s], .035, 0x9a7448, 4); for (let i = 1; i < 8; i++) batang(g, [8.1 + i * .125, i * .4, 38.18], [8.1 + i * .125, i * .4, 38.62], .025, 0x9a7448, 4); }
  // jalan makin jauh
  rukoJauh(g, 7.4, -1, 50.6, 57, 3, 0xc9b894, 0, { teras: 0xa0583c }); rukoJauh(g, 7.1, -1, 57.4, 64, 4, 0xa9a69c, 5); rukoJauh(g, 6.8, -1, 64.4, 71, 2, 0xd2b27c, 0, { teras: 0x4a86b8 });
  rukoJauh(g, -8.6, 1, 37.2, 43.6, 2, 0x8b8f92, 0, { atap: 0xb9bec2, teras: 0x3c3f43 }); rukoJauh(g, -8.2, 1, 45, 51, 3, 0xa85a3a, 1); perancah(g, -8, 44.9, 51.2, 9.8); rukoJauh(g, -7.8, 1, 51.6, 57.6, 2, 0x8fb4c8, 0, { teras: 0x3f7fb5 }); rukoJauh(g, -7.5, 1, 58, 64.4, 3, 0xcfc4ab, 0); rukoJauh(g, -7.2, 1, 64.8, 71, 2, 0xb0603f, 1, { teras: 0xa0503f });
  // umbul-umbul warna tanpa tulisan di bawah teras
  [0x3b7fd0, 0xe2574c, 0xf0ead8, 0xf0b93a].forEach((c, i) => B(g, -6.35, -6.32, 2, 2.75, 37.7 + i * 1.5, 39 + i * 1.5, c));
  // kendaraan
  for (const [n, c, x, z, r] of [['van', 0xb5382f, 3.4, 49.4, 1.45], ['wagon', 0xcfd6da, -1.2, 45.5, .12], ['van', 0x3c5f86, 5, 54, 1.5], ['wagon', 0x2c3036, -4.8, 56, .1]]) taruh(aset(n, c), x, z, r);
  for (const [c, x, z, r] of [[0xc22f2f, 4.6, 36.4, 2.7], [0xc8302c, -4.4, 29, 2.25], [0x24262b, -4.5, 26.9, 1.9], [0x2b2d33, -4.3, 31.4, 2.4]]) taruh(motor(c), x, z, r);
  taruh(becak(), -3.9, 35.4, 2.5);
  { const t = bentuk(new T.IcosahedronGeometry(1, 2), 0xb9bfc2, -3.4, .55, 50.4, g); t.scale.set(1.3, .75, 1); }   // gundukan barang bertutup terpal
  for (let i = 0; i < 14; i++) { const q = kotak(g, acak(.08, .2), .012, acak(.06, .16), [0xf1efe8, 0xd8d2c2, 0xc9463c][i % 3], acak(-5, 6), -.018, acak(26, 40)); q.rotation.y = acak(0, 3); }
  g.traverse((o) => { if (o.isMesh && o.userData.polos) delete o.userData.lapis; }); g.scale.setScalar(S); g.position.x = PUSATX; tambah(g);
}
// orang yang lalu lalang; dipanggil sesudah model warga siap. Mereka hanya tampak saat Humus dekat gerbang.
export function buatPejalan(adegan) {
  const O = [[{ baju: 0xc93636, bawah: 0x1d1e22, klip: 'walk' }, 1.5, 32, 1], [{ baju: 0x5c6066, bawah: 0x6f8ca6, klip: 'walk' }, .55, 32.2, 1], [{ baju: 0x6a4630, bawah: 0x2c3340, klip: 'idle' }, -3.4, 29.6, 0]].map(([r, x, z, v]) => { const m = buatOrang(r); m.position.set(PUSATX + x * METER, 0, z * METER); m.rotation.y = v ? 0 : 1.2; adegan.add(m); return { m, v, z: z * METER }; });
  let j = 0; return (dt, zHumus, xHumus) => { const dekat = zHumus > 4 && xHumus < -25; if (dekat) j = (j + dt * 1.15 * METER) % 60; for (const o of O) { o.m.visible = dekat; if (o.v) { const t = j < 30 ? j : 60 - j; o.m.position.z = o.z + t; o.m.rotation.y = j < 30 ? 0 : Math.PI; } } };
}
