// AREA SEKOLAH, mengikuti foto acuan. Papan nama sengaja dikosongkan.
// Muka gedung menghadap +z (halaman). +x = kanan kalau dilihat dari halaman.
import { aturCahaya, ikutSurya, pasangBayangan } from './cahaya.js';
import { aturTeduh } from './teduh.js';
import { buatDebu } from './debu.js';
import { buatRumput } from './rumput.js';
import * as T from 'three';
import { kel, bentuk, kotak, batang, pahat, gabung, acak, buatOrang, kelapa, berdinding } from './dunia.js';
import { motor, papanTeks } from './jalan.js';
import { pinang, semak, nipah, pohon, pisang, rumputTinggi, batuAlam, daunLebar, kana, tanah, RUMPUT, warnaHijau, warnaKering } from './tanaman.js';
import { guruBerdiri } from './guru.js';
import { fx, kaki } from './suara.js';
import { label } from './petunjuk.js';
import { tingkat } from './catatan.js';
import { qJumlah, benar, salah, kartuSoal, kurung, arah } from './garis.js';
import { nyalakan, nyala, bohlam, sorot, JENDELA } from './nyala.js';
// deret lampu di langit-langit teras kelas
const lampuTeras = (g, w, y, z, lantai, n = 4) => { for (let i = 0; i < n; i++) bohlam(g, bentuk, -w / 2 + (i + .5) * w / n, y, z, { r: .13, pendar: 2.6, lantai, luas: 3.4 }); };

const COKLAT = 0x5a2a22, KREM = 0xf3e7b8, PUTIH = 0xf4f1e6, BIRU = 0x86b9dc, KUNING = 0xe3b62f, HIJAU = 0x3f9a4a, TOSCA = 0x5fc7a4;
const jendela = (g, x, y, z, w, h) => { kotak(g, w, h, .1, COKLAT, x, y, z); const n = Math.max(2, Math.round(w / .75)); for (let i = 0; i < n; i++) { const a = x - w / 2 + (i + .5) * w / n; nyala(kotak(g, w / n - .14, h * .56, .13, 0x9fb9c0, a, y - h * .14, z), JENDELA, .8); for (let k = 0; k < 3; k++) kotak(g, w / n - .14, .05, .14, 0x8a5a4c, a, y + h * (.24 + k * .08), z); } };
const pintu = (g, x, y, z, w, h, panel = 0x7a2f26) => { kotak(g, w + .2, h + .12, .1, COKLAT, x, y + h / 2, z); for (const q of [-1, 1]) { kotak(g, w / 2 - .06, h - .06, .14, panel, x + q * w / 4, y + h / 2, z); for (const k of [.26, .68]) kotak(g, w / 2 - .32, h * .28, .17, 0x8f3d31, x + q * w / 4, y + h * k, z); } };
const tangga = (g, x, z, w, n, tinggi, c) => { for (let i = 0; i < n; i++) kotak(g, w, tinggi * (n - i) / n, .55, i % 2 ? c : 0xcfc8b6, x, tinggi * (n - i) / n / 2, z + i * .5); };
// atap seng bergelombang dengan karat
function atapSeng(g, x, y, z, w, d, h, karat, dasar = 0xb9c6cc, lis = 0x5a2a22) {
  const a = Math.atan2(h, d / 2), l = Math.hypot(h, d / 2) + .5, n = Math.round(w / .42); for (const q of [-1, 1]) for (let i = 0; i < n; i++) { const t = Math.sin(i * 1.7) + Math.sin(i * .61 + q), c = t > karat ? 0x9a4a34 : t > karat - .5 ? 0xb8705a : i % 2 ? dasar : 0xa7b5bc, m = kotak(g, w / n + .01, i % 2 ? .1 : .15, l, c, x - w / 2 + (i + .5) * w / n, y + h / 2 - .06, z + q * (d / 4 + .1)); m.rotation.x = q * a; }
  kotak(g, w + .1, .12, .5, 0x9a4a34, x, y + h + .02, z); for (const q of [-1, 1]) kotak(g, w + .1, .3, .1, lis, x, y - .1, z + q * (d / 2 + .3)); segitiga(g, x, y, z, w, d, h);
}
function segitiga(g, x, y, z, w, d, h) { const t = new T.Shape(); t.moveTo(-d / 2, 0); t.lineTo(d / 2, 0); t.lineTo(0, h); t.closePath(); for (const s of [-1, 1]) { const m = bentuk(new T.ShapeGeometry(t), 0xe6dcb8, x + s * (w / 2 - .25), y, z, g); m.rotation.y = s * Math.PI / 2; } }

