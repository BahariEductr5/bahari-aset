// SUARA: suasana siang dan malam tiap tempat, mesin mengikuti laju, langkah kaki, dan bunyi benda. Rekaman gratis (CC0, domain publik, dan Pixabay).
import { ambil } from './simpan.js';
const PANJANG = {"burung": 24.5, "serangga": 6.584626, "angin": 13.339955, "air": 20.5, "ombak": 27.5, "jeram": 18.5, "jangkrik": 24.5, "kodok": 23.5, "malamdesa": 22.5, "orang": 20.5, "anak": 18.421882, "ayam": 22.3, "goreng": 10.5, "motor1": 4.0, "motor2": 4.0, "motor3": 4.0, "boat1": 3.221769, "boat2": 2.824558, "truk": 4.8};   // panjang putaran tiap suara yang berulang, detik
const SEKALI = ['semen0', 'semen1', 'semen2', 'rumput0', 'rumput1', 'rumput2', 'langkahair0', 'langkahair1', 'langkahair2', 'lumpur0', 'lumpur1', 'lumpur2', 'ciprat0', 'ciprat1', 'ciprat2', 'papan0', 'papan1', 'tabrak', 'kokok', 'kaget', 'anjing', 'burunghantu', 'bel', 'klakson', 'koin', 'tepuk', 'gelembung', 'pintu', 'robot0', 'robot1', 'klik', 'drumband'];
// keras-pelan suasana: [siang, malam]
export const SUASANA = {
  alun: { orang: [.34, .16], anak: [.3, .08], burung: [.42, 0], angin: [.14, .12], jangkrik: [0, .4], malamdesa: [0, .32] },
  wfc: { ombak: [.6, .62], air: [.14, .18], angin: [.16, .14], orang: [.3, .1], anak: [.2, 0], burung: [.42, 0], jangkrik: [0, .42], malamdesa: [0, .3] },
  sungai: { air: [.25, .25], burung: [.6, 0], serangga: [.3, 0], angin: [.16, .12], jangkrik: [0, .5], kodok: [0, .55] },
  jalan: { burung: [.5, 0], ayam: [.32, 0], serangga: [.22, 0], angin: [.2, .16], jangkrik: [0, .55], kodok: [0, .42], malamdesa: [0, .16] },
  sekolah: { anak: [.4, 0], burung: [.45, 0], angin: [.2, .16], jangkrik: [0, .5], malamdesa: [0, .34] },
};
// bunyi sesekali: [nama, siang, malam, jeda paling cepat, tambahan acak, keras]
const SESEKALI = { alun: [['kokok', 1, 0, 20, 30, .1], ['anjing', 0, 1, 14, 24, .12], ['burunghantu', 0, 1, 18, 26, .14]], wfc: [['anjing', 0, 1, 16, 26, .1]], sungai: [['burunghantu', 0, 1, 12, 18, .3]], jalan: [['kokok', 1, 0, 9, 16, .34], ['anjing', 0, 1, 11, 18, .2], ['burunghantu', 0, 1, 14, 20, .26]], sekolah: [['kokok', 1, 0, 18, 26, .16], ['anjing', 0, 1, 16, 24, .13], ['burunghantu', 0, 1, 15, 22, .22]] };

