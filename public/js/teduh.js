// BERCAK BAYANGAN DAUN: bayangan tajuk pohon di tanah, berlubang-lubang cahaya dan bergoyang pelan. Hanya dari pohon yang memang ada.
import * as T from 'three';
import { KUAT } from './cahaya.js';
import { waktu } from './tanaman.js';

let bn = 77; const ac = (a = 0, b = 1) => { bn = (bn * 16807) % 2147483647; return a + (b - a) * bn / 2147483647; };
const pola = (() => { // kiri: tajuk rimbun, kanan: pelepah nyiur
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 520; i++) { const a = ac(0, 6.283), r = Math.sqrt(ac()) * 108, s = ac(5, 13) * (1 - r / 260); x.save(); x.translate(128 + Math.cos(a) * r * (1 + .12 * Math.sin(a * 5)), 128 + Math.sin(a) * r * (1 + .12 * Math.cos(a * 4))); x.rotate(ac(0, 3.14)); x.fillStyle = `rgba(255,255,255,${ac(.35, .8)})`; x.beginPath(); x.ellipse(0, 0, s, s * .52, 0, 0, 6.284); x.fill(); x.restore(); }
  x.lineCap = 'round'; for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 + ac(-.12, .12), l = ac(88, 116), k = ac(-.3, .3), f = (t) => [384 + Math.cos(a + k * t) * l * t, 128 + Math.sin(a + k * t) * l * t]; for (let t = .08; t < 1; t += .045) { const [px, py] = f(t), w = 26 * Math.sin(Math.min(1, t * 1.25) * 2.6) * (1 - t * .45); for (const q of [-1, 1]) { x.strokeStyle = 'rgba(255,255,255,.72)'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a + k * t + q * .95) * w, py + Math.sin(a + k * t + q * .95) * w); x.stroke(); } } x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(384, 128); for (let t = .1; t <= 1; t += .1) x.lineTo(...f(t)); x.stroke(); }
  const d = document.createElement('canvas'); d.width = 512; d.height = 256; const y = d.getContext('2d'); y.filter = 'blur(2.4px)'; y.drawImage(c, 0, 0); y.filter = 'none'; const t = new T.CanvasTexture(d); t.anisotropy = 4; return t;
})();
export const TEDUH = Object.assign(new T.ShaderMaterial({
  transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
  uniforms: { pola: { value: pola }, waktu, kuat: KUAT },
  vertexShader: 'attribute vec3 color; varying vec2 vU; varying vec3 vC; varying vec3 vW; void main(){ vU=uv; vC=color; vec4 w=modelMatrix*vec4(position,1.); vec4 m=viewMatrix*w; vW=vec3(w.xz,-m.z); gl_Position=projectionMatrix*m; }',
  fragmentShader: 'uniform sampler2D pola; uniform float waktu, kuat; varying vec2 vU; varying vec3 vC; varying vec3 vW; void main(){ vec2 g=vec2(sin(waktu*1.1+vW.x*.4+vW.y*.2),cos(waktu*.9+vW.y*.45))*.0045; float d=vC.g>.5?smoothstep(0.,.35,.5-abs(vU.x-.5))*(1.-smoothstep(.8,1.,vU.y)):texture2D(pola,vU+g).r; d*=vC.r*kuat*(1.-smoothstep(70.,120.,vW.z)); if(d<.01) discard; gl_FragColor=vec4(mix(vec3(1.),vec3(.585,.62,.74),min(d,1.)),1.); }'
}), { tekstur: true, halus: true });

// arah bayangan per satuan tinggi, diatur sebelum menyusun satu adegan. D = letak matahari dari pemain, balik = adegan yang diputar setengah lingkaran
const arah = [0, 0]; export const aturTeduh = (D, balik = false) => { arah[0] = -D[0] / D[1] * (balik ? -1 : 1); arah[1] = -D[2] / D[1] * (balik ? -1 : 1); };
// L = [{ x, y, z, h, r, nyiur, b }] pohon dalam satu gabungan: h tinggi tajuk, r jari-jari tajuk, b tebal batang. tinggi(x, z) = tinggi permukaan (untuk jembatan)
export function susunTeduh(L, tinggi) {
  const position = [], uv = [], color = [], normal = [], tambah = (P, U, k, g) => { for (const i of [0, 1, 2, 0, 2, 3]) { position.push(...P[i]); uv.push(...U[i]); color.push(k, g, 0); normal.push(0, 1, 0); } };
  const [ax, az] = arah, pj = Math.hypot(ax, az) || 1, ux = ax / pj, uz = az / pj, lt = 1.13;
  for (const p of L) { p.cx = p.x + ax * p.h; p.cz = p.z + az * p.h; }
  for (const p of L) { let n = 0; for (const q of L) if (q !== p) n += Math.max(0, 1 - Math.hypot(p.cx - q.cx, p.cz - q.cz) / ((p.r + q.r) * .8)); const k = 1 / (1 + n * .55), R = p.r * 1.12, m = tinggi ? 5 : 1, y = (x, z) => p.y + lt * .1 + (tinggi ? Math.max(0, tinggi(x, z)) : 0);
    // tajuk: dipanjangkan sedikit searah cahaya, gambarnya diputar acak supaya tidak seragam
    const s = Math.sin(p.x * 3.7 + p.z * 5.1) * 3.14, cs = Math.cos(s), sn = Math.sin(s), T_ = (a, b) => { const X = p.cx + (ux * a * 1.22 - uz * b) * R, Z = p.cz + (uz * a * 1.22 + ux * b) * R; return [X, y(X, Z), Z]; }, U_ = (a, b) => [(p.nyiur ? .75 : .25) + (a * cs - b * sn) * .172, .5 + (a * sn + b * cs) * .344];
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const a0 = i / m * 2 - 1, a1 = (i + 1) / m * 2 - 1, b0 = j / m * 2 - 1, b1 = (j + 1) / m * 2 - 1; tambah([T_(a0, b0), T_(a0, b1), T_(a1, b1), T_(a1, b0)], [U_(a0, b0), U_(a0, b1), U_(a1, b1), U_(a1, b0)], k, 0); }
    if (p.b) { const w = p.b, t = (a, q) => { const X = p.x + ax * p.h * a - uz * q * w, Z = p.z + az * p.h * a + ux * q * w; return [X, y(X, Z) - .005, Z]; }; tambah([t(0, -1), t(0, 1), t(1, 1), t(1, -1)], [[0, 0], [1, 0], [1, 1], [0, 1]], .85, 1); } }
  return { position, normal, uv, color };
}