// gedung A: kuning dan hijau toska, panggung rendah, atap seng putih berkarat
function gedungA(x, z) {
  const g = kel(), W = 23, Y = 1.05; for (let i = 0; i < 8; i++) for (const k of [-3, 1, 5]) kotak(g, .5, 1.1, .5, 0x9b8d7c, -W / 2 + .6 + i * (W - 1.2) / 7, .45, k - 1); kotak(g, W, .36, 9.4, TOSCA, 0, Y - .16, 0); kotak(g, W - .1, .03, 9.3, 0xc9d3cb, 0, Y + .03, 0); kotak(g, W, .5, .14, TOSCA, 0, Y - .2, 4.72);
  kotak(g, W - .4, 3.2, 6.4, KUNING, 0, Y + 1.6, -1.4); kotak(g, W - .34, 1.35, 6.46, 0x4fb58d, 0, Y + .68, -1.4); kotak(g, .1, 3.2, 6.4, PUTIH, -W / 2 + .16, Y + 1.6, -1.4); for (let i = 0; i < 6; i++) { const a = -W / 2 + .5 + i * (W - 1) / 5; kotak(g, .42, 3.3, .42, 0xf1e2a2, a, Y + 1.65, 4.3); kotak(g, .46, 1.3, .46, 0x6fd0ae, a, Y + .65, 4.3); }
  pintu(g, -8.4, Y, 1.84, 2.7, 2.7); jendela(g, -4.1, Y + 1.85, 1.84, 2.6, 1.7); jendela(g, .3, Y + 1.85, 1.84, 2.3, 1.7); kotak(g, 1.9, 1.05, .12, 0xf5f3ea, .3, Y + 2.2, 1.95); pintu(g, 4.3, Y, 1.84, 2, 2.7); jendela(g, 8, Y + 1.85, 1.84, 2.2, 1.7); bentuk(new T.CylinderGeometry(.24, .2, .7, 10), 0x5b6066, 2.6, Y + .35, 2.6, g, true); atapSeng(g, 0, Y + 3.3, .1, W + 1.4, 10.4, 2.7, .75);
  lampuTeras(g, W, Y + 3.1, 3.2, Y + .09); tangga(g, 9.2, 5, 3, 3, Y, 0xb9b2a2); g.position.set(x, 0, z); return berdinding(g, 0, 3);
}
// gedung B: genteng merah berpelana, dinding krem bawah biru, tiang putih
function gedungB(x, z) {
  const g = kel(), W = 28, Y = 1; kotak(g, W, Y, 10.6, 0xd9d2c0, 0, Y / 2, 0); kotak(g, W + .06, .5, .1, 0x8d8a80, 0, .3, 5.32); kotak(g, W, .04, 10.6, 0xeeeae0, 0, Y + .01, 0);
  kotak(g, W - .6, 3.5, 7.2, KREM, 0, Y + 1.75, -1.5); kotak(g, W - .54, 1.25, 7.26, BIRU, 0, Y + .63, -1.5); for (let i = 0; i < 28; i++) kotak(g, .03, 1.25, .02, 0x6fa5cc, -W / 2 + .9 + i, Y + .63, 2.15); for (let i = 0; i < 8; i++) kotak(g, .44, 3.6, .44, 0xffffff, -W / 2 + .5 + i * (W - 1) / 7, Y + 1.8, 4.7);
  for (const q of [-1, 1]) for (const [a, w] of [[2.2, 2.7], [5.8, 2.7]]) jendela(g, q * a + (q > 0 ? 0 : 0), Y + 1.95, 2.14, w, 1.75); pintu(g, 9.6, Y, 2.14, 2, 2.8, 0x5f2620); pintu(g, -9.6, Y, 2.14, 2, 2.8, 0x5f2620); jendela(g, 12.2, Y + 1.95, 2.14, 1.8, 1.75); jendela(g, -12.2, Y + 1.95, 2.14, 1.8, 1.75);
  // atap limas genteng merah dengan pelana kecil di ujung
  const H = 3.6, D = 12.4, L = W + 1.8, y0 = Y + 3.6, G = [0xb04a4c, 0xa03f43, 0xbb5557]; kotak(g, L, .3, D, 0xf4f1e6, 0, y0 - .1, 0); for (const q of [-1, 1]) for (let i = 0; i < 9; i++) { const t0 = i / 9, t1 = (i + 1) / 9, w = L - (t0 + t1) * 4.6, m = kotak(g, w, .14, D / 2 / 9 + .32, G[i % 3], 0, y0 + H * (t0 + t1) / 2 + .1, q * D / 2 * (1 - (t0 + t1) / 2)); m.rotation.x = q * Math.atan2(H, D / 2) * .86; for (let k = 0; k < w - 1; k += 1.1) kotak(g, .05, .16, D / 2 / 9 + .3, 0x8f363b, -w / 2 + .5 + k, y0 + H * (t0 + t1) / 2 + .12, q * D / 2 * (1 - (t0 + t1) / 2)).rotation.x = q * Math.atan2(H, D / 2) * .86; }
  for (const q of [-1, 1]) for (let i = 0; i < 7; i++) { const t = (i + .5) / 9, m = kotak(g, .95, .14, D * (1 - t) - .1, G[(i + 1) % 3], q * (L / 2 - t * 9.2 * .5 - .2), y0 + H * t + .1, 0); m.rotation.z = -q * .62; } kotak(g, L - 9, .22, .5, 0x8f363b, 0, y0 + H + .15, 0);
  for (const q of [-1, 1]) { const t = new T.Shape(); t.moveTo(-1.7, 0); t.lineTo(1.7, 0); t.lineTo(0, 1.15); t.closePath(); const m = bentuk(new T.ShapeGeometry(t), 0xe9e3d2, q * (L / 2 - 3.9), y0 + H - 1, 0, g); m.rotation.y = q * Math.PI / 2; for (const s of [-1, 1]) kotak(g, 1.4, .13, 2.2, 0xa03f43, q * (L / 2 - 4.2), y0 + H - .42, s * .92).rotation.x = s * .6; }
  lampuTeras(g, W, Y + 3.3, 3.5, Y + .09, 5); tangga(g, 9.6, 5.5, 3.2, 4, Y, 0xb9b2a2); tangga(g, -9.6, 5.5, 3.2, 4, Y, 0xb9b2a2); g.position.set(x, 0, z); return berdinding(g, 0, 4);
}
// gedung C: kayu kuning dan hijau, pagar kayu, atap seng merah karat
function gedungC(x, z) {
  const g = kel(), W = 21, Y = 1.35, HT = 0x2f7f45; for (let i = 0; i < 8; i++) for (const k of [-4, 0, 4]) kotak(g, .32, 1.4, .32, 0x6b5a48, -W / 2 + .5 + i * (W - 1) / 7, .6, k); kotak(g, W, .24, 9.8, 0x8d8478, 0, Y - .12, 0); for (let i = 0; i < 9; i++) kotak(g, W, .03, .04, 0x5f584f, 0, Y + .01, 2 + i * .33);
  kotak(g, W - .4, 3.1, 6.6, 0xd9a92a, 0, Y + 1.55, -1.5); kotak(g, W - .34, 1.35, 6.66, HIJAU, 0, Y + .68, -1.5); for (let i = 1; i < 11; i++) kotak(g, W - .3, .03, 6.7, i < 5 ? 0x35873f : 0xc4951f, 0, Y + i * .29, -1.5);
  for (const a of [-6.4, 3.2]) { pintu(g, a, Y, 1.86, 2.1, 2.6, 0x4f8a3f); kotak(g, 2.3, .4, .12, 0x3a2620, a, Y + 2.85, 1.86); } for (const a of [-2.6, 7.4]) jendela(g, a, Y + 1.85, 1.86, 2.7, 1.55);
  for (let i = 0; i < 7; i++) { const a = -W / 2 + .3 + i * (W - .6) / 6; kotak(g, .24, 3.2, .24, HT, a, Y + 1.6, 4.65); if (i < 6 && i !== 1) { kotak(g, (W - .6) / 6, .14, .3, 0x57504a, a + (W - .6) / 12, Y + 1.12, 4.65); kotak(g, (W - .6) / 6, .24, .08, 0x5aa86a, a + (W - .6) / 12, Y + .62, 4.65); } } atapSeng(g, 0, Y + 3.15, .2, W + 1.6, 11, 2.9, -.35, 0xb98a78, HT); lampuTeras(g, W, Y + 2.95, 3.3, Y + .09); tangga(g, -5.6, 5.1, 3, 4, Y, 0xd8cf8c); g.position.set(x, 0, z); return berdinding(g, 2, 3);
}
// gapura papan pengumuman bergaya rumah adat, papannya kosong
function gapura(x, z) { const g = kel(), K = 0xf0cf2a; for (const q of [-1.7, 1.7]) for (const k of [-.35, .35]) batang(g, [q, 0, k], [q, 3, k], .09, K, 8); kotak(g, 3.6, .14, .9, K, 0, .8, 0); kotak(g, 3.6, .14, .9, K, 0, 2.95, 0); kotak(g, 3.1, 1.6, .1, 0xe8edf2, 0, 1.9, 0); kotak(g, 1.4, 1.35, .14, 0x4f7fc4, -.72, 1.9, 0); kotak(g, 1.4, 1.35, .14, 0xf6f7f4, .74, 1.9, 0); for (const q of [-1, 1]) for (let i = 0; i < 6; i++) { const m = kotak(g, 2.7, .1, .24, [0x5cc23f, 0x74d14f, 0x3f9fd6][(i + (q > 0 ? 0 : 1)) % 3], q * 1.05, 3.72, -.72 + i * .29); m.rotation.z = -q * .72; } for (const k of [-.75, .75]) { batang(g, [-.9, 4.9, k], [.35, 3.9, k], .07, K, 6); batang(g, [.9, 4.9, k], [-.35, 3.9, k], .07, K, 6); } g.position.set(x, 0, z); return g; }
const parkiran = (x, z) => { const g = kel(); for (const a of [-4.4, 0, 4.4]) for (const b of [-1.6, 1.6]) batang(g, [a, 0, b], [a + .08, b > 0 ? 2.7 : 3.1, b], .12, 0x857a6b, 6); for (let i = 0; i < 24; i++) kotak(g, .44, i % 2 ? .07 : .11, 4.6, i % 7 === 3 ? 0x9a5a46 : i % 2 ? 0xaab8be : 0x93a3aa, -5.1 + i * .44, 2.98, 0).rotation.x = .12; g.position.set(x, 0, z); return berdinding(g, 2, 3); };

