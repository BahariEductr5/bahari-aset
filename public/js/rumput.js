// RUMPUT DAN BUNGA LIAR: gumpalan rumput yang selalu mengitari pemain. Tempat tumbuh dan warnanya dibaca dari peta tanah berumput,
// yang dipotret sekali dari atas, jadi rumput tidak pernah tumbuh di jalan, ubin, lantai, atau air.
import * as T from 'three';
import { RUMPUT, TANAM, waktu } from './tanaman.js';
import { mutu } from './mutu.js';

let bn = 991; const ac = (a = 0, b = 1) => { bn = (bn * 16807) % 2147483647; return a + (b - a) * bn / 2147483647; };

// potret tanah berumput dari atas. petak = [{ o, x0, x1, z0, z1 }]: o = kelompok benda yang dipotret (null = seluruh adegan). satu petak satu baris pada gambar
function petaRumput(R, adegan, petak, px) {
  const { x0, x1, z0, z1 } = petak[0], W = Math.round((x1 - x0) * px), H = Math.round((z1 - z0) * px), rt = new T.WebGLRenderTarget(W, H * petak.length, { generateMipmaps: false }), kam = new T.OrthographicCamera(x0 - (x0 + x1) / 2, x1 - (x0 + x1) / 2, (z1 - z0) / 2, (z0 - z1) / 2, 0, 3.4);
  kam.up.set(0, 0, -1); kam.position.set((x0 + x1) / 2, 1.3, (z0 + z1) / 2); kam.lookAt((x0 + x1) / 2, -9, (z0 + z1) / 2); kam.updateMatrixWorld(); kam.updateProjectionMatrix(); const M = new T.Matrix4().multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse);
  const hijau = new T.MeshBasicMaterial({ map: RUMPUT.map, vertexColors: true }), hitam = new T.MeshBasicMaterial({ color: 0, side: T.DoubleSide }), balik = [], letak = petak.map((p) => p.o && p.o.position.clone()), latar = adegan.background, kabut = adegan.fog, warna = R.getClearColor(new T.Color()), alfa = R.getClearAlpha(), otomatis = R.shadowMap.autoUpdate;
  adegan.traverse((o) => { if (!(o.isMesh || o.isSprite || o.isPoints || o.isLine)) return; if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.material === TANAM || o.material.transparent || o.material.fog === false) { balik.push([o, 'visible', o.visible]); o.visible = false; } else { balik.push([o, 'material', o.material]); o.material = o.material === RUMPUT ? hijau : hitam; } });
  if (petak[0].o) for (const o of adegan.children) if (!petak.some((p) => p.o === o)) { balik.push([o, 'visible', o.visible]); o.visible = false; }
  for (const p of petak) if (p.o) { balik.push([p.o, 'visible', p.o.visible]); p.o.position.set(0, 0, 0); }
  adegan.background = null; adegan.fog = null; R.shadowMap.autoUpdate = false; R.setClearColor(0, 1); R.setRenderTarget(rt); R.clear(); const oto = R.autoClear; R.autoClear = false;
  petak.forEach((p, i) => { for (const q of petak) if (q.o) q.o.visible = q === p; rt.viewport.set(0, H * i, W, H); rt.scissor.set(0, H * i, W, H); rt.scissorTest = true; R.setRenderTarget(rt); R.render(adegan, kam); });
  R.autoClear = oto; for (const [o, k, v] of balik.reverse()) o[k] = v; petak.forEach((p, i) => p.o && p.o.position.copy(letak[i])); adegan.background = latar; adegan.fog = kabut; R.setRenderTarget(null); R.setClearColor(warna, alfa); R.shadowMap.autoUpdate = otomatis; hijau.dispose(); hitam.dispose(); return { gambar: rt.texture, M };
}

