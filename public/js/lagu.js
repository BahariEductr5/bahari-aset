// PEMUTAR LAGU di babak motor: suara, kartu mini, dan tampilan "Sedang diputar". Daftar lagunya ada di daftar-lagu.js.
// Lagu dialirkan dari simpanan di perangkat, tidak dibongkar sekaligus ke memori (satu lagu 3 menit bisa memakan 66 MB bila dibongkar).
import { ambil } from './simpan.js';
import { DAFTAR } from './daftar-berkas.js';
import { LAGU } from './daftar-lagu.js';
import { jalurLagu, dengar, redamMesin } from './suara.js';
import { saatTenang, PUDAR } from './notifikasi.js';

const VOLUME = .55, REDUP = .34, MESIN = .36, RENDAH = .45, TENGAH = 1.7, NAIK = 1, TAMPIL = 5, KUNCI = 'penjaga-angka-lagu';   // keras lagu, kali berapa saat diredupkan, keras mesin selama lagu berputar, detik naik halus, detik kartu terbuka
const $ = (i) => document.getElementById(i), dua = (n) => String(n).padStart(2, '0'), jam = (t) => { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + dua(t % 60); };
let ingat = { jeda: false, suka: {} }; try { ingat = { ...ingat, ...JSON.parse(localStorage.getItem(KUNCI) || '{}') }; } catch { }
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(ingat)); } catch { } };

// ---------- suara ----------
const au = new Audio(); au.preload = 'auto'; let ac = null, gNaik = null, gKeras = null, ke = 0, termuat = -1, aktif = false, giliran = 0, redupSampai = 0, keras = -1, tahan = false, henti = 0;
const lagu = () => LAGU[ke], alamatKe = {}, kini = () => performance.now() / 1000;
// alamat satu berkas dari simpanan perangkat. berkas yang belum terdaftar diambil langsung dari game
const alamat = (p) => (alamatKe[p] ||= DAFTAR[p] ? ambil(p).then((b) => URL.createObjectURL(new Blob([b], { type: p.endsWith('.mp3') ? 'audio/mpeg' : 'image/jpeg' }))).catch(() => { delete alamatKe[p]; return p; }) : Promise.resolve(p));
// unduh lagu dan sampul lebih dulu, dipanggil sebelum babak motor
export const siapkanLagu = () => { for (const l of LAGU) { alamat(l.sampul); alamat(l.berkas); } };
const mulai = () => { const d = au.duration || 0; return d && lagu().mulaiDetik > d - 5 ? 0 : lagu().mulaiDetik; }, panjang = () => Math.max(0, (au.duration || 0) - mulai()), lewat = () => Math.min(panjang(), Math.max(0, au.currentTime - mulai()));
async function muat() { // pasang lagu yang dipilih
  if (termuat === ke) return; const n = ke, a = await alamat(LAGU[n].berkas); if (n !== ke || termuat === n) return; au.src = a; termuat = n; if (au.readyState < 1) await new Promise((y) => { const f = () => { au.removeEventListener('loadedmetadata', f); au.removeEventListener('error', f); y(); }; au.addEventListener('loadedmetadata', f); au.addEventListener('error', f); });
}
// dentum rendah lagu (di bawah 200 Hz) ditahan, nada tengahnya dinaikkan, supaya nyanyiannya terdengar di pengeras suara HP yang kecil. berkas lagunya sendiri tidak diubah
function warnai(asal) {
  const saring = (jenis) => { const a = ac.createBiquadFilter(), b = ac.createBiquadFilter(); a.type = b.type = jenis; a.frequency.value = b.frequency.value = 200; a.Q.value = b.Q.value = -3; a.connect(b); return [a, b]; }, tahanan = (batas, kali, lepas) => { const k = ac.createDynamicsCompressor(); k.threshold.value = batas; k.knee.value = 4; k.ratio.value = kali; k.attack.value = .004; k.release.value = lepas; return k; };
  const [r0, r1] = saring('lowpass'), [t0, t1] = saring('highpass'), kr = ac.createGain(), kt = ac.createGain(), akhir = tahanan(-7, 14, .12); kr.gain.value = RENDAH; kt.gain.value = TENGAH; asal.connect(r0); asal.connect(t0); r1.connect(tahanan(-20, 5, .2)).connect(kr).connect(akhir); t1.connect(kt).connect(akhir); return akhir;
}
function sambung() { if (ac) return; const j = jalurLagu(); if (!j) return; ac = j.ac; au.volume = 1; gNaik = ac.createGain(); gKeras = ac.createGain(); gNaik.gain.value = 0; gKeras.gain.value = VOLUME; warnai(ac.createMediaElementSource(au)).connect(gNaik).connect(gKeras).connect(j.keluar); }
const landai = (v, d) => { if (!ac) return; const g = gNaik.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + d); };
async function putar(awal) { // awal = mulai lagi dari mulaiDetik
  const no = ++giliran; clearTimeout(henti); await muat(); if (no !== giliran || !aktif || ingat.jeda || !lagu()) return; sambung(); if (ac) { gNaik.gain.cancelScheduledValues(ac.currentTime); gNaik.gain.value = 0; } else au.volume = VOLUME;
  if (awal || au.currentTime < mulai() - .3 || au.ended) au.currentTime = mulai(); try { await au.play(); if (no !== giliran) return; tahan = false; landai(1, awal ? NAIK : .3); kabari(); } catch { tahan = true; } if (no === giliran) masukKartu();   // ditolak browser: dicoba lagi pada sentuhan berikutnya
}
function diam(d = .2) { const no = ++giliran; landai(0, d); clearTimeout(henti); henti = setTimeout(() => no === giliran && au.pause(), ac ? d * 1000 + 40 : 0); }
au.addEventListener('ended', () => aktif && !ingat.jeda && putar(true));
// volume turun sebentar lalu naik halus
const redupkan = (d) => { redupSampai = Math.max(redupSampai, kini() + d); };
dengar.fx = (n) => { if (!aktif) return; if (n === 'klakson') redupkan(1.5); else if (n === 'tabrak') redupkan(1.1); };
for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(e, () => aktif && tahan && !ingat.jeda && putar(!au.currentTime || lewat() < .5), { passive: true });
document.addEventListener('visibilitychange', () => { if (!aktif || ingat.jeda) return; document.hidden ? (++giliran, clearTimeout(henti), au.pause()) : putar(false); });
// judul di pemberitahuan HP
function kabari() { try { const m = navigator.mediaSession; if (!m) return; if (!aktif) { m.metadata = null; m.playbackState = 'none'; return; } m.metadata = new MediaMetadata({ title: lagu().judul, artist: lagu().pencipta }); m.playbackState = ingat.jeda ? 'paused' : 'playing'; for (const [k, f] of [['play', () => jedaPutar(false)], ['pause', () => jedaPutar(true)], ['nexttrack', berikut]]) m.setActionHandler(k, f); } catch { } }

