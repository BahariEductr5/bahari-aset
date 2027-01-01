// Pembongkar data model di aset-model.js.
import { data as berkas } from './simpan.js';
const { default: modelAset, daftar } = berkas('js/aset-model.js');

const data = Uint8Array.from(atob(modelAset), (c) => c.charCodeAt(0)).buffer; export const asli = {}; { let o = 0; for (const [k, h] of Object.entries(daftar)) { const n = h.n * 9, p = new Uint16Array(data, o, n); o += n * 2; const N = new Int8Array(data, o, n); o += n; const C = new Uint8Array(data, o, h.n * 3); o += h.n * 3; const F = new Uint8Array(data, o, h.n); o += h.n; o += (4 - o % 4) % 4; asli[k] = { h, p, N, C, F }; } }
const siap = {};
// titik, normal, dan warna satu model dalam satuan aslinya; f = 1 untuk bagian yang warnanya boleh diganti
export function mentah(nama) { if (siap[nama]) return siap[nama]; const { h, p, N, C, F } = asli[nama], n = p.length, P = new Float32Array(n); for (let i = 0; i < n; i++) P[i] = h.lo[i % 3] + p[i] / 65535 * h.r; return (siap[nama] = { p: P, n: Float32Array.from(N, (v) => v / 127), c: Float32Array.from(C, (v) => (v / 255) ** 2), f: F }); }
