// WARGA, siswa, dan badan Pak Guru. Model dan gerakan: "Asia 3D Assets" oleh Pandhu Wibowo (CC BY 4.0).
import * as T from 'three';
import { data as berkas, gambar } from './simpan.js';
const { default: modelWarga, daftar, nama, induk, klip, gerak } = berkas('js/warga-model.js');
export { klip };
import { waktu } from './tanaman.js';

export const METER = 1.66;   // satu meter nyata = 1,66 satuan game, dipakai untuk semua orang dan kendaraan
export const bongkar = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer; const geo = {}, peta = {}, warnai = {}, N = 22;
{ const d = bongkar(gerak); let o = 0; for (const k of Object.keys(klip)) { klip[k].q = Float32Array.from(new Int16Array(d, o, klip[k].n * N * 4), (v) => v / 32767); o += klip[k].n * N * 8; } }
{ const d = bongkar(modelWarga); let o = 0; for (const [k, h] of Object.entries(daftar)) {
  const n = h.n, a = (C, m) => { const r = new C(d, o, m); o += r.byteLength; return r; }, p = a(Uint16Array, n * 3), u = a(Uint16Array, n * 2), i = a(Uint16Array, h.i), nr = a(Int8Array, n * 3), c = a(Uint8Array, n * 3), r = a(Uint8Array, n), s = a(Uint8Array, n * 4), w = a(Uint8Array, n * 4); o += (4 - o % 4) % 4;
  const g = new T.BufferGeometry(), P = new Float32Array(n * 3); for (let j = 0; j < n * 3; j++) P[j] = h.lo[j % 3] + p[j] / 65535 * h.r;
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(nr, (v) => v / 127), 3)); g.setAttribute('uv', new T.BufferAttribute(Float32Array.from(u, (v) => v / 65535), 2)); g.setAttribute('skinIndex', new T.BufferAttribute(s, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(Float32Array.from(w, (v) => v / 255), 4)); g.setIndex(new T.BufferAttribute(i, 1)); geo[k] = { g, c, r, h };
} }
export async function siapWarga() { const l = new T.TextureLoader(); await Promise.all(Object.keys(daftar).map(async (k) => { const t = await l.loadAsync(gambar(`warga-${k}.webp`)); t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; peta[k] = new T.MeshLambertMaterial({ map: t, vertexColors: true, alphaTest: .45, side: T.DoubleSide }); })); }