let ac = null, induk, keluarLagu = null, busSuasana, busMesin, busFx, bisu = false, kini = {}, jam = {}, tempat = '', malam = false, langkahKe = 0, gigi = 0, rpm = .3, zPapan = 0, tLumpur = 0; const isi = {}, antre = {};
const PAD = .15, halus = (p, v, t = .25) => p.setTargetAtTime(v, ac.currentTime, t), acak = (a, b) => a + Math.random() * (b - a);
async function muat(n) { if (isi[n]) return isi[n]; return (antre[n] ||= ambil(`suara/${n}.mp3`).then((b) => new Promise((y, t) => ac.decodeAudioData(b, y, t))).then((b) => (isi[n] = b)).catch(() => null)); }
export function bangunkan() { // dipanggil dari sentuhan pertama karena browser melarang suara sebelum disentuh
  if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); induk = ac.createGain(); induk.gain.value = bisu ? 0 : 1; const k = ac.createDynamicsCompressor(); k.threshold.value = -12; k.ratio.value = 5; k.attack.value = .004; k.release.value = .18; induk.connect(k).connect(ac.destination); [busSuasana, busMesin, busFx] = [1.9, 1.25, 1.25].map((v) => { const g = ac.createGain(); g.gain.value = v; g.connect(induk); return g; }); for (const n of SEKALI) muat(n); document.addEventListener('visibilitychange', () => (document.hidden ? ac.suspend() : ac.resume())); }
  if (ac.state !== 'running' && !document.hidden) ac.resume();
}
for (const e of ['pointerdown', 'pointerup', 'keydown', 'touchend']) addEventListener(e, bangunkan, { passive: true });
export function aturBisu(b) { bisu = b; if (ac) halus(induk.gain, b ? 0 : 1, .05); if (keluarLagu) halus(keluarLagu.gain, b ? 0 : 1, .05); }
// jalan keluar khusus lagu (lagu.js): tidak lewat perata suara, jadi mesin dan klakson tidak ikut tertekan. tombol Bisu tetap berlaku
// mesin motor dan suasana sekitar direndahkan selama lagu berputar, supaya lagunya terdengar di pengeras suara HP
let redamM = 1, tujuM = 1; export const redamMesin = (v) => { tujuM = v; };
export function jalurLagu() { bangunkan(); if (!ac) return null; if (!keluarLagu) { keluarLagu = ac.createGain(); keluarLagu.gain.value = bisu ? 0 : 1; keluarLagu.connect(ac.destination); } return { ac, keluar: keluarLagu }; }
export const dengar = { fx: null };   // lagu.js mendengarkan bunyi klakson dan tabrakan

// ---------- suara berulang ----------
function gelung(n, bus = busSuasana, saring) { // satu suara yang terus berputar, mulai dari senyap
  if (kini[n]) return kini[n]; const o = (kini[n] = { v: 0, r: 1, g: ac.createGain(), f: null, p: ac.createStereoPanner ? ac.createStereoPanner() : null }); o.g.gain.value = 0; let ujung = o.g; if (saring) { o.f = ac.createBiquadFilter(); o.f.type = 'lowpass'; o.f.frequency.value = saring; ujung.connect(o.f); ujung = o.f; if (bus === busMesin && n !== 'jeram') { const e = ac.createBiquadFilter(); e.type = 'peaking'; e.frequency.value = 900; e.Q.value = .7; e.gain.value = 9; ujung.connect(e); ujung = e; } } if (o.p) { ujung.connect(o.p); ujung = o.p; } ujung.connect(bus);
  muat(n).then((b) => { if (!b) return; const s = (o.s = ac.createBufferSource()); s.buffer = b; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + PANJANG[n]; s.playbackRate.value = o.r; s.connect(o.g); s.start(0, PAD + Math.random() * PANJANG[n] * .9); }); return o;
}
const setel = (n, v, r, t = .5, bus, saring) => { if (!kini[n] && v < .004) return; const o = gelung(n, bus, saring); if (Math.abs(o.v - v) > .003) { o.v = v; halus(o.g.gain, v, t); } if (r && Math.abs(o.r - r) > .002) { o.r = r; o.s && halus(o.s.playbackRate, r, .06); } return o; };

// ---------- bunyi sekali ----------
export function fx(n, { v = 1, r = 1, pan = 0, tunda = 0, jauh = 0 } = {}) {
  if (!ac || bisu || ac.state !== 'running') return; const b = isi[n]; if (!b) { muat(n); return; } dengar.fx && dengar.fx(n); const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = r; g.gain.value = v; let u = s; if (jauh) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = jauh; u.connect(f); u = f; } u.connect(g); u = g; if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); u.connect(p); u = p; } u.connect(busFx); s.start(ac.currentTime + tunda);
}
export const salahSatu = (n, k, o = {}) => fx(n + Math.floor(Math.random() * k), { r: acak(.92, 1.08), ...o });
export const drumband = () => fx('drumband', { v: .75 });
// nada buatan untuk tanda benar, salah, dan tombol
export function nada(f, d = .12, jenis = 'sine', f2 = f, v = .12) { if (bisu) return; bangunkan(); if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = jenis; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(busFx); o.start(t); o.stop(t + d); }
// langkah kaki: satu bunyi tiap kali kaki menapak
export function kaki(langkah, laju, lantai = 'semen') { const k = Math.floor(langkah / Math.PI + .25); if (k === langkahKe) return; langkahKe = k; if (laju > .15) salahSatu(lantai, 3, { v: (lantai === 'semen' ? .3 : .42) * (.6 + laju * .4), pan: k % 2 ? .12 : -.12 }); }