export function areaSekolah() {
  const o = new T.Group(), g = kel(); kotak(g, 116, .4, 82, 0x7a9a4a, 0, -.27, -4); tanah(g, 116, 82, 0, -.05, -4, RUMPUT, warnaHijau, 3.2);
  // halaman rumput kering: tanah terbuka di tengah, rumput hijau di tepi
  tanah(g, 88, 29.6, 0, .015, 9.7, RUMPUT, warnaKering, 1.2, 4); for (let i = 0; i < 230; i++) { const x = acak(-43, 43), z = acak(-2.6, 23.6), tepi = Math.abs(x) > 30 || z > 19 || z < 0; if (Math.abs(x) < 2.2 || (z > -.2 && z < 2.6)) continue; rumputTinggi(g, x, z, !(tepi && i % 3), tepi ? 1 : .62); } for (let i = 0; i < 16; i++) batuAlam(g, acak(-40, 40), i % 2 ? acak(20.5, 23.5) : acak(-2.6, -.8), acak(.45, 1.1), i); for (const [x, z, s] of [[-21.5, 17.4, 1.7], [-15.6, 13.4, 1.2], [40, 12, 1.6], [-41, 10, 1.8], [12.5, 21.6, 1.2]]) batuAlam(g, x, z, s, Math.round(x + 50));
  // jalan setapak semen
  for (const m of [kotak(g, 92, .14, 3, 0xaeaa9f, 0, .04, 26.2), kotak(g, 3.4, .13, 24, 0xb5b1a5, 0, .05, 13), kotak(g, 78, .13, 2, 0xb5b1a5, -2, .05, 1.2)]) m.userData.jalan = 'semen'; for (let i = 0; i < 22; i++) kotak(g, .06, .015, 2.9, 0x8a867c, -44 + i * 4, .12, 26.2);
  // lampu taman dan lampu gapura
  for (const [x, z] of [[-3.4, 22], [3.4, 12], [-18, 9], [19, 10], [-34, 20], [30, 14]]) { batang(g, [x, 0, z], [x, 4.6, z], .08, 0x4a5258, 7); batang(g, [x, 4.6, z], [x + (x > 0 ? -.8 : .8), 4.8, z], .05, 0x4a5258, 5); bohlam(g, bentuk, x + (x > 0 ? -.8 : .8), 4.62, z, { r: .18, pendar: 3.4, lantai: .16, luas: 5 }); } bohlam(g, bentuk, 3.8, 2.75, -1.7, { pendar: 1.8, lantai: .16, luas: 2.6 });
  g.add(gedungA(-29, -8), gedungB(-1, -10), gedungC(28, -8), gapura(3.8, -2.2), parkiran(34, 19));
  // selasar beratap penghubung antargedung
  kotak(g, 5, .2, 2.6, 0x8d8478, 15.4, 1.1, -7.2); for (const a of [13.4, 15.6, 17.4]) for (const b of [-8.4, -6]) kotak(g, .16, 3.1, .16, 0x5d6468, a, 1.55, b); kotak(g, 5.6, .1, 3.8, 0xdde3e5, 15.5, 3.35, -7).rotation.x = .16; for (const y of [1.6, 2.05]) kotak(g, 4.4, .1, .08, 0x8d8478, 15.4, y, -5.95); kotak(g, 2, .16, 2.4, 0xb9b2a2, -16.4, .95, -7.2); kotak(g, 3, .1, 3.6, 0xb0605a, -16.4, 3.6, -7).rotation.x = .14; for (const b of [-8.2, -5.8]) kotak(g, .16, 3.4, .16, 0x5d6468, -16.4, 1.75, b);
  kotak(g, 1.6, 1.1, .08, 0xe9e7dd, 15.2, 1.1, -5.7); // papan kecil, kosong
  // tiang bendera, pohon besar bercabang tiga, bunga
  kotak(g, 2, .5, 2, 0xd9d2c0, -9.5, .2, 8); batang(g, [-9.5, .4, 8], [-9.5, 9.6, 8], .08, 0xeef1f2, 8); kotak(g, 2, .62, .05, 0xd9302c, -8.45, 9.1, 8); kotak(g, 2, .62, .05, 0xffffff, -8.45, 8.48, 8);
  for (const [a, c, s] of [[-18.6, 15, 3.1], [-20.6, 16, 2.6], [-16.9, 14, 2.7]]) { const p = pohon(g, a, c, s); if (p) p.position.y = 0; } daunLebar(g, -21, 16.8, 1.4); semak(g, -16.4, 16.6, 1); semak(g, -20.6, 13.6, .9);
  for (const [a, b] of [[6.6, -2.6], [-3, -3.6], [-5.6, -3.4], [19.6, -1.6], [26, -2], [30, -2.2], [36, -2], [-38, -2]]) kana(g, a, b); nipah(g, 24.4, -1.4, .8); for (let i = 0; i < 16; i++) semak(g, -42 + i * 5.6, 24.2 + (i % 2) * .3, acak(.5, .8));
  // kebun di belakang gedung dan kebun pinang di seberang jalan
  for (let i = 0; i < 16; i++) (i % 4 === 1 ? pisang : nipah)(g, -50 + i * 6.8, -23 - (i % 3) * 3, acak(1.5, 2)); for (let i = 0; i < 10; i++) pohon(g, -46 + i * 10, -29, acak(2.4, 3.2)); for (const q of [-1, 1]) for (let i = 0; i < 6; i++) { pinang(g, q * (47 + (i % 2) * 4), -18 + i * 8, acak(8, 11)); if (i % 2) { const k = kelapa(2.4); k.position.set(q * 52, 0, -14 + i * 7); g.add(k); } }
  for (const [a, b, r] of [[31, 18.6, .2], [33.4, 18.8, .1], [36, 18.6, .25]]) { const m = motor(); m.position.set(a, 0, b); m.rotation.y = r; o.add(m); }
  o.add(gabung(g));
  // siswa berseragam di halaman dan di teras
  const S = { baju: 0xffffff, bawah: 0x1f3f7a, s: .8 }, P = { ...S, rok: 1, kerudung: 0xffffff }; o.userData.siswa = [[-4.6, 5.4, P, .6], [-3.2, 6, S, -.8], [6, 4.6, P, -.5], [7.3, 5.3, P, -1.3], [-24, 3.6, S, .4], [21.8, 3.4, S, -.3], [10.6, 9, S, 2.6], [-1, -5.6, P, 0, 1], [-14, 7, P, .8]].map(([x, z, r, a, y = 0], i) => { const m = buatOrang({ kulit: [0xbd8860, 0xcf9c74, 0xa9744f][i % 3], klip: i % 2 ? 'talk' : 'idle', ...r }); m.position.set(x, y, z); m.rotation.y = a; m.userData.y = y; o.add(m); return m; });
  return o;
}