// satu gumpal rumput: beberapa helai segitiga yang melengkung keluar. y = 0 pangkal, 1 ujung
function gumpal(n) { const P = [], W = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + ac(-.5, .5), r = ac(.03, .24), x = Math.cos(a) * r, z = Math.sin(a) * r, l = ac(.045, .07), c = a + 1.57 + ac(-.5, .5), dx = Math.cos(c) * l, dz = Math.sin(c) * l, h = ac(.6, 1), m = ac(.12, .34); P.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + Math.cos(a) * m, h, z + Math.sin(a) * m); W.push(0, 0, 0, 0, 0, 0, 0, 0, 0); } return [P, W]; }
// bunga liar: dua tangkai dengan kepala lima mahkota menghadap ke atas. warna: x = 1 mahkota, y = 1 tengah bunga
function kuntum() { const P = [], W = []; for (const [bx, bz, h, s] of [[0, 0, 1, 1], [.13, .07, .74, .8]]) { P.push(bx - .012, 0, bz, bx + .012, 0, bz, bx, h, bz); W.push(0, 0, 0, 0, 0, 0, 0, 0, 0); for (let i = 0; i < 5; i++) { const a = i * 1.2566, R = .15 * s, f = (t, r, y) => [bx + Math.cos(a + t) * r, h + y, bz + Math.sin(a + t) * r]; P.push(bx, h - .01, bz, ...f(-.5, R, .035), ...f(.5, R, .035)); W.push(1, 0, 0, 1, 0, 0, 1, 0, 0); } for (let i = 0; i < 3; i++) { const a = i * 2.094; P.push(bx + Math.cos(a) * .045 * s, h + .03, bz + Math.sin(a) * .045 * s); W.push(0, 1, 0); } } return [P, W]; }

const LETAK = `attribute vec4 letak; attribute vec3 bagian; uniform sampler2D uPeta; uniform mat4 uM; uniform vec4 uPusat, uPemain; uniform vec3 uBidang; uniform float uWaktu, uTinggi, uBaris; uniform int uUrut[10]; varying vec3 vRumput;
float gelombang(vec2 p){ return .5+.25*sin(p.x*.21+sin(p.y*.17)*2.1)+.25*sin(p.y*.27-p.x*.09+sin(p.x*.13)*2.4); }
void main() {`;
const TUMBUH = (bunga) => `vec3 transformed=vec3(0.); vRumput=vec3(0.); {
  vec2 w=uPusat.xy+(fract(letak.xy-uPusat.xy/uPusat.z+.5)-.5)*uPusat.z, q=w; float baris=0.;
  if(uBaris>1.){ float k=floor((w.y+uBidang.x*.5)/uBidang.x); int i=int(k-uBidang.y); baris=(i<0||i>9)?-1.:float(uUrut[i]); q.y=w.y-k*uBidang.x; }
  vec2 u=(uM*vec4(q.x,0.,q.y,1.)).xy*.5+.5; if(baris>=0.&&u.x>.002&&u.x<.998&&u.y>.002&&u.y<.998){
    vec3 tn=textureLod(uPeta,vec2(u.x,(u.y+baris)/uBaris),0.).rgb; float g=gelombang(w), g2=gelombang(w.yx*2.7+13.), jauh=length(w-uPusat.xy)/(uPusat.z*.5), kering=smoothstep(.95,1.25,tn.r/max(tn.g,.01));
    float ada=smoothstep(.04,.09,tn.g)*(1.-smoothstep(.70,1.,jauh)); ${bunga ? 'float tm=smoothstep(.56,.68,g2)*step(kering,.7); ada*=tm;' : ''}
    if(ada>.02){ float h=uTinggi*mix(.62,1.5,g*g2*1.7)*(.65+.7*letak.z)*mix(1.,.62,kering)*ada${bunga ? '*.55+.20*ada' : ''}; float a=letak.w*6.2832, c=cos(a), s=sin(a); vec3 p=position; p.xz=mat2(c,-s,s,c)*p.xz*${bunga ? '(.75+.5*letak.z)' : 'mix(.8,1.25,letak.z)'};
      float t=uWaktu, hembus=sin(t*1.25+w.x*.24+w.y*.16)*.5+.5; vec2 ayun=vec2(.16,.07)*(hembus*hembus*1.5-.25)+vec2(sin(t*3.1+w.x*1.7+letak.w*6.),cos(t*2.7+w.y*1.9))*.035;
      vec2 j=w-uPemain.xy; float dj=length(j); ayun+=j/max(dj,.05)*(1.-smoothstep(.25,1.05,dj))*.75; float y2=p.y*p.y; p.xz+=ayun*y2*mix(.7,1.5,h/.6); p.y*=1.-min(.5,dot(ayun,ayun)*.35)*y2;
      transformed=vec3(w.x+p.x,uBidang.z+p.y*h,w.y+p.z);
      ${bunga ? 'float wr=fract(g*5.3+letak.z*.35); vec3 mk=wr<.42?vec3(.95,.66,.06):wr<.74?vec3(.92,.90,.84):vec3(.62,.36,.72); vRumput=mix(mix(tn*.7,tn*1.3,p.y),mk,bagian.x); vRumput=mix(vRumput,vec3(.80,.42,.05),bagian.y);'
    : 'vec3 pucuk=tn*mix(1.18,1.75,letak.z*.6+g2*.4)+vec3(.035,.030,0.)*g; vRumput=mix(tn*.58,pucuk,position.y);'} } } }`;