// ---------- diatur tiap gambar ----------
export function tikSuara(dt, k) { // k = { tempat, malam, senyap, laju, main, goreng, mobil..., lihat game.js }
  if (!ac || ac.state !== 'running') return; redamM += (tujuM - redamM) * Math.min(1, dt * 2.5); const redam = (k.senyap ? .35 : 1) * (redamM * .7 + .3), m = k.malam ? 1 : 0, L = SUASANA[k.tempat]; if (tempat !== k.tempat || malam !== k.malam) { tempat = k.tempat; malam = k.malam; jam = {}; }
  for (const n in PANJANG) if (n in SUASANA_SEMUA) setel(n, L[n] ? L[n][m] * redam * (k.gelap && n === 'orang' ? 0 : 1) : 0, 0, .9);
  for (const [n, s, d, j0, j1, v] of SESEKALI[k.tempat]) { if (!(m ? d : s)) continue; jam[n] ??= acak(3, j0); if ((jam[n] -= dt) < 0) { jam[n] = j0 + Math.random() * j1; fx(n, { v: v * acak(.7, 1.1), pan: acak(-.8, .8), r: acak(.94, 1.06), jauh: acak(1800, 4200) }); } }
  setel('goreng', k.goreng ? k.goreng * .5 : 0, 0, .3);
  // motor bebek: putaran mesin naik lalu turun saat ganti gigi
  { let a = 0, b = 0, c = 0, f = 8; if (k.motor) { const v = k.laju, G = [0, 5.5, 10, 15, 30]; let g = 1; while (g < 4 && v > G[g]) g++; const t = (v - G[g - 1]) / (G[g] - G[g - 1]), mau = v < .6 ? .1 : .34 + Math.min(1, t) * .5 + (k.gas || 0) * .1; rpm += (mau - rpm) * Math.min(1, dt * (g !== gigi ? 12 : 5)); if (g !== gigi) gigi = g; f = 8.8 + rpm * 21; const u = Math.log(f / 8.3) / Math.log(29.2 / 8.3) * 2, kr = .34 + rpm * .3; a = Math.max(0, 1 - u) * kr; b = Math.max(0, 1 - Math.abs(u - 1)) * kr; c = Math.max(0, u - 1) * kr; }
    a *= redamM; b *= redamM; c *= redamM;
    setel('motor1', a, f / 8.3 * 1.18, .06, busMesin, 3200); setel('motor2', b, f / 16.5 * 1.18, .06, busMesin, 3600); setel('motor3', c, f / 29.2 * 1.18, .06, busMesin, 4200); }
  // speed boat: dua lapis mesin dan deru air mengikuti laju
  { const v = k.kapal ? Math.min(1, k.laju / 20) : 0; setel('boat1', k.kapal ? .5 * (1 - v * .6) : 0, .82 + v * .5, .1, busMesin, 2600); setel('boat2', v * .55, .7 + v * .5, .1, busMesin, 3400); setel('jeram', k.kapal ? v * v * .55 : 0, .85 + v * .3, .25, busMesin); }
  { const o = setel('truk', k.truk ? k.truk.v * .9 : 0, k.truk ? k.truk.r : 1, .12, busMesin, 1700); if (o && o.p && k.truk) halus(o.p.pan, k.truk.pan, .1); }
  if (k.kayu && k.main && Math.abs(k.z - zPapan) > 1.25) { zPapan = k.z; fx(Math.random() < .5 ? 'papan0' : 'papan1', { v: Math.min(.5, .12 + k.laju * .025), r: acak(.62, .85) }); }
  if (k.becek && k.main && k.laju > 4 && (tLumpur -= dt) < 0) { tLumpur = acak(.16, .42); salahSatu('langkahair', 3, { v: acak(.08, .2), r: acak(.7, 1), pan: acak(-.3, .3) }); }
}
const SUASANA_SEMUA = {}; for (const t in SUASANA) for (const n in SUASANA[t]) SUASANA_SEMUA[n] = 1;
export const keadaan = () => ({ ac: ac?.state, ada: Object.keys(isi).length, jalan: Object.fromEntries(Object.entries(kini).map(([n, o]) => [n, +o.v.toFixed(2)])) });
