// LAMPU MALAM: jendela dan bola lampu berpijar, pendar cahaya, dan bercak terang di lantai. nyalakan(h) mengikuti jam hari: tiap lampu punya saat menyalanya sendiri.
import * as T from 'three';
export const uMalam = { value: 0 }, HANGAT = 0xffd08a, JENDELA = 0xffb347, MERAH = 0xff2f1c, HIJAU = 0x35ff7a, PUTIH = 0xf2f6ff;
const tinggi = { value: 800 }, saklar = [], lin = (c, f) => { const w = new T.Color(c); return [w.r * f, w.g * f, w.b * f]; };
const AWAL_NYALA = .44;
export function nyalakan(h) { uMalam.value = +h; for (const o of saklar) o.visible = uMalam.value > AWAL_NYALA; }
// kapan satu lampu mulai menyala: jendela rumah dulu, lalu lampu teras, jalan, dan jembatan, lampu kendaraan di tengahnya. lampu yang berdekatan menyala berurutan
const kapan = (c, x, z) => { const g = (f) => .5 + .5 * Math.sin(x * f + 1.3) * Math.cos(z * f * .83 + .4); return c === JENDELA ? .45 + .16 * g(.9) : c === HANGAT ? .52 + .17 * g(.21) : .55; }, NYALA_ = 'float nyalaKini(float m){ return smoothstep(m, m + .045, uMalam); }';

// bahan benda yang berpijar saat malam; siang tampil seperti benda biasa
export const NYALA = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
NYALA.onBeforeCompile = (s) => { s.uniforms.uMalam = uMalam; s.vertexShader = s.vertexShader.replace('void main() {', 'uniform float uMalam; attribute float mula; attribute vec3 pijar; varying vec3 vPijar; ' + NYALA_ + '\nvoid main() { vPijar = pijar * nyalaKini(mula);'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vPijar;\nvoid main() {').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vPijar;'); };
const kabut = 'float kb = exp(-vJ * .011);';
const PENDAR = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: tinggi, uMalam }, vertexShader: 'attribute float besar, mula; attribute vec3 color; varying vec3 vC; varying float vJ; uniform float uT, uMalam; ' + NYALA_ + ' void main(){ vC = color * nyalaKini(mula); vec4 p = modelViewMatrix * vec4(position, 1.); vJ = -p.z; p.xyz += normalize(-p.xyz) * .25; gl_Position = projectionMatrix * p; float s = length(modelMatrix[0].xyz); gl_PointSize = min(uT * .34, besar * s * projectionMatrix[1][1] * uT * .5 / max(.5, vJ)); }', fragmentShader: `varying vec3 vC; varying float vJ; void main(){ float r = length(gl_PointCoord - .5) * 2.; if (r > 1.) discard; ${kabut} float a = pow(1. - r, 2.6) * .85 + smoothstep(.22, .0, r) * .7; gl_FragColor = vec4(vC * a * kb * mix(.42, 1., smoothstep(3., 16., vJ)), 1.); #include <colorspace_fragment>\n }`.replace(' #include', '\n#include') });
const SOROT = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { uMalam }, vertexShader: 'attribute float mula; attribute vec3 color; varying vec3 vC; varying vec2 vU; varying float vJ; uniform float uMalam; ' + NYALA_ + ' void main(){ vC = color * nyalaKini(mula); vU = uv * 2. - 1.; vec4 p = modelViewMatrix * vec4(position, 1.); vJ = -p.z; gl_Position = projectionMatrix * p; }', fragmentShader: `varying vec3 vC; varying vec2 vU; varying float vJ; void main(){ float r = length(vU); if (r > 1.) discard; ${kabut} gl_FragColor = vec4(vC * pow(1. - r * r, 2.) * .3 * kb, 1.);\n#include <colorspace_fragment>\n }` });

