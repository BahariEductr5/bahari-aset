// MUTU OTOMATIS: memantau bingkai per detik, menurunkan ketajaman layar dan bayangan setingkat demi setingkat hanya bila HP benar-benar kewalahan.
import * as T from 'three';

// r: ketajaman layar paling tinggi, p: ukuran peta bayangan, n: bayangan digambar ulang tiap n bingkai (0 = bayangan dipudarkan), efek: 2 lengkap, 1 ringan, 0 tanpa
const TINGKAT = [{ r: 1.75, p: 1024, n: 1, efek: 2 }, { r: 1.5, p: 1024, n: 2, efek: 1 }, { r: 1.25, p: 512, n: 2, efek: 1 }, { r: 1, p: 512, n: 3, efek: 0 }, { r: .85, p: 512, n: 0, efek: 0 }];
const ANJLOK = 28, LANCAR = 54, SABAR = 3, JEDA = 5, NAIK = 40;   // bps dianggap berat, bps dianggap longgar, berapa detik berat sebelum turun, jeda sesudah berubah, detik longgar sebelum mencoba naik
// layar besar yang disentuh (PID di kelas): mutu tetap tinggi, tidak pernah diturunkan
export const KELAS = matchMedia('(pointer: coarse)').matches && Math.max(screen.width, screen.height) >= 1500 && Math.min(screen.width, screen.height) >= 800;
// HP dengan memori 4 GB ke bawah mulai dari tingkat kedua: pendar dimatikan, rumput lebih jarang. naik sendiri bila ternyata lancar
export const mutu = { lv: !KELAS && navigator.deviceMemory <= 4 ? 1 : 0, get efek() { return TINGKAT[this.lv].efek; }, rasio: () => Math.min(devicePixelRatio || 1, TINGKAT[mutu.lv].r), paksa(n) { ubah(n); terkunci = 99; dikunci = true; } };
let R, kabari, dikunci = false, terkunci = 0, berat = 0, longgar = 0, tunggu = JEDA, sejakTurun = 1e9, barusNaik = 1e9, n = 0, jam = 0, lalu = 0, ke = 0, terakhir = null;
const KUNCI = 'penjaga-angka-mutu', catatan = {}; let tersimpan = {}; try { tersimpan = JSON.parse(localStorage.getItem('penjaga-angka-lancar')) || {}; const m = JSON.parse(localStorage.getItem(KUNCI)); if (m && !KELAS && Date.now() - m.t < 6048e5) mutu.lv = Math.min(TINGKAT.length - 1, Math.max(0, m.lv | 0)); } catch { }
export function pasangMutu(r, f) { R = r; kabari = f; R.shadowMap.autoUpdate = false; }
function ubah(v) { mutu.lv = v; tunggu = JEDA; berat = longgar = 0; kabari(); terakhir = null; try { localStorage.setItem(KUNCI, JSON.stringify({ lv: v, t: Date.now() })); } catch { } }

// dipanggil sebelum menggambar satu adegan: bayangan digambar ulang sesuai tingkatnya, tanpa menyusun ulang bahan
export function aturBayangan(adegan) {
  const t = TINGKAT[mutu.lv], L = adegan.userData.berbayang ||= (() => { const a = []; adegan.traverse((o) => o.isDirectionalLight && o.castShadow && a.push(o)); return a; })();
  if (terakhir !== adegan) for (const l of L) { l.shadow.intensity = t.n ? 1 : 0; if (l.shadow.mapSize.x !== t.p) { l.shadow.mapSize.set(t.p, t.p); l.shadow.map && l.shadow.map.dispose(); l.shadow.map = null; } }
  R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = terakhir !== adegan || (t.n > 0 && ++ke % t.n === 0); terakhir = adegan;
}
// dipanggil tiap bingkai saat bermain
export function pantau(w, main, tempat) {
  const d = w - lalu; lalu = w; if (!main || document.hidden || d <= 0 || d > 3000) { n = jam = berat = 0; return; }
  const c = catatan[tempat] ||= { n: 0, t: 0, j: 0, a: w }; c.n++; c.t += d; if (d > c.j) c.j = d; n++; jam += d; if (jam < 1000) return;
  const bps = n * 1000 / jam; n = jam = 0; tunggu--; sejakTurun++; barusNaik++; if (c.n > 90 && c.t > 5000) simpanCatatan(tempat, c); if (KELAS || dikunci || tunggu > 0) return;
  berat = bps < ANJLOK ? berat + 1 : 0; longgar = bps > LANCAR ? longgar + 1 : 0;
  if (berat >= SABAR && mutu.lv < TINGKAT.length - 1) { if (barusNaik < 25) terkunci = 99; sejakTurun = 0; ubah(mutu.lv + 1); }
  else if (longgar >= NAIK && mutu.lv > 0 && !terkunci && sejakTurun > 60) { barusNaik = 0; ubah(mutu.lv - 1); }
}
const simpanCatatan = (k, c) => { tersimpan[k] = [Math.round(c.n * 1000 / c.t), Math.round(c.j), mutu.lv]; try { localStorage.setItem('penjaga-angka-lancar', JSON.stringify(tersimpan)); } catch { } };
export const kelancaran = () => tersimpan;   // { tempat: [bingkai per detik, jeda terpanjang (ms), tingkat mutu] }

// siapkan satu adegan sebelum pemain tiba: bahan disusun, tekstur dan model dikirim ke kartu gambar, bayangan digambar sekali, semuanya di balik layar pemuat
export async function hangatkan(adegan, kamera) {
  const ubahan = [], berlampu = new Set(); adegan.traverse((o) => { if (o.isLight) for (let p = o; p; p = p.parent) berlampu.add(p); });
  const tampak = () => adegan.traverse((o) => { if (o.isMesh || o.isSprite || o.isPoints || o.isLine) { ubahan.push([o, 'frustumCulled', o.frustumCulled]); o.frustumCulled = false; } if (!o.visible && !berlampu.has(o)) { ubahan.push([o, 'visible', false]); o.visible = true; } }), balik = () => { for (const [o, k, v] of ubahan.splice(0).reverse()) o[k] = v; };
  adegan.updateMatrixWorld(true); try { await Promise.race([R.compileAsync(adegan, kamera), new Promise((y) => setTimeout(y, 6000))]); } catch { }
  const u = R.getViewport(new T.Vector4()), otomatis = R.shadowMap.autoUpdate; tampak(); R.shadowMap.needsUpdate = true; R.setViewport(0, 0, 4, 4); try { R.render(adegan, kamera); } catch (e) { console.warn(e); } R.setViewport(u); R.shadowMap.autoUpdate = otomatis; balik(); terakhir = null; await new Promise((y) => setTimeout(y, 0));
}