// ---------- tombol ----------
function jedaPutar(j = !ingat.jeda) { ingat.jeda = j; simpan(); if (aktif) j ? diam() : putar(!au.currentTime || lewat() < .5); rupa(); kabari(); }
function berikut() { ke = (ke + 1) % LAGU.length; ingat.jeda = false; simpan(); isiKartu(); putar(true); rupa(); }   // bila lagunya hanya satu, lagu itu diulang
function suka() { const k = lagu().berkas; ingat.suka[k] ? delete ingat.suka[k] : (ingat.suka[k] = 1); simpan(); rupa(); }
let menggeser = false; const geser = (selesai) => { const v = +$('lgG').value / 1000; $('lgW').textContent = jam(v * panjang()); $('lgG').style.setProperty('--p', v * 100 + '%'); if (!selesai) return; menggeser = false; au.currentTime = mulai() + Math.min(v * panjang(), Math.max(0, panjang() - .5)); landai(0, .01); setTimeout(() => !ingat.jeda && landai(1, .25), 30); $('lgG').blur(); };

// ---------- tampilan ----------
const PUTAR = 'M8 5.500v13a1 1 0 0 0 1.540.840l10-6.500a1 1 0 0 0 0-1.680l-10-6.500A1 1 0 0 0 8 5.500z', JEDA = 'M7 5h3.400v14H7zM13.600 5H17v14h-3.400z'; let kecilSaat = 0, hitung = 0, labelTadi = false, sudahMasuk = false, papanDekat = false;
function isiKartu() { const l = lagu(); for (const i of ['lgJ', 'lbJ']) $(i).textContent = l.judul; for (const i of ['lgN', 'lbN']) $(i).textContent = l.pencipta; alamat(l.sampul).then((a) => l === lagu() && document.querySelectorAll('.sampul').forEach((g) => (g.src = a))); }
function rupa() { const j = ingat.jeda; for (const i of ['lgP', 'lbP']) { $(i).querySelector('path').setAttribute('d', j ? PUTAR : JEDA); $(i).setAttribute('aria-label', j ? 'Putar lagu' : 'Jeda lagu'); } const s = !!ingat.suka[lagu().berkas]; $('lbS').classList.toggle('suka', s); $('lbS').setAttribute('aria-pressed', s); $('laguK').classList.toggle('jeda', j); }
const buka = (d = TAMPIL) => { $('laguK').classList.remove('kecil'); kecilSaat = kini() + d; }, kecilkan = () => { $('laguK').classList.add('kecil'); kecilSaat = 0; };
// kartu menggeser masuk saat lagunya benar-benar mulai, sekali tiap babak motor
function masukKartu() { if (sudahMasuk || !aktif) return; sudahMasuk = true; const k = $('laguK'); k.hidden = false; k.classList.remove('masuk'); void k.offsetWidth; k.classList.add('masuk'); buka(TAMPIL + .5); }
const bukaBesar = () => { $('laguB').hidden = false; $('laguK').hidden = true; menggeser = false; majukan(); $('lbP').focus({ preventScroll: true }); }, tutupBesar = () => { if ($('laguB').hidden) return; $('laguB').hidden = true; $('laguK').hidden = !aktif; buka(2.5); };
function majukan() { if (menggeser) return; const p = panjang(), w = lewat(), f = p ? w / p : 0; $('lgB').style.transform = `scaleX(${f})`; if ($('laguB').hidden) return; $('lgG').value = Math.round(f * 1000); $('lgG').style.setProperty('--p', f * 100 + '%'); $('lgW').textContent = jam(w); $('lgT').textContent = jam(p); $('lgG').setAttribute('aria-valuetext', `${jam(w)} dari ${jam(p)}`); }
export function siapPemutar() {
  const t = (i, f) => ($(i).onclick = (e) => { e.stopPropagation(); f(); $(i).blur(); }); t('lgP', () => { jedaPutar(); buka(); }); t('lbP', () => jedaPutar()); t('lgL', () => { berikut(); buka(); }); t('lbL', berikut); t('lbS', suka); t('lbX', tutupBesar);
  $('lgK').onclick = () => { $('lgK').blur(); $('laguK').classList.contains('kecil') && !papanDekat ? buka() : bukaBesar(); };
  const g = $('lgG'); g.oninput = () => { menggeser = true; geser(false); }; g.onchange = () => geser(true); g.addEventListener('keydown', (e) => e.stopPropagation());
  // ketuk di luar kartu menutup tampilan besar. joystick tidak ikut dihitung, karena permainan tetap berjalan
  addEventListener('pointerdown', (e) => { if (!$('laguB').hidden && !e.target.closest('#laguB,#stik')) tutupBesar(); }, { passive: true }); addEventListener('keydown', (e) => e.key === 'Escape' && tutupBesar());
  $('laguC').textContent = LAGU.map((l) => `Lagu: ${l.judul}, ciptaan ${l.pencipta}`).join('. ');
}
// dipanggil tiap gambar. main = babak motor sedang dimainkan, label = label petunjuk tampil, papan = papan langkah terbuka
export function tikLagu(main, label, papan, dekat) {
  if (main !== aktif) { aktif = main; if (main) { isiKartu(); rupa(); sudahMasuk = labelTadi = false; ingat.jeda ? masukKartu() : putar(true); } else { diam(.6); $('laguK').hidden = $('laguB').hidden = true; } kabari(); }
  if (!aktif) return redamMesin(1); if (label && !labelTadi) redupkan(1.8); labelTadi = label;
  redamMesin(au.paused ? 1 : MESIN); const v = VOLUME * (kini() < redupSampai ? REDUP : papan ? .6 : 1); if (v !== keras) { const turun = v < keras; keras = v; if (ac) gKeras.gain.setTargetAtTime(v, ac.currentTime, turun ? .06 : .45); else if (!au.paused) au.volume = v; }
  papanDekat = dekat; if (kecilSaat && $('laguB').hidden && (dekat || kini() > kecilSaat)) kecilkan();   // papan genangan sudah dekat: kartu mengecil supaya bilangannya tidak tertutup
  if (++hitung % 12 === 0) majukan();
}
// sakelar lagu di pengaturan, sama dengan tombol putar dan jeda di kartu
export const lagunyaHidup = () => !ingat.jeda, aturLagu = (v) => jedaPutar(!v);
// mode tenang menyembunyikan kartunya saja, lagunya tetap berjalan
saatTenang((v) => v && setTimeout(tutupBesar, PUDAR * 1000));
export const keadaanLagu = () => ({ aktif, tahan, jeda: ingat.jeda, detik: +au.currentTime.toFixed(2), lewat: +lewat().toFixed(2), panjang: +panjang().toFixed(2), berhenti: au.paused, naik: gNaik && +gNaik.gain.value.toFixed(2), keras: gKeras && +gKeras.gain.value.toFixed(3), sumber: au.src.slice(0, 5) });