// ---------- BABAK SEKOLAH: menolong 3 teman, menjumlahkan jawabannya, lalu masuk ke kelas yang benar sebelum bel ----------
const BEL = 120, LARI = 7.2, tulis = (n) => (n < 0 ? '\u2212' + -n : '' + n), I = (a, b) => Math.floor(a + Math.random() * (b - a + 1)), kocok = (a) => a.map((v) => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
// lantai teras [x0, x1, z0, z1, tinggi] dan tangga [x0, x1, z atas, z bawah, tinggi]
const TERAS = [[-40.2, -17.8, -5.7, -3.6, 1.05], [-14.6, 12.6, -7.3, -4.9, 1], [18, 38, -5.6, -3.6, 1.35]], TANGGA = [[-21, -18.6, -3.7, -1.2, 1.05], [-11.9, -9.3, -5, -2.4, 1], [7.3, 9.9, -5, -2.4, 1], [21.2, 23.6, -3.7, -.8, 1.35]];
const PINTU = [{ k: 7, x: -24.7, z: -5.5, y: 1.05 }, { k: 8, x: 8.6, z: -7.1, y: 1 }, { k: 9, x: 31.2, z: -5.4, y: 1.35 }];
const dalam = (r, x, z) => x >= r[0] && x <= r[1] && z >= Math.min(r[2], r[3]) && z <= Math.max(r[2], r[3]);
const PAKGURU = 1.05;   // letak Pak Guru di jalan setapak (sumbu x)
// permukaan jalan setapak semen, supaya sepatu tidak terbenam
const semenS = (x, z) => Math.abs(x) < 1.75 && z > .9 && z < 25.1 ? .115 : z > 24.7 && z < 27.75 && Math.abs(x) < 46 ? .11 : z > .2 && z < 2.2 && x > -41 && x < 37 ? .115 : 0;
const tinggiS = (x, z) => { for (const r of TANGGA) if (dalam(r, x, z)) return Math.min(1, Math.max(0, (r[3] - z) / (r[3] - r[2]))) * r[4]; for (const r of TERAS) if (dalam(r, x, z)) return r[4]; return 0; };
const bisa = (x, z) => [...TANGGA, ...TERAS].some((r) => dalam(r, x, z)) || (Math.abs(x) < 42 && z < 27 && z > (x > 17 && x < 39.5 ? -1.4 : x > -41 && x < -17 ? -1.6 : -3));
const HALANG = [[3.8, -2.2, 2], [-18.6, 15, 1.5], [-9.5, 8, 1.1], [30, 17.4, .5], [34, 17.4, .5], [38.4, 17.4, .5], [31, 18.6, 1.2], [33.4, 18.8, 1.2], [36, 18.6, 1.2]];

// alat = { $, bunyi, kabar, kartu, tutup, bicara, lencana, awan, kam }
export function buatSekolah(alat) {
  const { $, bunyi, kabar, kartu, tutup, bicara, lencana, kam } = alat, adegan = new T.Scene(), kamera = new T.PerspectiveCamera(50, 1, .2, 420), langit = new T.HemisphereLight(0xffffff, 0xb9a888, 1.7), surya = new T.DirectionalLight(0xfff0cf, 2.2), fokus = new T.Vector3();
  adegan.background = new T.Color(0xc9dbe4); adegan.fog = new T.Fog(0xc9dbe4, 60, 190); adegan.add(langit, surya, surya.target); pasangBayangan(surya); const D = [12, 18, 14], debu = buatDebu(adegan); aturTeduh(D);
  const awan = alat.awan.clone(); adegan.add(awan); const area = areaSekolah(); adegan.add(area); const kebun = kel(); for (let i = 0; i < 34; i++) pinang(kebun, -52 + i * 3.2 + acak(-1, 1), 32 + (i % 4) * 4.5, acak(7, 11)); for (let i = 0; i < 20; i++) semak(kebun, -50 + i * 5.2, 31 + (i % 2) * 2, acak(.8, 1.5)); for (let i = 0; i < 26; i++) rumputTinggi(kebun, -50 + i * 4 + acak(-1, 1), 29.4 + acak(0, 1.5), false, 1.4); for (let i = 0; i < 9; i++) batuAlam(kebun, -46 + i * 11.5, 29.6, acak(.7, 1.4), i); kotak(kebun, 130, .3, 40, 0x6f9a45, 0, -.24, 48); tanah(kebun, 130, 40, 0, -.06, 48, RUMPUT, warnaHijau, 3.5); adegan.add(gabung(kebun)); const rumput = buatRumput(alat.R, adegan, { petak: [{ x0: -60, x1: 60, z0: -46, z1: 66 }], y: -.02 });
  const guru = guruBerdiri(); guru.position.set(PAKGURU, .115 + .03, 15.5); guru.userData.klip = 'talk'; adegan.add(guru); const tandaG = lencana('?', '#ffd257'); tandaG.position.set(PAKGURU, 4.7, 15.5); adegan.add(tandaG);
  const papan = PINTU.map((p) => { const s = new T.Sprite(new T.SpriteMaterial({ toneMapped: false, map: papanTeks('Kelas ' + p.k), transparent: true, fog: false })); s.position.set(p.x, p.y + 3.3, p.z + 1.2); s.scale.set(2.9, 1.3, 1); adegan.add(s); return s; });
  const O = (x, z, a, r) => { const m = buatOrang({ baju: 0xffffff, bawah: 0x1f3f7a, s: .84, ...r }); m.position.set(x, semenS(x, z), z); m.rotation.y = a; adegan.add(m); return m; };
  const teman = [
    { nama: 'Siti', x: -14.5, z: 11.5, m: O(-14.5, 11.5, .8, { rok: 1, kerudung: 0xffffff }), t: (a, b) => `Skor kuisku tadi ${tulis(a)}. Lalu aku ${b > 0 ? 'mendapat tambahan' : 'dikurangi'} ${Math.abs(b)} poin. Berapa skorku sekarang?` },
    { nama: 'Budi', x: 28, z: 14.5, m: O(28, 14.5, -.8, { kulit: 0xb57a50 }), t: (a, b) => `Suhu kotak es di kantin ${tulis(a)}\u00b0C, lalu ${b > 0 ? 'naik' : 'turun'} ${Math.abs(b)}\u00b0C. Berapa suhunya sekarang?` },
    { nama: 'Dewi', x: 14.5, z: 4.6, m: O(14.5, 4.6, 0, { rok: 1, kerudung: 0xffffff, kulit: 0xd9a074 }), t: (a, b) => `Aku main lompat bilangan. Aku berdiri di ${tulis(a)}, lalu melompat ${Math.abs(b)} langkah ke ${b > 0 ? 'kanan' : 'kiri'}. Aku sampai di bilangan berapa?` }];
  teman.forEach((w) => { w.s = lencana('!', '#8ff0bd'); w.s.position.set(w.x, 3.7, w.z); adegan.add(w.s); });
  let B = null, atas = false, dekat = null, meriam = null; const orang = [...teman.map((w) => [w.x, w.z, .55]), [PAKGURU, 15.5, .6], ...area.userData.siswa.map((m) => [m.position.x, m.position.z, .5])];
  const jam = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  function hud() { const n = B.jawab.length; $('misiJ').textContent = 'Misi'; $('misiT').textContent = n < 3 ? `Tolong teman bertanda seru: ${n} dari 3` : 'Jumlahkan, lalu masuk ke kelas yang benar'; $('bosN').textContent = n < 3 ? (n ? 'Jawabanmu: ' + B.jawab.map(tulis).join(', ') : 'Cari 3 temanmu') : B.jawab.map((v, i) => (i ? (v < 0 ? ` + (${tulis(v)})` : ` + ${v}`) : tulis(v))).join('') + ' = ?'; $('bos').hidden = false; }
  const jejak = () => B.jawab.map((v, i) => (i ? (v < 0 ? `(${tulis(v)})` : v) : tulis(v))).join(' + ');
  function tanya(w) {
    const { a, b, h } = w.soal, lain = [...new Set([a - b, -h, h + 2, h - 2, h + 1])].filter((v) => v !== h).slice(0, 2);
    kartuSoal(kartu, { judul: w.nama + ' minta tolong', teks: w.t(a, b), pilihan: [h, ...lain], q: qJumlah(a, b, { jenis: b > 0 ? 'jumlah' : 'kurang', tk: w.soal.tk }), keliru: (k) => { bunyi(160, .25, 'sawtooth', 90, .06); if (k < 3) B.salah++; }, usai(belajar) { w.beres = true; w.s.visible = false; B.jawab.push(h); B.koin += 500; tutup(); [523, 659, 784].forEach((f, i) => setTimeout(() => bunyi(f, .2, 'triangle'), i * 80)); kabar(belajar ? 'Sudah dipelajari, jawabannya ' + tulis(h) : 'Tepat, jawabannya ' + tulis(h), B.jawab.length < 3 ? '+Rp500, cari teman berikutnya' : 'Jumlahkan ketiga jawabannya!'); B.riang = 1.4; hud(); label('ingat'); } });
  }
  function masuk(p) {
    if (B.jawab.length < 3) return bicara([['Pak Guru', `Tolong temanmu dulu, Humus. Baru ${B.jawab.length} dari 3.`]]);
    const [a, b, c] = B.jawab, q = B.qKelas ||= { jenis: 'jumlah', judul: jejak() + ' = ?', a, loncat: [b, c].map((v) => ({ n: Math.abs(v), s: Math.sign(v) })), h: B.kelas, bantu: `Mulai dari ${tulis(a)}, lalu tambahkan ${kurung(b)}`, ikuti: `Mulai dari ${tulis(a)}, ${Math.abs(b)} langkah ke ${arah(b)}, lalu ${Math.abs(c)} ke ${arah(c)}. Berhenti di mana?`, jelas: `Jumlahnya ${B.kelas}, jadi kelasmu kelas ${B.kelas}.` };
    if (p.k !== B.kelas) { bunyi(160, .3, 'sawtooth', 80, .07); const k = salah(q, (n) => n === 3 && kabar('Sudah dipelajari', 'Sekarang masuk ke kelas ' + B.kelas)); if (k < 3) { B.salah++; B.sisa -= 8; } if (k === 1) kabar(`Kelas ${p.k} belum tepat`, q.bantu + '. Waktu berkurang 8 detik'); return; } benar(q);
    B.tamat = 1; B.pintu = p; fx('pintu', { v: .7 }); fx('bel', { v: .55, tunda: .5 }); fx('tepuk', { v: .4, tunda: 1.2 }); kabar(B.sisa > 0 ? 'Tepat waktu!' : 'Sampai di kelas!', `${jejak()} = ${p.k}`);
  }
  return {
    adegan, kamera, awan, kapal: { get position() { return { x: B.x, y: 0, z: B.z }; } }, fokus, nama: 'Sekolah', teman, PINTU, bisa, jalanKaki: true, get B() { return B; },
    mulai(humus) {
      B = { x: 0, z: 21, arah: Math.PI, laju: 0, t: 0, langkah: 0, sisa: BEL, jawab: [], koin: 0, salah: 0, riang: 0, tamat: 0, kelas: I(7, 9), y: 0 }; const tj = tingkat('jumlah'), h1 = -I(1, [4, 6, 12][tj - 1]), h2 = I(2, [5, 8, 12][tj - 1]), batas = [6, 12, 25][tj - 1], hs = kocok([h1, h2, B.kelas - h1 - h2]);
      teman.forEach((w, i) => { const h = hs[i]; let a; do a = h < 0 || i !== 1 ? -I(2, batas) : I(-batas, batas); while (a === h || a === 0); w.soal = { a, b: h - a, h, tk: tj }; w.beres = false; w.s.visible = true; });
      adegan.add(humus.akar); humus.akar.visible = true; humus.akar.rotation.set(0, Math.PI, 0); meriam = humus.meriam; if (meriam) meriam.visible = false; kam.yaw = Math.PI; kam.miring = 1; dekat = null; $('aksiB').hidden = true; kamera.position.set(0, 5, 29); $('nyawa').style.transform = 'scaleX(1)'; $('bosT').textContent = 'Bel berbunyi 2:00 lagi'; $('bosBar').style.transform = 'scaleX(1)'; hud();
    },
    selesai() { if (meriam) meriam.visible = true; $('aksiB').hidden = true; dekat = null; },
    pandangan() { atas = !atas; return atas; },
    malam(m) { nyalakan(m); aturCahaya(alat.R, m, { adegan, langit, surya, awan }); },
    aksi() { if (!dekat || B.tamat) return; bunyi(520, .08); if (dekat.k) masuk(dekat); else if (dekat === guru) bicara([['Pak Guru', B.jawab.length < 3 ? 'Temanmu ada di dekat pohon besar, di parkiran motor, dan di jalan setapak. Lihat tanda serunya di peta.' : `Jumlahkan satu per satu: ${jejak()}. Bilangan negatif artinya mundur di garis bilangan.`]]); else tanya(dekat); },
    langkah(dt, sx, sy, humus) {
      B.t += dt; const l0 = B.sisa; if (!B.tamat) B.sisa -= dt; if (l0 > 30 && B.sisa <= 30) kabar('30 detik lagi!', 'Bel hampir berbunyi'); if (l0 > 0 && B.sisa <= 0) { fx('bel', { v: .8 }); kabar('Teng teng teng!', 'Bel berbunyi, cepat masuk kelas'); }
      const q = Math.max(0, B.sisa); $('bosBar').style.transform = `scaleX(${q / BEL})`; $('bosT').textContent = q ? 'Bel berbunyi ' + jam(Math.ceil(q)) + ' lagi' : 'Bel sudah berbunyi'; $('nyawaT').textContent = 'Kelas ' + '?';
      let x = 0, z = 0; const y = kam.yaw, n = Math.min(1, Math.hypot(sx, sy)); if (!B.tamat && n > .12) { x = Math.sin(y) * sy - Math.cos(y) * sx; z = Math.cos(y) * sy + Math.sin(y) * sx; }
      if (B.tamat) { B.akhir = (B.akhir || 0) + dt; x = B.pintu.x - B.x; z = B.pintu.z - B.z; const d = Math.hypot(x, z); if (d < .25) x = z = 0; else { x /= d * 2; z /= d * 2; } }
      const m = Math.hypot(x, z); B.laju += ((m > .1 ? Math.min(1, m) : 0) - B.laju) * Math.min(1, dt * 12);
      if (m > .1) { const nx = B.x + x * LARI * dt, nz = B.z + z * LARI * dt; if (bisa(nx, nz)) { B.x = nx; B.z = nz; } else if (bisa(nx, B.z)) B.x = nx; else if (bisa(B.x, nz)) B.z = nz; const a = Math.atan2(x, z); let d = ((a - B.arah + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; B.arah += d * Math.min(1, dt * 12); if (kam.diam <= 0) { d = ((B.arah - kam.yaw + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; if (Math.abs(d) < 2.3) kam.yaw += d * Math.min(1, dt * 1.4); } }
      if (!B.tamat && tinggiS(B.x, B.z) < .01) for (const [a, b, r] of [...HALANG, ...orang]) { const d = Math.hypot(B.x - a, B.z - b); if (d < r + .4 && d > .001) { B.x = a + (B.x - a) / d * (r + .4); B.z = b + (B.z - b) / d * (r + .4); } }
      B.y += (Math.max(tinggiS(B.x, B.z), semenS(B.x, B.z)) - B.y) * Math.min(1, dt * 14); B.langkah += dt * 11.5 * B.laju; B.riang = Math.max(0, B.riang - dt); const h = humus.akar; h.position.set(B.x, B.y, B.z); h.rotation.y = B.tamat && B.laju < .1 ? 0 : B.arah; debu.lari(B.x, B.y, B.z, B.arah, B.langkah, B.laju, Math.abs(B.x) < 1.8 || B.y > .3 ? 0xcfc6b2 : 0xc9a469); kaki(B.langkah, B.laju, tinggiS(B.x, B.z) > .3 || (Math.abs(B.x) < 1.8 && B.z > 1 && B.z < 25) || (B.z > .1 && B.z < 2.3) || B.z > 24.6 ? 'semen' : 'rumput'); humus.gerak(dt, { laju: B.laju, langkah: B.langkah, bidik: 0, t: B.t, luka: false, riang: B.riang > 0 || B.tamat }); if (B.riang > 0) h.position.y += Math.abs(Math.sin(B.riang * 7)) * .35; kam.diam = Math.max(0, kam.diam - dt);
      teman.forEach((w, i) => { w.s.position.y = 3.7 + Math.sin(B.t * 3 + i) * .15; const d = Math.hypot(B.x - w.x, B.z - w.z); if (d < 7) w.m.rotation.y = Math.atan2(B.x - w.x, B.z - w.z); w.m.position.y = w.beres ? Math.abs(Math.sin(B.t * 5 + i)) * .14 : 0; }); area.userData.siswa.forEach((o, i) => (o.position.y = o.userData.y));
      { const d = Math.hypot(B.x - PAKGURU, B.z - 15.5); if (d < 9) guru.rotation.y = Math.atan2(B.x - PAKGURU, B.z - 15.5); guru.userData.tunduk = d < 9 ? Math.min(.52, Math.max(.1, 1.3 * Math.atan2(.36 * 1.66, Math.max(.9, d)))) : 0; tandaG.visible = d > 2; }
      let p = null, t = ''; if (!B.tamat) { const w = teman.find((w) => !w.beres && Math.hypot(B.x - w.x, B.z - w.z) < 3), k = PINTU.find((k) => Math.hypot(B.x - k.x, B.z - k.z) < 1.9); if (k) { p = k; t = 'Masuk kelas ' + k.k; } else if (w) { p = w; t = 'Tolong ' + w.nama; } else if (Math.hypot(B.x - PAKGURU, B.z - 15.5) < 2.8) { p = guru; t = 'Tanya Pak Guru'; } }
      if (p !== dekat || (p && $('aksiB').textContent !== t)) { dekat = p; $('aksiB').hidden = !p; $('aksiB').textContent = t; }
      if (B.tamat === 1 && B.akhir > .9) { B.tamat = 2; return 'tiba'; }
    },
    gambar(dt, w, h) {
      const tegak = w < h, j = tegak ? 1.35 : 1, y = kam.yaw, r = (atas ? 13 : 7.8) * j, t = (atas ? 13 : 1.2 + 3 * kam.miring) * j; kamera.aspect = w / h; kamera.fov = tegak ? 58 : 50; kamera.updateProjectionMatrix(); fokus.set(B.x, B.y + 1.5, B.z);
      if (B.tamat) kamera.position.lerp(new T.Vector3(B.x + 2.5, B.y + 2.6, B.z + 7.5), Math.min(1, dt * 2.4)); else kamera.position.lerp(new T.Vector3(B.x - Math.sin(y) * r, B.y + t, B.z - Math.cos(y) * r), Math.min(1, dt * 9)); kamera.lookAt(B.x + (B.tamat ? 0 : Math.sin(y) * (atas ? 0 : 3)), B.y + 1.9, B.z + (B.tamat ? 0 : Math.cos(y) * (atas ? 0 : 3)));
      ikutSurya(surya, B.x, B.y || 0, B.z, D); debu.maju(dt); rumput.ikut(B.x, B.z, kam.yaw); awan.position.set(kamera.position.x, -12, kamera.position.z);
    },
    peta(P) {
      const k = 2.35, q = (x, z) => [108 + x * k, 74 + z * k], kt = (x0, x1, z0, z1, c) => { const [a, b] = q(x0, z0); P.fillStyle = c; P.fillRect(a, b, (x1 - x0) * k, (z1 - z0) * k); }; P.fillStyle = '#7a9a4a'; P.fillRect(0, 0, 216, 216); kt(-44, 44, -3, 24, '#b0a06a'); kt(-46, 46, 24.7, 27.7, '#aeaa9f'); kt(-1.7, 1.7, 1, 25, '#c9c5ba'); kt(-41, 37, .2, 2.2, '#c9c5ba'); kt(-41, -17, -13, -3.4, '#5fc7a4'); kt(-15, 13, -16, -4.7, '#b04a4c'); kt(17, 39, -13.5, -3.2, '#3f9a4a');
      P.textAlign = 'center'; const cap = (x, z, t, c) => { const [a, b] = q(x, z); P.fillStyle = '#012858'; P.beginPath(); P.arc(a, b, 12, 0, 7); P.fill(); P.fillStyle = c; P.beginPath(); P.arc(a, b, 9.5, 0, 7); P.fill(); P.fillStyle = '#012858'; P.font = "800 16px 'Baloo 2',system-ui"; P.fillText(t, a, b + 6); }; PINTU.forEach((p) => cap(p.x, p.z - 3, p.k, '#c3e6ff')); teman.forEach((w) => w.beres || cap(w.x, w.z, '!', '#8ff0bd')); cap(PAKGURU, 15.5, '?', '#ffd257');
      const [a, b] = q(B.x, B.z); P.save(); P.translate(a, b); P.rotate(Math.PI - B.arah); P.fillStyle = '#ff5a3c'; P.strokeStyle = '#fff'; P.lineWidth = 3; P.beginPath(); P.moveTo(0, -12); P.lineTo(8, 8); P.lineTo(-8, 8); P.closePath(); P.stroke(); P.fill(); P.restore();
    }
  };
}