const DEPAN = T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0');

export const arahRumput = { nilai: null };   // diisi mode foto: rumput mengikuti arah kamera foto
// S = lebar daerah yang ditumbuhi di sekitar pemain, n = [gumpal rumput, bunga], y = tinggi tanah
export function buatRumput(R, adegan, { petak, S = 36, n = [5400, 700], y = 0, tinggi = .5, px = 7, maju = 9 }) {
  const { gambar, M } = petaRumput(R, adegan, petak, px), pakai = { uPeta: { value: gambar }, uM: { value: M }, uPusat: { value: new T.Vector4(0, 0, S, 0) }, uPemain: { value: new T.Vector4() }, uBidang: { value: new T.Vector3(petak[0].z1 - petak[0].z0, 0, y) }, uWaktu: waktu, uTinggi: { value: tinggi }, uBaris: { value: petak.length }, uUrut: { value: new Array(10).fill(-1) } };
  const jadi = ([P, W], banyak, bunga) => { const g = new T.InstancedBufferGeometry(), L = new Float32Array(banyak * 4).map(() => ac()); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('bagian', new T.Float32BufferAttribute(W, 3)); g.setAttribute('letak', new T.InstancedBufferAttribute(L, 4)); g.instanceCount = banyak; const b = new T.MeshLambertMaterial({ side: T.DoubleSide }); b.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, pakai); sh.vertexShader = sh.vertexShader.replace('void main() {', LETAK).replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>', TUMBUH(bunga)); sh.fragmentShader = 'varying vec3 vRumput;\n' + sh.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=vRumput;').replace('#include <normal_fragment_begin>', DEPAN); }; b.customProgramCacheKey = () => 'rumput' + (bunga ? 1 : 0); const m = new T.Mesh(g, b); m.frustumCulled = false; m.receiveShadow = true; m.userData.rumput = true; adegan.add(m); return m; };
  const A = jadi(gumpal(7), n[0], false), B = jadi(kuntum(), n[1], true); let lv = -1;
  return { A, B, pakai, ikut(x, z, arah, k0, urut) { if (arahRumput.nilai !== null) arah = arahRumput.nilai; if (lv !== mutu.efek) { lv = mutu.efek; const f = [.26, .6, 1][lv]; A.geometry.instanceCount = Math.round(n[0] * f); B.geometry.instanceCount = Math.round(n[1] * f); } pakai.uPusat.value.set(x + Math.sin(arah) * maju, z + Math.cos(arah) * maju, S, 0); pakai.uPemain.value.set(x, z, 0, 0); if (urut) { pakai.uBidang.value.y = k0; for (let i = 0; i < 10; i++) pakai.uUrut.value[i] = urut[i] ?? -1; } } };
}
