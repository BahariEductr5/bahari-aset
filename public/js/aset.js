// ASET GRATIS: mobil, perahu nelayan, sampan (CC0); motor, truk, perlengkapan gerobak (Asia 3D Assets, CC BY 4.0). AIR: tekstur riak dari three.js (MIT).
import * as T from 'three';
import { asli } from './mentah.js';

const geo = {}, HALUS = Object.assign(new T.MeshLambertMaterial({ vertexColors: true }), { halus: true });
// satu mesh siap digabung; c = warna bagian utama (cat bodi), depan menghadap +z
export function aset(nama, c, skala = 1) {
  const kunci = nama + c; if (!geo[kunci]) {
    const { h, p, N, C, F } = asli[nama], n = p.length, P = new Float32Array(n), W = new Float32Array(n), w = new T.Color(c), k = [w.r, w.g, w.b]; for (let i = 0; i < n; i++) { P[i] = h.lo[i % 3] + p[i] / 65535 * h.r; }
    for (let t = 0; t < h.n; t++) for (let v = 0; v < 3; v++) for (let q = 0; q < 3; q++) { const a = C[t * 3 + q] / 255; W[t * 9 + v * 3 + q] = F[t] && c != null ? Math.min(1, a * a * 1.25 * k[q]) : a * a; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(N, (v) => v / 127), 3)); g.setAttribute('color', new T.BufferAttribute(W, 3)); if (/nelayan/.test(nama)) g.rotateY(Math.PI); geo[kunci] = g;
  }
  const m = new T.Mesh(geo[kunci], HALUS); m.scale.setScalar(skala); return m;
}

export { buatAir, siapAir } from './air.js';
