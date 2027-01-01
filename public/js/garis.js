// UMPAN BALIK TIGA TINGKAT. Salah pertama: petunjuk awal (ditulis babaknya). Salah kedua: Humus melangkah di garis bilangan tanpa menyebut jawaban.
// Salah ketiga: jawaban dan satu kalimat penjelasan, tanpa hukuman, dicatat "dipelajari".
import * as T from 'three';
import { catatSoal, nilaiTingkat } from './catatan.js';

const $ = (i) => document.getElementById(i);
export const tulis = (n) => (n < 0 ? '\u2212' + -n : '' + n), kurung = (n) => (n < 0 ? '(\u2212' + -n + ')' : '' + n), arah = (n) => (n > 0 ? 'kanan' : 'kiri');
const acak = (a) => a.map((v) => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

// ---------- bentuk soal ----------
// q = { jenis, judul, a: mulai, loncat: [{ n: banyak, s: besar }], h: jawaban, bantu: petunjuk pertama, ikuti: kalimat langkah, jelas: kalimat penjelasan }
export const qJumlah = (a, b, lain = {}) => ({ jenis: 'jumlah', judul: `${tulis(a)} + ${kurung(b)} = ?`, a, loncat: [{ n: Math.abs(b), s: Math.sign(b) }], h: a + b, bantu: `Mulai dari ${tulis(a)}, lalu melangkah ${Math.abs(b)} ke ${arah(b)}`, ikuti: `Mulai dari ${tulis(a)}, ikuti ${Math.abs(b)} langkah ke ${arah(b)}. Berhenti di mana?`, jelas: `Dari ${tulis(a)} melangkah ${Math.abs(b)} ke ${arah(b)}, kita berhenti di ${tulis(a + b)}.`, ...lain });
export const qLetak = (h) => qJumlah(0, h, { jenis: 'garis', judul: `Di mana letak ${tulis(h)}?`, tuntas: `Ini letak ${tulis(h)}`, ikuti: `Mulai dari 0, hitung ${Math.abs(h)} langkah ke ${arah(h)}.`, jelas: `${tulis(h)} ada ${Math.abs(h)} langkah di ${arah(h)} nol.` });
// robot: bilangannya harus menjadi nol. banyak langkahnya tidak ditulis karena itulah jawabannya
export function qNol(v) {
  const n = Math.abs(v), t = v < 0 ? '+' : '\u2212', g = []; let s = n; for (const k of [5, 3, 1]) while (s >= k) { g.push(t + k); s -= k; }
  return { jenis: 'jumlah', judul: `${tulis(v)} + ? = 0`, a: v, loncat: [{ n, s: v < 0 ? 1 : -1 }], h: 0, sembunyi: true, bantu: `Bilangannya ${tulis(v)}. Nol ada di kanan atau di kirinya?`, ikuti: `Dari ${tulis(v)} ke 0 berapa langkah, dan ke arah mana?`, jelas: n > 9 ? `Bilangannya ${v < 0 ? 'negatif' : 'positif'}, jadi tembak gelembung ${t}5 sampai dekat ke nol.` : `${tulis(v)} + ${kurung(-v)} = 0, jadi tembak ${g.join(' lalu ')}.` };
}
// membandingkan: nilai = [{ n, s: tulisan di papan }]
export const qTerbesar = (nilai, h) => ({ jenis: 'banding', judul: 'Mana yang paling dangkal?', titik: nilai, a: Math.min(...nilai.map((p) => p.n)) - 1, loncat: [{ n: -Math.min(...nilai.map((p) => p.n)) + 1, s: 1 }], h, bantu: nilai.some((p) => p.s !== tulis(p.n)) ? 'Hitung dulu tiap papan, lalu cari yang paling dekat ke nol' : 'Cari bilangan yang paling dekat ke nol', ikuti: 'Makin ke kanan, bilangannya makin besar. Mana yang paling kanan?', jelas: ((s) => (s === tulis(h) ? `${s} cm paling dangkal karena paling dekat ke nol.` : `${s} = ${tulis(h)}, paling dekat ke nol, jadi paling dangkal.`))(nilai.find((p) => p.n === h).s) });

// ---------- penilaian ----------
export function benar(q) { if (!q.latihan && !q.diajar) { catatSoal(q.jenis, 'benar', !q.pernah); if (!q.pernah) nilaiTingkat(q.jenis, q.tk, true); } }
// mengembalikan tingkat 1, 2, atau 3. lanjut(tingkat) dipanggil setelah papan langkah ditutup
export function salah(q, lanjut) {
  if (!q.latihan && !q.pernah) nilaiTingkat(q.jenis, q.tk, false); q.coba = (q.coba || 0) + 1; q.pernah = true; const k = q.coba; if (!q.latihan) catatSoal(q.jenis, k < 3 ? 'salah' : 'dipelajari'); if (k === 1) return 1;
  if (k >= 3) { q.coba = 0; q.diajar = true; } papanLangkah(q, k >= 3, () => lanjut && lanjut(Math.min(3, k))); return Math.min(3, k);
}
// tembakan ke robot dinilai keliru kalau bilangan robot sasaran malah menjauh dari nol. tembakan beruntun dihitung sekali
export function nilaiRobot(m, awalV, t, kabar) {
  if (!m.v || m.jinak) return benar(m.q || qNol(awalV)); if (Math.abs(m.v) <= Math.abs(awalV) || t - (m.tS ?? -9) < 1.2) return; m.tS = t;
  const q = qNol(m.v); if (m.q) for (const k of ['coba', 'pernah', 'diajar']) q[k] = m.q[k]; m.q = q; const k = salah(q); if (k === 1) kabar('Belum tepat', q.bantu); return k;
}
// kartu pilihan ganda dengan tiga tingkat bantuan. usai(dipelajari) dipanggil setelah soal selesai
export function kartuSoal(kartu, { judul, teks, pilihan, q, tulisan = tulis, keliru, usai }) {
  const susun = (saran) => { const p = document.createElement('p'); p.className = 'saran'; p.textContent = saran || ''; p.hidden = !saran;
    kartu(judul, teks, acak(pilihan).map((v) => [tulisan(v), (b) => {
      if (v === q.h) { benar(q); return usai(false); } const k = salah(q, (n) => (n === 2 ? susun('Sekarang coba lagi, pelan-pelan saja.') : usai(true))); keliru && keliru(k); if (k === 1) { b.disabled = true; p.textContent = 'Belum tepat. ' + q.bantu + (q.bantu.endsWith('?') ? '' : '.'); p.hidden = false; }
    }, 'pilihan']), [p]); };
  susun();
}

// ---------- Humus kecil yang melangkah ----------
let pita = null; const BINGKAI = 8;   // ditambah satu pose berdiri di ujung pita
// delapan pose jalan dipotret dari Humus 3D di layar pemuat, latarnya dibuat bening dengan memotret di atas hitam dan putih
export function potretHumus(R, humus, pandang) {
  const s = new T.Scene(), l = new T.DirectionalLight(0xfff0d8, 2.4); l.position.set(-3, 5, 7); s.add(new T.HemisphereLight(0xffffff, 0xd8c8a8, 2.1), l);
  const o = humus.akar, induk = o.parent, P = o.position.clone(), Q = o.quaternion.clone(), lihat = o.visible, meriam = humus.meriam, adaM = meriam && meriam.visible, v = pandang.value.clone(), dom = R.domElement, w = 84, h = 118, r = R.getPixelRatio(), W = Math.round(w * r), H = Math.round(h * r), k = new T.OrthographicCamera(-w / h * 1.24, w / h * 1.24, 2.4, -.08, .1, 30); k.position.set(0, 0, 12);
  s.add(o); o.position.set(0, 0, 0); o.rotation.set(0, 1.15, 0); o.visible = true; if (meriam) meriam.visible = false; pandang.value.set(0, 9999, 0); R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.setScissorTest(true);
  const c = document.createElement('canvas'); c.width = W * (BINGKAI + 1); c.height = H; const x = c.getContext('2d', { willReadFrequently: true }), ambil = (i, latar) => { s.background = new T.Color(latar); R.render(s, k); x.clearRect(i * W, 0, W, H); x.drawImage(dom, 0, dom.height - H, W, H, i * W, 0, W, H); return x.getImageData(i * W, 0, W, H); };
  for (let i = 0; i <= BINGKAI; i++) { humus.gerak(1, { laju: i < BINGKAI ? .6 : 0, langkah: i / BINGKAI * 6.2832, bidik: 0, t: 1 }); s.updateMatrixWorld(true); o.traverse((m) => m.isSkinnedMesh && m.skeleton.update()); const a = ambil(i, 0x000000), b = ambil(i, 0xffffff), A = a.data, B = b.data; for (let j = 0; j < A.length; j += 4) { const f = Math.max(0, Math.min(255, 255 - (B[j + 1] - A[j + 1]))); if (f > 0) for (let q = 0; q < 3; q++) A[j + q] = Math.min(255, A[j + q] * 255 / f); A[j + 3] = f; } x.putImageData(a, i * W, 0); }
  R.setScissorTest(false); R.setViewport(0, 0, innerWidth, innerHeight); pandang.value.copy(v); induk ? induk.add(o) : s.remove(o); o.position.copy(P); o.quaternion.copy(Q); o.visible = lihat; if (meriam) meriam.visible = adaM; humus.gerak(1, { laju: 0, langkah: 0, bidik: 0, t: 0 }); pita = { c, W, H };
}

// ---------- papan langkah ----------
let jam = 0, tutupP = null;
export const papanTerbuka = () => !$('bantuL').hidden;
function papanLangkah(q, jawab, selesai) {
  $('bnJ').textContent = jawab ? 'Kita pelajari bersama' : 'Ayo lihat langkahnya'; $('bnC').hidden = !jawab; $('bnS').textContent = jawab && q.tuntas ? q.tuntas : jawab && !q.titik ? q.judul.replace('?', q.sembunyi ? kurung(-q.a) : (q.tulisH || tulis)(q.h)) : q.judul; $('bnT').textContent = jawab ? q.jelas : q.ikuti; $('bnB').textContent = jawab ? 'Lanjut' : 'Coba lagi'; $('bantuL').hidden = false;
  $('bnU').onclick = () => mainkan(q, jawab); $('bnB').onclick = () => { cancelAnimationFrame(jam); $('bantuL').hidden = true; $('bnB').blur(); const f = tutupP; tutupP = null; f && f(); }; tutupP = selesai; $('bnB').focus({ preventScroll: true }); mainkan(q, jawab);
}
// jangkauan dari a sampai b, boleh dengan syarat c: pita berwarna, lingkaran kosong di c, Humus berjalan melewati bilangan yang termasuk
function mainkanRentang(q, jawab) {
  cancelAnimationFrame(jam); const c = $('bnG'), rs = Math.min(2.5, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight; c.width = W * rs; c.height = H * rs; const x = c.getContext('2d'); x.setTransform(rs, 0, 0, rs, 0, 0);
  const { a, b, c: batas, L, arah: ar } = q.rentang, lo = Math.min(a, 0) - 1, hi = Math.max(b, 0) + 1, px = (W - 60) / (hi - lo), X = (v) => 30 + (v - lo) * px, Y = H - 34, urut = batas === null || ar > 0 ? L : [...L].reverse(), awal = batas === null ? urut[0] : batas, akhir = urut[urut.length - 1], n = Math.abs(akhir - awal), t0 = performance.now(), tenang = matchMedia('(prefers-reduced-motion:reduce)').matches, F = (u) => (x.font = `800 ${u}px 'Baloo 2',system-ui`);
  const gambar = (w) => {
    const t = tenang ? 1e9 : (w - t0) / 1000 - .5, maju = Math.max(0, Math.min(n, t / .42)), di = awal + Math.sign(akhir - awal) * maju, sampai = maju >= n; x.clearRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineCap = 'round'; x.lineJoin = 'round';
    x.fillStyle = '#a9efe2'; x.beginPath(); x.roundRect(X(a) - px * .42, Y - 15, (b - a) * px + px * .84, 30, 12); x.fill();
    x.strokeStyle = '#012858'; x.lineWidth = 3; x.beginPath(); x.moveTo(8, Y); x.lineTo(W - 8, Y); x.moveTo(15, Y - 6); x.lineTo(8, Y); x.lineTo(15, Y + 6); x.moveTo(W - 15, Y - 6); x.lineTo(W - 8, Y); x.lineTo(W - 15, Y + 6); x.stroke(); x.lineWidth = 2; x.beginPath(); for (let v = lo; v <= hi; v++) { x.moveTo(X(v), Y - 6); x.lineTo(X(v), Y + 6); } x.stroke();
    for (const v of L) if (Math.abs(v - awal) <= maju + .01) { x.fillStyle = jawab ? '#2f9d68' : '#ffc93c'; x.strokeStyle = '#012858'; x.lineWidth = 2; x.beginPath(); x.arc(X(v), Y, 7.5, 0, 7); x.fill(); x.stroke(); }
    if (batas !== null) { x.fillStyle = '#fff'; x.strokeStyle = '#c2352b'; x.lineWidth = 3.5; x.beginPath(); x.arc(X(batas), Y, 8, 0, 7); x.fill(); x.stroke(); }
    const tulisan = jawab ? [...new Set([a, b, 0, ...(batas === null ? [] : [batas]), ...L])] : [...new Set([a, b, 0, ...(batas === null ? [] : [batas])])]; for (const v of tulisan) { F(v === batas || v === a || v === b ? 17 : 15); x.fillStyle = v === batas ? '#b3261e' : jawab && L.includes(v) ? '#1c7a4c' : '#012858'; x.fillText(tulis(v), X(v), Y + 30); }
    if (pita) { const kiri = akhir < awal, g = sampai || t < 0 ? BINGKAI : Math.floor(Math.max(0, t) * 9) % BINGKAI, hh = Math.min(70, H - 60), ww = hh * pita.W / pita.H; x.save(); x.translate(X(di), Y - 9); if (kiri) x.scale(-1, 1); x.drawImage(pita.c, g * pita.W, 0, pita.W, pita.H, -ww / 2, -hh + hh * .032, ww, hh); x.restore(); }
    if (!sampai) jam = requestAnimationFrame(gambar);
  };
  jam = requestAnimationFrame(gambar);
}
function mainkan(q, jawab) {
  if (q.rentang) return mainkanRentang(q, jawab); cancelAnimationFrame(jam); const c = $('bnG'), rs = Math.min(2.5, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight; c.width = W * rs; c.height = H * rs; const x = c.getContext('2d'); x.setTransform(rs, 0, 0, rs, 0, 0);
  const henti = [q.a], ke = [], bag = []; (q.titik && jawab ? [{ n: q.h - q.a, s: 1 }] : q.loncat).forEach((l, j) => { for (let i = 0; i < l.n; i++) { henti.push(henti[henti.length - 1] + l.s); ke.push(i + 1); bag.push(j); } }); const akhir = henti[henti.length - 1], semua = [...henti, 0, ...(q.titik || []).map((p) => p.n)], lo = Math.min(...semua) - 1, hi = Math.max(...semua) + 1, tepi = 30, px = (W - tepi * 2) / (hi - lo), X = (v) => tepi + (v - lo) * px, Y = H - 34, n = henti.length - 1, lama = Math.min(.55, Math.max(.13, 4.4 / Math.max(1, n))), besar = Math.abs(q.loncat[0].s) > 1, tenang = matchMedia('(prefers-reduced-motion:reduce)').matches, t0 = performance.now();
  const F = (u, b = 800) => (x.font = `${b} ${u}px 'Baloo 2',system-ui`), beri = (t, a, y, w = '#012858') => { x.fillStyle = w; x.fillText(t, a, y); };
  const gambar = (w) => {
    const t = tenang ? 1e9 : (w - t0) / 1000 - .5, maju = Math.max(0, Math.min(n, t / lama)), i = Math.min(n - 1, Math.floor(maju)), f = n ? maju - i : 0, di = n ? henti[i] + (henti[i + 1] - henti[i]) * Math.min(1, f) : q.a, sampai = maju >= n; x.clearRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineCap = 'round'; x.lineJoin = 'round';
    // garis, tanda petak, dan bilangan
    x.strokeStyle = '#012858'; x.lineWidth = 3; x.beginPath(); x.moveTo(8, Y); x.lineTo(W - 8, Y); x.moveTo(15, Y - 6); x.lineTo(8, Y); x.lineTo(15, Y + 6); x.moveTo(W - 15, Y - 6); x.lineTo(W - 8, Y); x.lineTo(W - 15, Y + 6); x.stroke();
    const tt = besar ? Math.abs(q.loncat[0].s) : px < 7 ? 5 : 1; x.lineWidth = 2; x.beginPath(); for (let v = besar ? q.a + Math.ceil((lo - q.a) / tt) * tt : Math.ceil(lo / tt) * tt; v <= hi; v += tt) { x.moveTo(X(v), Y - 6); x.lineTo(X(v), Y + 6); } x.moveTo(X(0), Y - 6); x.lineTo(X(0), Y + 6); x.stroke(); F(15, 700); const dekat = [[X(akhir), besar ? 24 : Math.max(24, px * 1.2)], [X(q.a), 24], [X(0), 16]], tl = besar ? tt * Math.ceil(30 / (px * tt)) : px * 5 > 30 ? 5 : 10; if (!q.titik && !q.tulisA) for (let v = besar ? q.a + Math.ceil((lo - q.a) / tl) * tl : Math.ceil(lo / tl) * tl; v <= hi; v += tl) if ((!besar || henti.includes(v)) && !dekat.some(([a, j]) => Math.abs(X(v) - a) < j)) beri(tulis(v), X(v), Y + 23, '#3d5673');
    if (Math.abs(X(akhir) - X(0)) > 20 || !akhir) beri('0', X(0), Y + 23); if (q.a && !q.titik) { F(17); beri((q.tulisA || tulis)(q.a), X(q.a), Y + 24); }
    // tanda panah tiap langkah
    for (let k = 0; k < n && !q.titik; k++) { if (k > maju) break; const a = X(henti[k]), b = X(henti[k + 1]), g = Math.min(1, maju - k), tg = Math.min(30, Math.abs(b - a) * .55 + 8) + bag[k] * 21, warna = henti[k + 1] > henti[k] ? '#e08a00' : '#1f7fc0', B = (u) => [a + (b - a) * u, Y - 5 - tg * 4 * u * (1 - u)]; x.strokeStyle = warna; x.lineWidth = Math.abs(b - a) < 12 ? 2 : 3.5; x.beginPath(); x.moveTo(...B(0)); for (let u = .1; u <= g + .001; u += .1) x.lineTo(...B(Math.min(u, g))); x.stroke(); if (g >= 1) { const s = Math.sign(b - a), z = Math.min(8, Math.abs(b - a) * .4); x.fillStyle = warna; x.beginPath(); x.moveTo(b, Y - 3); x.lineTo(b - s * z * .25 - z * .75, Y - 4 - z); x.lineTo(b - s * z * .25 + z * .75, Y - 4 - z); x.fill(); } if (Math.abs(b - a) > 17 && !q.sembunyi && g >= 1) { F(13, 700); beri(ke[k], (a + b) / 2, Y - tg - 10, warna); } }
    if (q.titik) for (const p of q.titik) { const top = jawab && p.n === q.h; x.fillStyle = top ? '#2f9d68' : '#1f7fc0'; x.beginPath(); x.arc(X(p.n), Y, top ? 9 : 7, 0, 7); x.fill(); F(top ? 18 : 15); }
    if (q.titik) { const L = [...q.titik].sort((a, b) => a.n - b.n); let lalu = -99; L.forEach((p, k) => { F(15); const lb = x.measureText(p.s).width / 2 + 5, a = Math.max(lb, Math.min(W - lb, X(p.n))), turun = a - lalu < lb * 2 && k % 2 ? 1 : 0; lalu = a; beri(p.s, a, Y + 21 + (turun ? 13 : 0), jawab && p.n === q.h ? '#1c7a4c' : '#012858'); }); }
    // Humus
    if (pita) { const kiri = n && henti[Math.min(n, i + 1)] < henti[i], g = sampai || t < 0 ? BINGKAI : Math.floor(Math.max(0, t) * 9) % BINGKAI, hh = Math.min(74, H - 50), ww = hh * pita.W / pita.H, hop = sampai || q.titik || px * Math.abs(q.loncat[0].s) < 9 ? 0 : Math.sin(Math.min(1, f) * Math.PI) * 9; x.save(); x.translate(X(di), Y - 2 - hop); if (kiri) x.scale(-1, 1); x.drawImage(pita.c, g * pita.W, 0, pita.W, pita.H, -ww / 2, -hh + hh * .032, ww, hh); x.restore(); }
    // ujungnya: tanda tanya, atau jawabannya pada tingkat ketiga
    if (!q.titik && akhir) { F(jawab ? 20 : 19); const tx = jawab && sampai ? (q.tulisH || tulis)(q.h) : '?', lb = Math.max(13, x.measureText(tx).width / 2 + 7), a = Math.max(lb, Math.min(W - lb, X(akhir))); x.fillStyle = jawab && sampai ? '#8ff0bd' : '#ffc93c'; x.beginPath(); x.roundRect(a - lb, Y + 7, lb * 2, 25, 10); x.fill(); beri(tx, a, Y + 26); }
    if (!sampai) jam = requestAnimationFrame(gambar);
  };
  jam = requestAnimationFrame(gambar);
}