const lin = (c) => { if (Array.isArray(c)) return c; const w = new T.Color(c); return [w.r, w.g, w.b]; }, TERANG = 1 / new T.Color(0xd4d4d4).r, KULIT = 1 / new T.Color(0xc8c8c8).r;
// rok panjang sampai mata kaki menggantikan celana: selubung berlipit yang ikut pinggul, paha, dan betis
function pakaiRok(g, r, W, c) {
  const p = g.attributes.position, uv = g.attributes.uv, nr = g.attributes.normal, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, I0 = g.index.array, n = p.count, SEG = 44, B = 9, Y0 = .96, Y1 = .075, hal = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const badan = (i) => { let a = 0; for (let k = 0; k < 4; k++) { const b = si.array[i * 4 + k]; if (b > 6 && b < 14 && b !== 10) a += sw.array[i * 4 + k]; } return (r[i] === 1 || r[i] === 3) && a < .25; };
  let cx = 0, cz = 0, m = 0; for (let i = 0; i < n; i++) if (badan(i) && Math.abs(p.getY(i) - .86) < .07 && Math.abs(p.getX(i)) < .2) { cx += p.getX(i); cz += p.getZ(i); m++; } cx /= m; cz /= m;
  const J = new Float32Array(16).fill(.1); for (let i = 0; i < n; i++) if (badan(i) && Math.abs(p.getY(i) - .9) < .08) { const x = p.getX(i) - cx, z = p.getZ(i) - cz, a = Math.floor(((Math.atan2(x, z) / 6.2832 + 1) % 1) * 16), d = Math.hypot(x, z); if (d < .24) J[a] = Math.max(J[a], d); } const jari = (t) => { const u = (((t / 6.2832) % 1 + 1) % 1) * 16 - .5, a = Math.floor(u), f = u - a; return J[(a + 16) % 16] * (1 - f) + J[(a + 17) % 16] * f + .009; };
  const P = [], N = [], U = [], C = [], S = [], G = [], I = []; for (let b = 0; b <= B; b++) { const t = b / B, y = Y0 + (Y1 - Y0) * t; for (let i = 0; i <= SEG; i++) { const a = i / SEG * 6.28318, lp = Math.sin(a * 13), k = hal(0, .75, t), R = jari(a) * (1 - k) + (.2 + .012 * Math.cos(2 * a)) * k + lp * .011 * hal(.12, .6, t) - (b === 0 ? .006 : 0), x = cx + Math.sin(a) * R, z = cz + Math.cos(a) * R + .012 * k; P.push(x, y, z); N.push(Math.sin(a), .12, Math.cos(a)); U.push(1 - 7 / 1024, 1 - 7 / 704); const f = .86 + .16 * lp * hal(.1, .5, t); C.push(c[0] * f, c[1] * f, c[2] * f); const kaki = hal(.88, .5, y) * .8, kiri = hal(-.09, .09, x), betis = hal(.5, .12, y) * .45; S.push(0, 14, 18, kiri > .5 ? 15 : 19); G.push(1 - kaki, kaki * kiri * (1 - betis * hal(.5, 1, kiri)), kaki * (1 - kiri) * (1 - betis * hal(.5, 1, 1 - kiri)), 0); const j = G.length; G[j - 1] = 1 - G[j - 4] - G[j - 3] - G[j - 2]; } }
  for (let b = 0; b < B; b++) for (let i = 0; i < SEG; i++) { const a = n + b * (SEG + 1) + i, d = a + SEG + 1; I.push(a, d, a + 1, a + 1, d, d + 1); } { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setIndex(I.map((v) => v - n)); q.computeVertexNormals(); const a = q.attributes.normal.array; for (let b = 0; b <= B; b++) for (let k = 0; k < 3; k++) { const u = (b * (SEG + 1)) * 3 + k, v = u + SEG * 3; a[u] = a[v] = (a[u] + a[v]) / 2; } N.length = 0; N.push(...a); }
  const K = []; for (let i = 0; i < I0.length; i += 3) { const v = [I0[i], I0[i + 1], I0[i + 2]], y = Math.max(...v.map((k) => p.getY(k))); if (v.every((k) => r[k] === 2) && y > .13) continue; if (v.every((k) => badan(k) || r[k] === 2) && y < .87) continue; K.push(...v); }
  const h = new T.BufferGeometry(), sb = (a, b, T_, k) => { const q = new T_(a.length + b.length); q.set(a); q.set(b, a.length); return new T.BufferAttribute(q, k); }; h.setAttribute('position', sb(p.array, P, Float32Array, 3)); h.setAttribute('normal', sb(nr.array, N, Float32Array, 3)); h.setAttribute('uv', sb(uv.array, U, Float32Array, 2)); h.setAttribute('color', sb(W, C, Float32Array, 3)); h.setAttribute('skinIndex', sb(si.array, S, Uint8Array, 4)); h.setAttribute('skinWeight', sb(sw.array, G, Float32Array, 4)); h.setIndex([...K, ...I]); h.boundingSphere = new T.Sphere(new T.Vector3(0, .9, 0), 1.3); return h;
}
// daerah: 1 baju, 2 bawahan, 3 ujung tunik (ikut rok), 4 kerudung, 5 celemek atau sabuk, 6 kulit lengan, 7 kepala, 8 rambut, 9 leher
function bentukBerwarna(jenis, w, buang, rok) {
  const kunci = jenis + JSON.stringify(w) + (buang || '') + (rok ?? ''); if (warnai[kunci]) return warnai[kunci]; const { g, c, r } = geo[jenis], n = r.length, W = new Float32Array(n * 3), t = {}; w = { 10: 0x202126, ...w }; for (const k in w) t[k] = lin(w[k]).map((v) => v * (k === '6' ? KULIT : k === '5' || k === '8' || k === '9' || k === '7' ? 1 : TERANG));
  for (let i = 0; i < n; i++) { const q = t[r[i]]; for (let k = 0; k < 3; k++) { const a = (c[i * 3 + k] / 255) ** 2; W[i * 3 + k] = q ? (r[i] === 5 || r[i] === 8 || r[i] === 9 ? q[k] : a * q[k]) : a; } }
  if (rok != null) return (warnai[kunci] = pakaiRok(g, r, W, lin(rok)));
  const h = new T.BufferGeometry(); for (const k of ['position', 'normal', 'uv', 'skinIndex', 'skinWeight']) h.setAttribute(k, g.attributes[k]); h.setAttribute('color', new T.BufferAttribute(W, 3)); if (buang) { const I = g.index.array, J = []; for (let i = 0; i < I.length; i += 3) if (!buang.includes(r[I[i]])) J.push(I[i], I[i + 1], I[i + 2]); h.setIndex(J); } else h.setIndex(g.index); h.boundingSphere = new T.Sphere(new T.Vector3(0, .9, 0), 1.3); return (warnai[kunci] = h);
}
const qa = new T.Quaternion(), qb = new T.Quaternion();
// pose satu klip pada waktu t; campur = 0..1 menimpa pose yang sudah ada
export function mainkan(tulang, k, t, campur = 1) {
  const c = klip[k], f = (t / c.dt) % c.n, i = Math.floor(f), j = (i + 1) % c.n, u = f - i, Q = c.q; for (let b = 0; b < N; b++) { qa.fromArray(Q, (i * N + b) * 4); qb.fromArray(Q, (j * N + b) * 4); qa.slerp(qb, u); campur >= 1 ? tulang[b].quaternion.copy(qa) : tulang[b].quaternion.slerp(qa, campur); }
  const y = c.y[i], z = c.y[j], p = tulang[0], s = p.userData.asal; const X = s.x + y[0] + (z[0] - y[0]) * u, Y = s.y + y[1] + (z[1] - y[1]) * u, Z = s.z + y[2] + (z[2] - y[2]) * u; p.position.x += (X - p.position.x) * campur; p.position.y += (Y - p.position.y) * campur; p.position.z += (Z - p.position.z) * campur;
}
export function rangkaBaru(titik) { const t = titik.map((p, i) => { const b = new T.Bone(); b.name = nama[i]; b.position.set(...p); b.userData.asal = b.position.clone(); return b; }); t.forEach((b, i) => induk[i] >= 0 && t[induk[i]].add(b)); return t; }
let ke = 0;
export function buatTokoh(jenis, warna = {}, { buang, skala = 1, klip: kl = 'idle', rok } = {}) {
  const { h } = geo[jenis], tl = rangkaBaru(h.tulang), m = new T.SkinnedMesh(bentukBerwarna(jenis, warna, buang, rok), peta[jenis]); m.add(tl[0]); m.updateMatrixWorld(true); m.bind(new T.Skeleton(tl)); m.castShadow = true; m.scale.setScalar(METER * skala); m.boundingSphere = new T.Sphere(new T.Vector3(0, .9, 0), 1.3);
  const geser = ++ke * 1.37, u = m.userData; u.tulang = Object.fromEntries(tl.map((b) => [b.name, b])); u.urut = tl; u.klip = kl; mainkan(tl, kl, geser);
  m.onBeforeRender = () => { if (u.klip && u.akhir !== waktu.value) { u.akhir = waktu.value; mainkan(tl, u.klip, waktu.value + geser); u.pose && u.pose(); } }; return m;
}
// orang dari ciri-cirinya: siswa SMP, ibu berkerudung, bapak, kakek bersarung, petani bercaping, penjual bercelemek
export function buatOrang({ baju = 0x2f8fc9, bawah = 0x3b4252, kulit = 0xbd8860, kerudung, topi, rok, celemek, sarung, s = 1, klip: k = 'idle', duduk } = {}) {
  const siswa = baju > 0xf5f5f0 && bawah < 0x404090 && (bawah & 255) > 0x60, o = { skala: siswa ? .82 : s < .7 ? s * 1.1 : 1, klip: k }, D = lin(0xa9744f), wajah = lin(kulit).map((v, i) => v / D[i]); let m;
  if (kerudung != null) m = buatTokoh('ibu', { 1: baju, 2: bawah, 3: rok ? bawah : baju, 4: kerudung }, rok ? { ...o, rok: bawah } : o); else if (sarung) m = buatTokoh('kakek', {}, o); else if (topi != null) m = buatTokoh('petani', {}, o); else if (celemek != null || rok) m = buatTokoh('penjual', { 5: celemek ?? baju }, { ...o, buang: celemek == null ? [5] : null });
  else m = buatTokoh('pria', { 1: baju, 2: bawah, 6: kulit, 7: wajah, 9: new T.Color(kulit).multiplyScalar(.85).getHex() }, { ...o, buang: [5] });
  if (duduk) { const t = m.userData.tulang; m.userData.pose = () => { t.pelvis.position.y -= .37; for (const q of ['_l', '_r']) { const z = q === '_l' ? 1 : -1; t['thigh' + q].rotation.set(-1.42, 0, z * .16); t['calf' + q].rotation.set(1.42, 0, 0); t['foot' + q].rotation.set(0, 0, 0); t['upperarm' + q].rotation.set(-.55, 0, z * .1); t['lowerarm' + q].rotation.set(-.75, 0, -z * .25); } }; mainkan(m.userData.urut, k, 1); m.userData.pose(); }
  return m;
}
// arahkan lengan atau kaki ke satu titik (dua ruas), titik dalam ruang badan; tekuk = arah siku atau lutut
const v = () => new T.Vector3(), A = v(), Bb = v(), C = v(), D = v(), E = v(), F = v(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), qi = new T.Quaternion();
export function raih(m, atas, bawah, ujung, target, tekuk) {
  const t = m.userData.tulang, a = t[atas], b = t[bawah], c = t[ujung]; m.updateMatrixWorld(true); const inv = new T.Matrix4().copy(m.matrixWorld).invert(), pos = (o, r) => r.setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv); pos(a, A); const l1 = b.position.length(), l2 = c.position.length(); D.set(...target).sub(A); const d = Math.min(D.length(), (l1 + l2) * .999); D.normalize(); const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); E.set(...tekuk).addScaledVector(D, -E.dot(D)).normalize();
  F.copy(D).multiplyScalar(x).addScaledVector(E, h); C.copy(D).multiplyScalar(d).sub(F).normalize(); F.normalize(); a.parent.getWorldQuaternion(qi); m.getWorldQuaternion(q1); qi.premultiply(q1.invert()); q1.setFromUnitVectors(Bb.copy(b.position).normalize(), F); q2.setFromUnitVectors(Bb.copy(c.position).normalize(), C); a.quaternion.copy(qi).invert().multiply(q1); b.quaternion.copy(q1).invert().multiply(q2); return q2.clone();
}
