// CAHAYA DAN WARNA: nada warna hangat, matahari pagi, kabut kebiruan, dan pendar lembut. Dipakai bersama oleh semua babak.
import * as T from 'three';
import { mutu } from './mutu.js';

// nada warna dihitung di bahan masing-masing, jadi tidak perlu menggambar layar dua kali. toneMappingExposure dipakai sebagai kuatnya: 1 siang, .3 malam
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\( vec3 color \) \{[^}]*\}/, `vec3 CustomToneMapping( vec3 color ) {
	float e = toneMappingExposure, l = dot( color, vec3( .2126, .7152, .0722 ) );
	vec3 g = max( mix( vec3( l ), color, 1. + .11 * e ), 0. ) * mix( vec3( 1. ), vec3( 1.07, 1.03, .98 ), e );
	vec3 p = sqrt( g ); p = mix( p, p * p * ( 3. - 2. * min( p, 1. ) ), .17 * e );
	vec3 x = max( p - .82, 0. ); p = min( p, .82 ) + x / ( 1. + x / .18 );
	return p * p;
}`);
export const pasangNada = (R) => { R.toneMapping = T.CustomToneMapping; R.toneMappingExposure = 1; R.shadowMap.type = T.PCFShadowMap; };

// ---------- jam hari: 0 siang, .42 sore, .66 senja, 1 malam. semua angka di antaranya dicampur halus ----------
export const SORE = .42;
export const mulus = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
const lin = (c) => { const w = new T.Color(c); return [w.r, w.g, w.b]; }, LANGIT = lin(0xc8dae3);   // warna garis langit di langit.webp
// langit sore dan senja: warna kabut dibagi warna garis langit, supaya garis langit dan kabut tetap menyatu
const rona = (kabut) => lin(kabut).map((v, i) => v / LANGIT[i]);
// urutan angka: kabut, awan bawah, awan atas (kali awan bawah), cahaya langit, cahaya tanah, matahari, nada, bayangan daun, kuat langit, kuat matahari, matahari rendah
const keadaan = (o) => [...lin(o.kabut), ...(o.awan || rona(o.kabut)), ...(o.atas || [1, 1, 1]), ...lin(o.langit), ...lin(o.bumi), ...lin(o.surya), o.nada, o.daun, o.kl, o.ks, o.rendah || 0];
const HARI = [
  [0, keadaan({ kabut: 0xc8dae3, awan: [1, 1, 1], langit: 0xd9e8ff, bumi: 0xc2a67c, surya: 0xffdca8, nada: 1, daun: 1, kl: 1.62, ks: 3 })],
  [.24, keadaan({ kabut: 0xdcd6c6, atas: [.96, .92, .88], langit: 0xe9e4ec, bumi: 0xc2a070, surya: 0xffcd8c, nada: 1, daun: .9, kl: 1.55, ks: 3, rendah: .35 })],
  [SORE, keadaan({ kabut: 0xf0bd8c, atas: [.62, .78, 1.3], langit: 0xffdcc4, bumi: 0xb98d60, surya: 0xffa552, nada: .96, daun: .62, kl: 1.3, ks: 2.9, rendah: .9 })],
  [.56, keadaan({ kabut: 0xd3917e, atas: [.50, .74, 1.40], langit: 0xe3b9c2, bumi: 0x9c7a66, surya: 0xff7f45, nada: .82, daun: .3, kl: 1.05, ks: 1.35, rendah: 1 })],
  [.68, keadaan({ kabut: 0x7d6480, atas: [.55, .8, 1.2], langit: 0xa9a3dc, bumi: 0x94848a, surya: 0xff8a66, nada: .58, daun: .1, kl: .85, ks: .28, rendah: .9 })],
  [.8, keadaan({ kabut: 0x34406a, atas: [.75, .9, 1.05], langit: 0x9aaef0, bumi: 0xa89a90, surya: 0xa9c8ff, nada: .42, daun: .12, kl: .7, ks: .1 })],
  [1, keadaan({ kabut: 0x0f2449, awan: lin(0x2a3f63), langit: 0x9dbcff, bumi: 0xb9a888, surya: 0xa9c8ff, nada: .3, daun: .35, kl: .64, ks: .6 })]];