// tandai benda: c = warna saat menyala, f = terang, pendar = lebar pendar
export const nyala = (m, c = JENDELA, f = 1, pendar = 0) => { m.userData.nyala = [c, f]; if (pendar) m.userData.pendar = pendar; return m; };
const KOSONG = new T.BufferGeometry(), NIR = new T.MeshBasicMaterial();
// bercak terang di lantai pada (x, y, z), jari-jari r (rz bila lonjong)
export const sorot = (g, x, y, z, r, c = HANGAT, f = 1, rz = r) => { const m = new T.Mesh(KOSONG, NIR); m.position.set(x, y, z); m.scale.set(r, 1, rz); m.userData.sorot = [c, f]; g.add(m); return m; };
// bola lampu bergantung: siang putih susu, malam berpendar dan menerangi lantai
export const bohlam = (g, bentuk, x, y, z, { r = .08, c = HANGAT, pendar = 1.6, lantai, luas = 2.6, f = 1.6 } = {}) => { nyala(bentuk(new T.SphereGeometry(r, 9, 7), 0xfdf6e4, x, y, z, g, true), c, f, pendar); if (lantai != null) sorot(g, x, lantai, z, luas, c); };

export const baru = () => ({ p: [], n: [], c: [], j: [], hp: [], hc: [], hs: [], sp: [], su: [], sc: [], jm: [], hm: [], sm: [] });
const pusat = new T.Vector3(), besar = new T.Vector3();
export function kumpul(L, o) { // dipanggil gabung() untuk tiap benda bertanda; true = benda selesai ditangani
  const u = o.userData; if (u.sorot) { const [c, f] = u.sorot, w = lin(c, f), k = o.matrixWorld.elements, m = kapan(c, k[12], k[14]); for (const [a, b] of [[-1, -1], [-1, 1], [1, 1], [-1, -1], [1, 1], [1, -1]]) { pusat.set(a, 0, b).applyMatrix4(o.matrixWorld); L.sp.push(pusat.x, pusat.y, pusat.z); L.su.push(a / 2 + .5, b / 2 + .5); L.sc.push(...w); L.sm.push(m); } return true; }
  if (!u.nyala) return false; const [c, f] = u.nyala, w = lin(c, f), g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); if (!o.material.halus) g.computeVertexNormals(); g.applyMatrix4(o.matrixWorld); const k = o.material.color, n = g.attributes.position.count; L.p.push(g.attributes.position.array); L.n.push(g.attributes.normal.array); const C = new Float32Array(n * 3), J = new Float32Array(n * 3); for (let i = 0; i < n; i++) { C.set([k.r, k.g, k.b], i * 3); J.set(w, i * 3); } L.c.push(C); L.j.push(J); g.computeBoundingBox(); g.boundingBox.getCenter(pusat); const mula = kapan(c, pusat.x, pusat.z); L.jm.push(new Float32Array(n).fill(mula));
  if (u.pendar) { L.hm.push(mula); L.hp.push(pusat.x, pusat.y, pusat.z); L.hc.push(...lin(c, .8)); L.hs.push(u.pendar * o.matrixWorld.getMaxScaleOnAxis() / Math.max(o.scale.x, 1e-6)); } return true;
}
export function pasang(L, m) {
  const gb = (a, k = 3) => { const r = new Float32Array(a.reduce((s, x) => s + x.length, 0)); let i = 0; for (const x of a) { r.set(x, i); i += x.length; } return new T.BufferAttribute(r, k); }, fa = (a, k) => new T.Float32BufferAttribute(a, k);
  if (L.p.length) { const g = new T.BufferGeometry(); g.setAttribute('position', gb(L.p)); g.setAttribute('normal', gb(L.n)); g.setAttribute('color', gb(L.c)); g.setAttribute('pijar', gb(L.j)); g.setAttribute('mula', gb(L.jm, 1)); m.add(new T.Mesh(g, NYALA)); }
  if (L.hp.length) { const g = new T.BufferGeometry(); g.setAttribute('position', fa(L.hp, 3)); g.setAttribute('color', fa(L.hc, 3)); g.setAttribute('besar', fa(L.hs, 1)); g.setAttribute('mula', fa(L.hm, 1)); const o = new T.Points(g, PENDAR); o.renderOrder = 4; o.onBeforeRender = (r) => { tinggi.value = r.domElement.height; }; o.visible = uMalam.value > AWAL_NYALA; saklar.push(o); m.add(o); }
  if (L.sp.length) { const g = new T.BufferGeometry(); g.setAttribute('position', fa(L.sp, 3)); g.setAttribute('uv', fa(L.su, 2)); g.setAttribute('color', fa(L.sc, 3)); g.setAttribute('mula', fa(L.sm, 1)); const o = new T.Mesh(g, SOROT); o.renderOrder = 2; o.visible = uMalam.value > AWAL_NYALA; saklar.push(o); m.add(o); }
}