// lampu padam di babak Peti Purba
const PADAM = keadaan({ kabut: 0x050b18, awan: lin(0x05080f), langit: 0x9dbcff, bumi: 0xb9a888, surya: 0xa9c8ff, nada: .3, daun: .35, kl: .16, ks: .05 });
const kini = new Array(23).fill(0), campur = (a, b, t) => { for (let i = 0; i < 23; i++) kini[i] = a[i] + (b[i] - a[i]) * t; };
export const KUAT = { value: 1 }, ATAS = { value: new T.Color(1, 1, 1) }, rendah = { value: 0 };   // kuat bayangan daun, rona langit atas, matahari rendah
// langit dua rona: bawah mengikuti kabut, atas lebih biru. dipakai semua babak
export function rupaLangit(m) { m.onBeforeCompile = (s) => { s.uniforms.uAtas = ATAS; s.vertexShader = s.vertexShader.replace('void main() {', 'varying float vTinggi;\nvoid main() { vTinggi = normalize(position).y;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec3 uAtas; varying float vTinggi;\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= mix(vec3(1.), uAtas, smoothstep(.06, .62, vTinggi));'); }; return m; }
// h = jam hari 0..1, padam = 0..1 lampu padam. mengatur langit, matahari, dan kabut satu adegan
export function aturCahaya(R, h, { adegan, langit, surya, awan, padam = 0 }) {
  h = Math.min(1, Math.max(0, +h)); let i = 1; while (i < HARI.length - 1 && h > HARI[i][0]) i++; const [a, A] = HARI[i - 1], [b, B] = HARI[i]; campur(A, B, (h - a) / (b - a)); if (padam) campur(kini, PADAM, padam);
  const k = kini, C = (c, n) => c.setRGB(k[n], k[n + 1], k[n + 2]); C(adegan.background, 0); C(adegan.fog.color, 0); if (awan) C(awan.material.color, 3); C(ATAS.value, 6); C(langit.color, 9); C(langit.groundColor, 12); C(surya.color, 15);
  R.toneMappingExposure = k[18]; KUAT.value = k[19]; langit.intensity = k[20]; surya.intensity = k[21]; rendah.value = k[22];
}
// warna air atau benda lain yang berubah menurut jam hari: siang dan sore sama, lalu menggelap. air tetap cokelat teh
const w1 = new T.Color(), w2 = new T.Color(); export const warnaHari = (c, h, siang, malam) => c.copy(w1.set(siang)).lerp(w2.set(malam), mulus(.5, 1, +h));
// lampu sorot kendaraan: bahannya disusun di latar sejak hari mulai sore, jadi tidak patah saat lampunya menyala
export function lampuSorot(R, adegan, kamera, L, kuat) { let siap = false, susun = false; return (h) => { h = +h; const t = mulus(.5, .68, h); if (h > 0 && !siap && !susun && t < .02) { susun = true; L.visible = true; const p = R.compileAsync(adegan, kamera); L.visible = false; p.then(() => (siap = true), () => (siap = true)); } L.visible = t > 0; L.intensity = kuat * t; return t; }; }
// matahari mengikuti pemain. D = letak matahari dari pemain, makin sore makin rendah. digeser per langkah kecil supaya tepi bayangan tidak bergetar
export function ikutSurya(surya, x, y, z, D) { const q = (v) => Math.round(v * 8) / 8, r = rendah.value, a = 1 + .22 * r, b = 1 - .5 * r; x = q(x); z = q(z); surya.position.set(x + D[0] * a, y + D[1] * b, z + D[2] * a); surya.target.position.set(x, y, z); }
export function pasangBayangan(surya, lebar = 15) { surya.castShadow = true; surya.shadow.mapSize.set(1024, 1024); surya.shadow.bias = -.0003; surya.shadow.normalBias = .02; surya.shadow.radius = 1.15; Object.assign(surya.shadow.camera, { left: -lebar, right: lebar, top: lebar, bottom: -lebar, near: 1, far: 75 }); }

// pendar lembut: gambar di layar disalin, bagian terangnya dikaburkan di ukuran kecil, lalu ditambahkan. hanya di mutu tertinggi
let salin = null, P = null; const segi = new T.Mesh(new T.PlaneGeometry(2, 2)), K = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), u2 = new T.Vector2(); segi.frustumCulled = false;
const V = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', bahan = (f, u, lain) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: u, vertexShader: V, fragmentShader: f, ...lain });
function siapPendar(w, h) {
  if (salin) { salin.dispose(); P.a.dispose(); P.b.dispose(); } salin = new T.FramebufferTexture(w, h); salin.minFilter = salin.magFilter = T.LinearFilter; const rt = () => new T.WebGLRenderTarget(Math.max(1, w >> 3), Math.max(1, h >> 3), { depthBuffer: false, generateMipmaps: false });
  P = P || { t: bahan('uniform sampler2D g; uniform vec2 a; varying vec2 v; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++) c+=texture2D(g,v+a*vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)).rgb; c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.80,1.02,l),1.); }', { g: { value: null }, a: { value: new T.Vector2() } }), k: bahan('uniform sampler2D g; uniform vec2 a; varying vec2 v; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-5;i<=5;i++){ float f=float(i), k=exp(-f*f*.09); s+=texture2D(g,v+a*f).rgb*k; w+=k; } gl_FragColor=vec4(s/w,1.); }', { g: { value: null }, a: { value: new T.Vector2() } }), j: bahan('uniform sampler2D g; uniform float n; varying vec2 v; void main(){ gl_FragColor=vec4(texture2D(g,v).rgb*vec3(1.,.93,.80)*n,1.); }', { g: { value: null }, n: { value: .3 } }, { transparent: true, blending: T.AdditiveBlending }) };
  P.a = rt(); P.b = rt(); P.t.uniforms.a.value.set(2 / w, 2 / h); P.w = w; P.h = h;
}
const lukis = (R, m, ke) => { segi.material = m; R.setRenderTarget(ke); R.render(segi, K); };
export function gambarkan(R, adegan, kamera) {
  R.render(adegan, kamera); if (mutu.efek < 2) return; R.getDrawingBufferSize(u2); if (!P || P.w !== u2.x || P.h !== u2.y) siapPendar(u2.x, u2.y);
  const oto = R.autoClear, b = R.shadowMap.needsUpdate; R.shadowMap.needsUpdate = false; R.copyFramebufferToTexture(salin); R.autoClear = false; P.t.uniforms.g.value = salin; lukis(R, P.t, P.a);
  const w = P.a.width, h = P.a.height; P.k.uniforms.g.value = P.a.texture; P.k.uniforms.a.value.set(1.3 / w, 0); lukis(R, P.k, P.b); P.k.uniforms.g.value = P.b.texture; P.k.uniforms.a.value.set(0, 1.3 / h); lukis(R, P.k, P.a);
  P.j.uniforms.g.value = P.a.texture; P.j.uniforms.n.value = .22 + .2 * Math.min(1, (1 - R.toneMappingExposure) / .7); lukis(R, P.j, null); R.autoClear = oto; R.shadowMap.needsUpdate = b;
}
