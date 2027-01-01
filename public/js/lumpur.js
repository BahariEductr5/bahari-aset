// JALAN TANAH BERLUBANG: lubang cekung, genangan, alur ban, dan tanah di tepi jalan. Semua bentuk dan gambarnya dihitung sendiri, tanpa unduhan tambahan.
// Warna dan suasananya mengikuti foto jalan di Tanjab Barat kiriman Pak Rahmat. Tekstur tanah dan semen memakai yang sudah ada.
// Cara kerjanya: 12 bentuk tak beraturan disimpan sebagai peta jarak ke tepi (uBentuk). Permukaan jalan dipotong memakai peta itu, lalu mangkuk tanah yang titik-titiknya turun dipasang di bawahnya.
import * as T from 'three';
import { TANAH, SEMENAN, BANGUN, lapisi, waktu } from './tanaman.js';
import { buatAir, pola } from './air.js';

const acak = (a = 0, b = 1) => a + Math.random() * (b - a), jepit = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mulus = (a, b, v) => { v = jepit((v - a) / (b - a)); return v * v * (3 - 2 * v); }, antara = (a, b, t) => a + (b - a) * t;
const benih = (b) => () => (b = (b * 16807) % 2147483647) / 2147483647, lin = (h, k = 1) => { const c = new T.Color(h); return [c.r * k, c.g * k, c.b * k]; }, camp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * jepit(t));
// derau halus dari tabel 256 x 256, supaya petak jalan cepat disusun di HP
const TB = (() => { const r = benih(90210), t = new Float32Array(65536); for (let i = 0; i < 65536; i++) t[i] = r(); return t; })(), kabut = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, f = u * u * (3 - 2 * u), g = v * v * (3 - 2 * v), a = (j & 255) << 8, b = ((j + 1) & 255) << 8, c = i & 255, d = (i + 1) & 255; return (TB[a + c] * (1 - f) + TB[a + d] * f) * (1 - g) + (TB[b + c] * (1 - f) + TB[b + d] * f) * g; };
// warna dari foto: k = 1,72 mengimbangi tekstur tanah yang rata-ratanya .58
const KT = 1.72, JINGGA = 0xb48558, KREM = 0xd6bd94, MERAH = 0xa5673f, KERIKIL = [0xb7aca3, 0x93867d, 0xd2c8bd];

// ---------- 12 bentuk tak beraturan: 0-3 bercabang, 4-7 memanjang searah jalan, 8-11 gumpalan berteluk ----------
const S = 64, KOL = 4, BAR = 3; export const BENTUK = KOL * BAR;
const MEDAN = Array.from({ length: BENTUK }, (_, k) => {
  const r = benih(5077 + k * 1931), R = (a, b) => a + r() * (b - a), isi = [], teluk = [], jenis = k >> 2;
  if (jenis === 0) { let x = R(-.15, .15), z = -.55, a = R(-.3, .3); for (let i = 0; i < 5; i++) { isi.push([x, z, R(.15, .27)]); if (i && i < 4) { const q = r() < .5 ? -1 : 1, p = R(.24, .36); isi.push([x + q * p, z + R(-.12, .2), R(.09, .15)], [x + q * p * 1.65, z + R(-.05, .34), R(.05, .1)]); } a += R(-.7, .7); x = jepit(x + Math.sin(a) * .2, -.35, .35); z += R(.22, .31); } for (let i = 0; i < 3; i++) isi.push([R(-.75, .75), R(-.8, .8), R(.035, .075)]); }
  else if (jenis === 1) { let x = R(-.2, .2); for (let i = 0; i < 7; i++) { isi.push([x, -.72 + i * .24, R(.1, .25) * (i % 6 ? 1 : .6)]); x = jepit(x + R(-.2, .2), -.45, .45); } for (let i = 0; i < 3; i++) isi.push([R(-.6, .6), R(-.8, .8), R(.03, .09)]); teluk.push([R(.25, .5) * (r() < .5 ? -1 : 1), R(-.3, .3), .17]); }
  else { for (let i = 0; i < 4; i++) { const a = i * 1.57 + R(-.5, .5), d = R(.16, .36); isi.push([Math.cos(a) * d, Math.sin(a) * d, R(.27, .42)]); } for (let i = 0; i < 3; i++) { const a = R(0, 6.28); teluk.push([Math.cos(a) * .74, Math.sin(a) * .74, R(.13, .25)]); } for (let i = 0; i < 2; i++) { const a = R(0, 6.28); isi.push([Math.cos(a) * .7, Math.sin(a) * .74, R(.07, .14)]); } }
  const lebur = (a, b, h) => { const t = jepit(.5 + .5 * (b - a) / h); return b + (a - b) * t - h * t * (1 - t); }, d = new Float32Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x = (i + .5) / S * 2 - 1, z = (j + .5) / S * 2 - 1, wx = x + (kabut(x * 3.1 + k * 7, z * 3.1) - .5) * .2, wz = z + (kabut(x * 3.1, z * 3.1 + k * 9) - .5) * .2; let s = 9; for (const [a, b, c] of isi) s = lebur(s, Math.hypot(wx - a, wz - b) - c, .11); for (const [a, b, c] of teluk) s = -lebur(-s, Math.hypot(wx - a, wz - b) - c, .07); s += (kabut(x * 7 + k * 3, z * 7 + 5) - .5) * .11 + (kabut(x * 15 + 3, z * 15 + k) - .5) * .05; d[j * S + i] = Math.min(-s, .93 - Math.max(Math.abs(x), Math.abs(z))); }
  return d;
});
// nilai peta pada (u, v) di -1..1: positif di dalam, nol di tepi
const nilai = (k, u, v) => { const x = jepit((u + 1) / 2 * S - .5, 0, S - 1.001), y = jepit((v + 1) / 2 * S - .5, 0, S - 1.001), i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, d = MEDAN[k], o = j * S + i; return (d[o] * (1 - f) + d[o + 1] * f) * (1 - g) + (d[o + S] * (1 - f) + d[o + S + 1] * f) * g; };
const bentukT = (() => { const d = new Uint8Array(S * KOL * S * BAR); for (let k = 0; k < BENTUK; k++) for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) d[((k >> 2) * S + j) * S * KOL + (k % KOL) * S + i] = Math.round(jepit(.5 + MEDAN[k][j * S + i]) * 255); const t = new T.DataTexture(d, S * KOL, S * BAR, T.RedFormat); t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; })();
const uvBentuk = (k, u, v) => [(k % KOL + jepit(u * .5 + .5, .012, .988)) / KOL, ((k >> 2) + jepit(v * .5 + .5, .012, .988)) / BAR];

// lubang rintangan yang sedang terpasang: uLb = (x, z, setengah lebar, setengah panjang), uBr = (cos, sin, nomor bentuk, 1 bila papan)
const JAUH = -1e5, uLb = { value: [0, 1].map(() => new T.Vector4(JAUH, JAUH, 1, 1)) }, uBr = { value: [0, 1].map(() => new T.Vector4(1, 0, 0, 0)) }, uBentuk = { value: bentukT }, uZg = { value: JAUH }, uPeta = { value: null };   // uZg = letak genangan bernomor

// ---------- bahan jalan ----------
const LUBANG = `uniform vec4 uLb[2], uBr[2]; uniform sampler2D uBentuk;
float lubangDi(vec2 p,int i){ vec2 q=p-uLb[i].xy; q=vec2(uBr[i].x*q.x+uBr[i].y*q.y,uBr[i].x*q.y-uBr[i].y*q.x)/uLb[i].zw; if(max(abs(q.x),abs(q.y))>.98) return -.5; return uBr[i].w>.5?.3:textureLod(uBentuk,(vec2(mod(uBr[i].z,4.),floor(uBr[i].z*.25))+q*.5+.5)/vec2(4.,3.),0.).r-.5; }
`;
const POTONG = 'for(int i=0;i<2;i++){ float d=lubangDi(vDn,i); if(d>0.) discard; if(uBr[i].w<.5) diffuseColor.rgb*=mix(vec3(.70,.645,.60),vec3(1.),smoothstep(0.,.30,-d)); }';
const pasang = (sh) => { Object.assign(sh.uniforms, { uLb, uBr, uBentuk, uZg, uPeta, uPola: { value: pola } }); sh.vertexShader = 'varying vec2 vDn;\n' + sh.vertexShader.replace('#include <begin_vertex>\n', '#include <begin_vertex>\n vDn=(modelMatrix*vec4(transformed,1.)).xz;\n'); sh.fragmentShader = 'varying vec2 vDn;\n' + LUBANG + sh.fragmentShader.replace('#include <color_fragment>\n', '#include <color_fragment>\n ' + POTONG + '\n'); };
const bahan = (asal, f, kunci) => { const m = Object.assign(asal.clone(), { halus: true, tekstur: true }); m.onBeforeCompile = f; m.customProgramCacheKey = () => kunci; return m; };
export const SEMEN_JALAN = Object.assign(bahan(SEMENAN, pasang, 'semenJalan'), { ubin: 7.5 }), PAPAN_JALAN = bahan(BANGUN, (sh) => { lapisi(sh); pasang(sh); }, 'papanJalan');
// uv.x = jarak ke alur ban terdekat + sandi tinggi, uv.y = nomor petak; -1 mangkuk lubang kecil, -2 tanah tepi dan mangkuk besar
const v3 = (h) => `vec3(${lin(h).map((v) => v.toFixed(3))})`;
export const TANAH_JALAN = bahan(TANAH, (sh) => {
  pasang(sh); sh.vertexShader = 'uniform vec4 uLb[2], uBr[2]; uniform float uZg; varying float vO, vLap, vRata; varying vec2 vPt;\n' + sh.vertexShader.replace('#include <begin_vertex>\n', `#include <begin_vertex>
 { float z0=modelMatrix[3].z, zw=position.z+z0, rz=1.-smoothstep(3.,4.2,abs(zw-uZg)), rl=0.; vLap=uv.y; vO=fract(uv.x)/.9; for(int i=0;i<2;i++){ vec2 d=(vec2(position.x,zw)-uLb[i].xy)/(uLb[i].zw+vec2(.7)); rl=max(rl,1.-smoothstep(.95,1.3,length(d))); } vRata=max(rz,rl);
  if(uv.y>-.5){ transformed.y-=(floor(uv.x)/200.-.3)*rz;   // alur ban didorong ke samping lubang rintangan
   for(int i=0;i<2;i++) if(uBr[i].w<.5){ float hx=uLb[i].x, c=transformed.x-hx, s=c<0.?-1.:1., R=min(3.3,5.3-s*hx), lega=min(uLb[i].z*.86+.36,R*.82), g=abs(c)<R?lega+abs(c)*(1.-lega/R):abs(c), d=(zw-uLb[i].y)/(uLb[i].w*.9+1.2); transformed.x=mix(transformed.x,hx+s*g,exp(-d*d)); } }
  else if(uv.y>-1.5) transformed.y-=vRata*.8;
  vPt=transformed.xz; vMapUv=vec2(transformed.x,transformed.z+z0)/3.2; }
`);
  sh.fragmentShader = 'precision highp sampler2DArray;\nuniform sampler2DArray uPeta; uniform sampler2D uPola; varying float vO, vLap, vRata; varying vec2 vPt; float kilap=0.;\n' + sh.fragmentShader.replace('#include <color_fragment>\n ' + POTONG, '#include <color_fragment>\n if(vLap>-1.5) ' + POTONG).replace('#include <color_fragment>\n ', `#include <color_fragment>
 if(vLap>-.5){
  vec4 pt=texture(uPeta,vec3(vPt.x/12.8+.5,vPt.y/60.+.5,floor(vLap+.5))), pk=texture2D(uPola,vPt*.19); float bt=texture2D(uPola,vPt*.61).b, bw=texture2D(uPola,vPt.yx*.83).b, gb=texture2D(map,vMapUv*.27).g, ol=texture2D(uPola,vec2(vPt.x*.42,vPt.y*.034)).g;
  float d=(pt.r-.5)*2.+(pk.g-.5)*.10; if(d>0.&&vRata<.5) discard;
  float basah=pt.g*(1.-vRata*.8), alur=1.-smoothstep(.13,.27,vO+(gb-.58)*.16), tebing=smoothstep(.15,.25,vO)*(1.-smoothstep(.29,.46,vO)), nada=clamp(pt.a+(pk.g-.5)*.5+(ol-.5)*.55,0.,1.);
  vec3 w=mix(${v3(JINGGA)},${v3(KREM)},nada)*mix(.88,1.10,ol); w=mix(w,${v3(0xdcc599)}*mix(.72,.90,pk.g),alur*(.40+.40*gb)); w*=1.-alur*.10*(.5+.5*sin(vPt.y*21.+vO*13.))*step(vO,.5); w=mix(w,${v3(0x9c6a42)},tebing*.34*(1.-nada*.5));
  float pd=smoothstep(.22,.8,pt.b+(pk.a-.5)*.5), kr=pd*smoothstep(.34,.50,bt)*step(.0,bt); w=mix(w,mix(${v3(KERIKIL[1])},${v3(KERIKIL[2])},smoothstep(.2,.8,bw)),kr*.72); w*=1.-pd*.30*(1.-smoothstep(.12,.34,bt));
  basah=clamp(basah+alur*smoothstep(.42,.66,pk.g)*.5,0.,1.); w*=mix(vec3(1.),vec3(.60,.545,.49),basah*(1.-alur*.45)); kilap=basah*(.35+.65*alur)*(1.-kr*.6);
  diffuseColor.rgb*=w; }
 `).replace('#include <opaque_fragment>', `#ifdef USE_FOG
 if(kilap>.02){ float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.); outgoingLight=mix(outgoingLight,pow(fogColor,vec3(2.2))*1.02,clamp(kilap*(.05+.62*fr),0.,.6)); }
#endif
#include <opaque_fragment>`);
}, 'tanahJalan');

// ---------- air keruh warna karamel: bahan air sungai yang sama, dengan riak rapat dan lingkaran bekas roda ----------
const CINCIN = Array.from({ length: 6 }, () => new T.Vector4(0, 0, -99, 0)); let keCincin = 0;
const AIRK = (statis) => { const m = buatAir(0xc3925a, { genangan: true }); m.transparent = true; m.depthWrite = false; Object.assign(m.uniforms, { cincin: { value: CINCIN }, uLb, uZg, uBentuk, statis: { value: statis } }); m.polygonOffset = true; m.polygonOffsetFactor = -3; m.polygonOffsetUnits = -3; return Object.assign(m, { halus: true, tekstur: true }); };
let airStatis = null, airLubang = null; const airJalan = () => (airStatis ||= AIRK(1)), airGerak = () => (airLubang ||= AIRK(0));
export const riakan = (x, z, kuat = 1) => CINCIN[keCincin++ % 6].set(x, z, waktu.value, kuat);
// selembar air berbentuk k; n = banyak petak supaya bisa mengikuti tanjakan
function lembar(k, sx, sz, a = 0, n = 1, m = n) { const g = new T.PlaneGeometry(2, 2, n, m).rotateX(-Math.PI / 2), p = g.attributes.position, u = g.attributes.uv, c = Math.cos(a), s = Math.sin(a); g.setAttribute('color', new T.BufferAttribute(new Float32Array(p.count * 3), 3)); for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i), x = X * sx, z = Z * sz; p.setXYZ(i, x * c - z * s, 0, x * s + z * c); u.setXY(i, ...uvBentuk(k, X, Z)); } return g; }

// ---------- rakitan bongkah: kerikil, batu, dan pecahan tanah bersisi rata ----------
const wadah = () => ({ P: [], N: [], C: [] }), inti = new T.IcosahedronGeometry(1, 0), butir = new T.OctahedronGeometry(1, 0);   // butir = kerikil kecil
function bongkah(D, x, y, z, u, c, r = Math.random) { const R = (a, b) => a + r() * (b - a), p = (u < .068 ? butir : inti).attributes.position, k = {}, a = R(0, 6.28), ca = Math.cos(a), sa = Math.sin(a), sx = R(.75, 1.35), sz = R(.7, 1.2), sy = R(.45, .8), V = []; for (let i = 0; i < p.count; i++) { const n = [p.getX(i), p.getY(i), p.getZ(i)], j = k[n.map((v) => Math.round(v * 9)).join()] ||= R(.74, 1.2), X = n[0] * j * sx, Z = n[2] * j * sz; V.push([x + (X * ca - Z * sa) * u, y + n[1] * j * sy * u, z + (X * sa + Z * ca) * u]); } for (let i = 0; i < V.length; i += 3) segitiga(D, V[i], V[i + 1], V[i + 2], c); }
function segitiga(D, a, b, c, w) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; for (const q of [a, b, c]) { D.P.push(...q); D.N.push(n[0] / l, n[1] / l, n[2] / l); D.C.push(...w); } }
const segi = (D, a, b, c, d, w) => { segitiga(D, a, b, c, w); segitiga(D, a, c, d, w); };
const jadi = (D, lap) => { const n = D.P.length / 3, g = new T.BufferGeometry(), u = new Float32Array(n * 2); for (let i = 0; i < n; i++) u[i * 2 + 1] = lap; g.setAttribute('position', new T.Float32BufferAttribute(D.P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(D.N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(D.C, 3)); g.setAttribute('uv', new T.BufferAttribute(u, 2)); return g; };
const kerikilW = (r = Math.random) => lin(KERIKIL[Math.floor(r() * 3)], KT * (.8 + r() * .35));

// ---------- mangkuk: kisi rapat yang titiknya turun menurut peta bentuk ----------
// rupa(d, x, z) memberi [tinggi, warna]; d = jarak ke tepi dalam meter, positif di dalam
function mangkuk(D, k, sx, sz, sel, rupa, { a = 0, x0 = 0, z0 = 0, y0 = .05, luar = .42 } = {}) {
  const nx = Math.ceil(2.2 * sx / sel), nz = Math.ceil(2.2 * sz / sel), m = Math.min(sx, sz), T_ = [], ca = Math.cos(a), sa = Math.sin(a), dn = (u, v) => nilai(k, u, v) * m;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { let u = -1.1 + 2.2 * i / nx, v = -1.1 + 2.2 * j / nz; let d = Math.max(Math.abs(u), Math.abs(v)) > .98 ? -.5 : dn(u, v); if (Math.abs(d) < sel * .55 && d > -.4) { const e = .03, gx = (dn(u + e, v) - dn(u - e, v)) / (2 * e), gz = (dn(u, v + e) - dn(u, v - e)) / (2 * e), q = gx * gx + gz * gz; if (q > .02) { u -= jepit(d * gx / q, -.06, .06); v -= jepit(d * gz / q, -.06, .06); d = 0; } } const X = u * sx, Z = v * sz, [y, w] = rupa(d, X, Z); T_.push({ d, p: [x0 + X * ca - Z * sa, y0 + y, z0 + X * sa + Z * ca], w, n: [0, 0, 0] }); }
  const F = []; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const A = T_[j * (nx + 1) + i], B = T_[j * (nx + 1) + i + 1], C = T_[(j + 1) * (nx + 1) + i], E = T_[(j + 1) * (nx + 1) + i + 1]; if (Math.max(A.d, B.d, C.d, E.d) < -luar) continue; for (const t of Math.abs(A.p[1] - E.p[1]) < Math.abs(B.p[1] - C.p[1]) ? [[A, C, E], [A, E, B]] : [[A, C, B], [B, C, E]]) { const [a, b, c] = t.map((v) => v.p), n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])]; for (const v of t) for (let q = 0; q < 3; q++) v.n[q] += n[q]; F.push(t); } }
  for (const t of F) for (const v of t) { const l = Math.hypot(...v.n) || 1; D.P.push(...v.p); D.N.push(v.n[0] / l, v.n[1] / l, v.n[2] / l); D.C.push(...v.w); } return dn;
}
// titik di tepi bentuk, dicari dari tengah ke luar pada sudut b. geser = meter ke luar dari tepi
function diTepi(k, sx, sz, b, geser = 0) { const c = Math.cos(b), s = Math.sin(b); let t = .96; for (; t > .1; t -= .02) if (nilai(k, c * t, s * t) > 0) break; const l = Math.hypot(c * sx, s * sz), q = t + geser / l; return [c * q * sx, s * q * sz]; }
const WT = lin(JINGGA, KT), WK = lin(KREM, KT), WD = lin(0x8a5c38, KT), WB = lin(0x94683f, KT), WM = lin(MERAH, KT);
// tanah: bibir terangkat dan pecah, dinding gelap, dasar lembap
const rupaTanah = (dalam, kasar = 1) => (d, x, z) => { const n = kabut(x * 5.3 + 11, z * 5.3), n2 = kabut(x * 11, z * 11 + 4); if (d <= 0) { const t = jepit(-d / .4), b = .085 * kasar * (1 - mulus(.05, 1, t)) * (.5 + 1.5 * n * n2) - .06 * mulus(.55, 1, t); return [b, camp(camp(WT, WK, n * 1.5 - .3), WM, n2 * 1.3 - .6).map((v) => v * (d > -.03 ? .86 : 1.06))]; } const t = mulus(0, .17 + dalam * .42, d); return [-dalam * t * (.9 + .2 * n) + .05 * kasar * (1 - t) * (n2 - .2), camp(camp(WD, WB, t), WK, t * (n - .6) * .5).map((v) => v * (.46 + .16 * t + .10 * n2))]; };
const rupaSemen = (dalam) => { const A = lin(0x8d8880, KT), B = lin(0x4c463f, KT), TN = lin(0x6b523a, KT * .85); return (d, x, z) => { const n = kabut(x * 6, z * 6 + 2); if (d <= 0) return [d < -.07 ? -.008 : 0, A]; const t = mulus(0, .07, d); return [-dalam * t * (.84 + .3 * n), camp(camp(A, B, t), TN, mulus(.10, .30, d) * (.45 + n))]; }; };
// sisa aspal lama di tepi lubang besar: lempeng tebal bergerigi dengan lapisan batu terlihat di sisinya (seperti di foto)
function sisaAspal(D, k, sx, sz, b0, b1, w0 = .55) { const N = Math.round((b1 - b0) * 7), L = []; for (let i = 0; i <= N; i++) { const b = b0 + (b1 - b0) * i / N, tp = Math.sin(Math.PI * i / N), [x, z] = diTepi(k, sx, sz, b, -.06 + acak(-.05, .05)), [X, Z] = diTepi(k, sx, sz, b, -.02 + w0 * (.25 + .9 * tp) * acak(.7, 1.2)); L.push([x, z, X, Z]); } const atas = () => lin(0x6a6663, KT * acak(.82, 1.12)), sisi = lin(0x4a4542, KT), T1 = .115, T0 = -.04; for (let i = 0; i < N; i++) { const a = L[i], b = L[i + 1]; segi(D, [a[0], T1, a[1]], [b[0], T1, b[1]], [b[2], T1 - .03, b[3]], [a[2], T1 - .03, a[3]], atas()); segi(D, [a[0], T0, a[1]], [b[0], T0, b[1]], [b[0], T1, b[1]], [a[0], T1, a[1]], sisi.map((v) => v * acak(.8, 1.35))); segi(D, [a[2], T1 - .03, a[3]], [b[2], T1 - .03, b[3]], [b[2], T0, b[3]], [a[2], T0, a[3]], sisi); if (i % 2) bongkah(D, antara(a[0], a[2], acak(.1, .9)), T1, antara(a[1], a[3], acak(.1, .9)), acak(.03, .06), kerikilW()); } }

// ---------- lubang rintangan ----------
function lubangTanah(k, sx, sz, dalam, air, aspal) {
  const D = wadah(); mangkuk(D, k, sx, sz, .105, rupaTanah(dalam)); if (aspal) sisaAspal(D, k, sx, sz, ...aspal);
  for (let i = 0; i < 26; i++) { const b = acak(0, 6.28), [x, z] = diTepi(k, sx, sz, b, acak(.02, .2) + acak(0, 1) ** 3 * .5), tanahkah = i % 5 < 2; bongkah(D, x, .075, z, acak(.035, .075) + acak(0, 1) ** 5 * .1, tanahkah ? WT.map((v) => v * acak(.8, 1.2)) : kerikilW()); } for (let i = 0; i < 5; i++) bongkah(D, acak(-.4, .4) * sx, .06 - dalam * .86, acak(-.4, .4) * sz, acak(.04, .09), kerikilW());
  return { k, sx, sz, dalam, g: siap(jadi(D, -2)), air: air ? .05 - dalam * air : null };
}
function lubangSemen(k, sx, sz, dalam, air) {
  const D = wadah(); mangkuk(D, k, sx, sz, .1, rupaSemen(dalam), { luar: .12 }); const abu = [0x8d8880, 0xa39e95, 0x757069].map((c) => lin(c, KT));
  for (let i = 0; i < 24; i++) { const b = acak(0, 6.28), [x, z] = diTepi(k, sx, sz, b, i < 7 ? -acak(.16, .4) : acak(.03, .55)); bongkah(D, x, i < 7 ? .05 - dalam * .8 : .066, z, acak(.03, .1), abu[i % 3]); }
  for (let i = 0; i < 10; i++) { let b = i / 10 * 6.28 + acak(-.28, .28), [x, z] = diTepi(k, sx, sz, b, .01), w = .028; for (let q = 0; q < 4; q++) { const e = b + acak(-.65, .65), l = acak(.13, .3), X = x + Math.cos(e) * l, Z = z + Math.sin(e) * l, nx = -Math.sin(e), nz = Math.cos(e), v = w * .64; segi(D, [x - nx * w, .057, z - nz * w], [x + nx * w, .057, z + nz * w], [X + nx * v, .057, Z + nz * v], [X - nx * v, .057, Z - nz * v], lin(0x4b4640, KT)); x = X; z = Z; w = v; } }
  return { k, sx, sz, dalam, g: siap(jadi(D, -2)), air: air ? .05 - dalam * air : null };
}
const siap = (g) => { g.userData = { P: g.attributes.position.array.slice(), N: g.attributes.normal.array.slice() }; g.attributes.position.setUsage(T.DynamicDrawUsage); g.attributes.normal.setUsage(T.DynamicDrawUsage); return g; };
// papan geladak patah: sungai terlihat di bawahnya. potongannya disusun saat dipasang, mengikuti sambungan papan
const LEBAR_PAPAN = 25 / 62;
function lubangPapan() { const g = new T.BufferGeometry(), n = 6 * 2 * 36; for (const [k, s] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(n * s), s).setUsage(T.DynamicDrawUsage)); return { k: 0, sx: 1.45, sz: LEBAR_PAPAN * 3, dalam: .14, g, air: null, papan: 1 }; }
function susunPapan(L, dz, tinggi, z) { const D = wadah(), U = [], K = [0x9a7a55, 0x8e6f4c, 0xa5855f]; for (let b = 0; b < 6; b++) { const a = dz - L.sz + b * LEBAR_PAPAN + .022, e = a + LEBAR_PAPAN - .045, y1 = tinggi(z + (a + e) / 2) + .07, y0 = y1 - .14, buka = Math.sqrt(1 - ((b - 2.5) / 3.3) ** 2) * 1.12, c = lin(K[(b + 1) % 3], 2.66), ug = c.map((v) => v * 1.25); for (const q of [-1, 1]) { const A = [q * L.sx, a], B = [q * L.sx, e], E = [q * buka * acak(.55, 1.12), e], F = [q * buka * acak(.55, 1.12), a], t = (v, y) => [v[0], y, v[1]], ar = (p) => (q > 0 ? p : [...p].reverse()), mk = (p, w) => segi(D, ...ar(p), w); mk([t(F, y1), t(E, y1), t(B, y1), t(A, y1)], c); mk([t(F, y0), t(E, y0), t(E, y1), t(F, y1)], ug); mk([t(E, y0), t(B, y0), t(B, y1), t(E, y1)], c.map((v) => v * .6)); mk([t(A, y0), t(F, y0), t(F, y1), t(A, y1)], c.map((v) => v * .6)); mk([t(A, y0), t(B, y0), t(E, y0), t(F, y0)], c.map((v) => v * .5)); mk([t(B, y0), t(A, y0), t(A, y1), t(B, y1)], c); } }
  for (let i = 0; i < D.P.length; i += 3) U.push(D.P[i] / 3.4, (Math.abs(D.N[i + 1]) > .5 ? D.P[i + 2] : D.P[i + 1]) / 3.4 + 2000); for (const [k, v] of [['position', D.P], ['normal', D.N], ['color', D.C], ['uv', U]]) { L.g.attributes[k].array.set(v); L.g.attributes[k].needsUpdate = true; } }

// satu lubang rintangan: beberapa bentuk siap pakai yang diputar dan diregangkan acak setiap kali dipasang di depan
export function buatLubang(ke) {
  const m = new T.Group(), q = ke ? 1 : 0, acuan = { tanah: [lubangTanah(8 + q, 1.56, 2, .38, .42), lubangTanah(10 + q, 1.5, 1.95, .36, 0), lubangTanah(10 - q, 1.64, 2.1, .44, .5, [q ? 2.4 : -1, q ? 5 : 1.5]), lubangTanah(1 + q * 2, 1.95, 2.35, .34, .4, q ? [-.7, 1.2] : null), lubangTanah(9 - q, 1.42, 1.85, .33, 0)], semen: [lubangSemen(8 + q, 1.45, 1.9, .09, .42), lubangSemen(10 + q, 1.55, 1.8, .09, 0)], kayu: [lubangPapan()] };
  const wadahM = new T.Mesh(acuan.tanah[0].g, TANAH_JALAN), air = new T.Mesh(lembar(0, 1, 1), airGerak()); wadahM.receiveShadow = true; wadahM.frustumCulled = air.frustumCulled = false; air.renderOrder = .5; m.add(wadahM, air); let urut = Math.floor(acak(0, 5)), kini = acuan.tanah[0], geser = 0, ca = 1, sa = 0;
  return { m, get rupa() { return kini; }, get air() { return air.visible; }, lepas() { uLb.value[ke].set(JAUH, JAUH, 1, 1); },
    hampar(jenis, x, z, zl, tinggi) { // jenis = tanah, semen, atau kayu; zl = letak menurut petak; tinggi(z) = tinggi jalan
      const D = acuan[jenis]; kini = D[urut++ % D.length]; m.position.set(x, 0, z); m.rotation.set(0, 0, 0); geser = 0; const a = kini.papan ? 0 : acak(-.38, .38) + (Math.random() < .5 ? Math.PI : 0), g = kini.g, L = uLb.value[ke], K = uBr.value[ke]; ca = Math.cos(a); sa = Math.sin(a);
      if (kini.papan) { geser = Math.round((zl + 12.5) / LEBAR_PAPAN) * LEBAR_PAPAN - 12.5 - zl; susunPapan(kini, geser, tinggi, z); wadahM.material = BANGUN; air.visible = false; }
      else { const { P, N } = g.userData, p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < P.length; i += 3) { const X = P[i] * ca - P[i + 2] * sa, Z = P[i] * sa + P[i + 2] * ca; p[i] = X; p[i + 1] = P[i + 1] + tinggi(z + Z); p[i + 2] = Z; n[i] = N[i] * ca - N[i + 2] * sa; n[i + 1] = N[i + 1]; n[i + 2] = N[i] * sa + N[i + 2] * ca; } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; wadahM.material = TANAH_JALAN; air.visible = kini.air != null; if (kini.air != null) { air.geometry.dispose(); air.geometry = lembar(kini.k, kini.sx, kini.sz, a); air.position.y = kini.air + tinggi(z); } }
      L.set(x, z + geser, kini.sx, kini.sz); K.set(ca, sa, kini.k, kini.papan ? 1 : 0); wadahM.geometry = g;
    },
    // seberapa dalam roda turun di titik ini
    cekung(x, z) { const X = x - m.position.x, Z = z - m.position.z - geser, u = (X * ca + Z * sa) / kini.sx, v = (Z * ca - X * sa) / kini.sz; if (Math.max(Math.abs(u), Math.abs(v)) > .97) return 0; return kini.dalam * (kini.papan ? 1 : mulus(-.1, .3, nilai(kini.k, u, v))); }
  };
}

// ---------- permukaan jalan lumpur ----------
const ALUR = [-3.45, -1.2, 1.3, 3.55], W = 6.28318 / 60, goyah = (p, z) => (p < 2 ? .26 * Math.sin(W * 2 * z + .4) + .13 * Math.sin(W * 5 * z + 1.1) : .24 * Math.sin(W * 3 * z + 2.6) + .15 * Math.sin(W * 4 * z + .3)), alur = (p, z) => ALUR[p] + goyah(p, z);
const LB = 10.8, PJ = 60, PW = 128, PH = 512, LAPIS = 6, peta = new Uint8Array(PW * PH * LAPIS * 4), petaT = new T.DataArrayTexture(peta, PW, PH, LAPIS); Object.assign(petaT, { magFilter: T.LinearFilter, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true }); uPeta.value = petaT;
// letak lubang dan genangan satu petak: dua atau tiga kelompok padat, sisanya dibiarkan bersih. tidak berbaris dan tidak sama antarpetak
function susunLetak(ke) {
  const r = benih(3301 + ke * 7717), R = (a, b) => a + r() * (b - a), I = (n) => Math.floor(r() * n), lubang = [], genang = [], pusat = [[-19, 4], [-24, -3, 17], [-12, 15], [-21, 1, 21], [-8, 10]][ke % 5];
  const taruh = (k, x, z, sx, sz, a, lebih) => genang.push({ k, x, z, sx, sz, a, ...lebih });
  for (const c of pusat) { const sisi = r() < .5 ? 0 : 2, p = sisi + I(2), z0 = c + R(-2, 2);
    for (let i = 0, z = z0 - R(4, 7); i < 4; i++) { const sz = R(1.5, 3.1); taruh(4 + I(4), alur(p, z) + R(-.12, .12), z, R(.5, .9), sz, R(-.06, .06)); z += sz * R(1.05, 1.6); } { const sz = R(1.6, 2.6), z = z0 + R(-5, 5), p2 = (p + 2) % 4; taruh(4 + I(4), alur(p2, z), z, R(.42, .7), sz, 0); }   // genangan memanjang yang saling menyambung di alur
    taruh(I(4), alur(sisi + I(2), z0 + R(3, 6)) + R(-.3, .3), z0 + R(1, 5), R(.9, 1.25), R(1.4, 2.1), R(-.5, .5) + (r() < .5 ? 3.14 : 0));
    for (let i = 0; i < 4; i++) lubang.push({ k: 4 + I(8), x: alur(I(4), z0) + R(-.5, .5), z: z0 + R(-6, 6), sx: R(.42, .74), sz: R(.5, .95), a: R(0, 6.28), d: R(.09, .17), air: r() < .5 });
    for (let i = 0; i < 5; i++) taruh(I(12), R(-4.2, 4.2), z0 + R(-7, 7), R(.14, .36), R(.18, .5), R(0, 6.28)); }
  for (let i = 0; i < 2; i++) taruh(I(4) + (i ? 8 : 0), (i === ke % 2 ? -1 : 1) * R(4.55, 4.95), R(-26, 26), R(.9, 1.3), R(1.7, 3), R(-.15, .15));   // terpotong tanah di tepi jalan
  lubang.push({ k: 8 + I(4), x: R(-4, 4), z: R(-27, 27), sx: R(.3, .5), sz: R(.4, .6), a: R(0, 6.28), d: .1, air: false });
  // tidak saling menimpa
  const jauh = lubang.filter((l, i) => !lubang.some((m, j) => j < i && Math.hypot(l.x - m.x, l.z - m.z) < l.sz + m.sz) && Math.abs(l.x) < 4.5 && Math.abs(l.z) < 28.5); return { lubang: jauh, genang: genang.filter((g) => Math.abs(g.z) + g.sz < 30 && !jauh.some((l) => Math.hypot(l.x - g.x, (l.z - g.z) * .7) < l.sz + g.sx * .75)), r };
}
const jarakBentuk = (b, x, z) => { const X = x - b.x, Z = z - b.z, c = Math.cos(b.a), s = Math.sin(b.a), u = (X * c + Z * s) / b.sx, v = (Z * c - X * s) / b.sz; return Math.max(Math.abs(u), Math.abs(v)) > .98 ? -9 : nilai(b.k, u, v) * Math.min(b.sx, b.sz); };
function lukisPeta(lap, L) { const o0 = lap * PW * PH * 4, kena = (b, m) => [Math.max(0, Math.floor((b.x - m + 6.4) * 10)), Math.min(PW - 1, Math.ceil((b.x + m + 6.4) * 10)), Math.max(0, Math.floor((b.z - m + 30) / 60 * PH)), Math.min(PH - 1, Math.ceil((b.z + m + 30) / 60 * PH))];
  for (let j = 0; j < PH; j += 2) for (let i = 0; i < PW; i += 2) { const x = (i + .5) / 10 - 6.4, z = (j + .5) / PH * 60 - 30, o = o0 + (j * PW + i) * 4, zu = z + lap * 91, tepi = mulus(3.9, 5.2, Math.abs(x)), sb = mulus(30, 25, Math.abs(z)); peta[o] = 0; peta[o + 1] = jepit(mulus(.62, .86, kabut(x * .34 + 7, zu * .15)) * .5 * sb) * 255; peta[o + 2] = jepit(mulus(.58, .84, kabut(x * .55 + 31, zu * .27)) * .85 * sb + tepi * antara(.5, mulus(.3, .7, kabut(x * .9, zu * .6)), sb) * .75) * 255; peta[o + 3] = jepit(antara(mulus(.24, .76, kabut(x * .42, 5.3)), mulus(.24, .76, kabut(x * .42, zu * .11 + 3)), sb) * .9 + .1 - tepi * .5) * 255; }
  for (let j = 0; j < PH; j += 2) for (let i = 1; i < PW; i += 2) { const o = o0 + (j * PW + i) * 4, b = i < PW - 1 ? o + 4 : o - 4; for (let q = 1; q < 4; q++) peta[o + q] = (peta[o - 4 + q] + peta[b + q]) >> 1; } const BR = PW * 4; for (let j = 1; j < PH; j += 2) for (let i = 0; i < BR; i++) { const o = o0 + j * BR + i; peta[o] = (peta[o - BR] + peta[j < PH - 1 ? o + BR : o - BR]) >> 1; }
  for (const b of L.genang) { const [a, c, d, e] = kena(b, Math.max(b.sx, b.sz)); for (let j = d; j <= e; j++) for (let i = a; i <= c; i++) { const t = jarakBentuk(b, (i + .5) / 10 - 6.4, (j + .5) / PH * 60 - 30), o = o0 + (j * PW + i) * 4; if (t > -1) { peta[o + 1] = Math.max(peta[o + 1], mulus(-.42, .0, t) * 235); peta[o + 2] = Math.max(peta[o + 2], mulus(-.5, -.1, t) * (1 - mulus(-.1, .05, t)) * 150 * (kabut(i * .31, j * .31) * 1.2)); } } }
  for (const b of L.lubang) { const [a, c, d, e] = kena(b, Math.max(b.sx, b.sz) + .3); for (let j = d; j <= e; j++) for (let i = a; i <= c; i++) { const t = jarakBentuk(b, (i + .5) / 10 - 6.4, (j + .5) / PH * 60 - 30), o = o0 + (j * PW + i) * 4; if (t > -1) { peta[o] = Math.max(peta[o], jepit(.5 + t * .5) * 255); peta[o + 1] = Math.max(peta[o + 1], mulus(-.28, .05, t) * 150); peta[o + 2] = Math.max(peta[o + 2], mulus(-.4, -.05, t) * 190); } } }
  petaT.needsUpdate = true; }
const dalamAlur = (lap, p, z) => antara(.11, .045 + .15 * mulus(.28, .78, kabut(p * 9.7 + lap * 3.1, z * .16)), mulus(30, 25.5, Math.abs(z)));
const JAJAR = [.5, .31, .2, .1];   // titik melintang di sekitar alur: luar, puncak tebing, dinding, dasar
// lap = nomor petak; tinggi(z) untuk tanjakan jembatan; potong = setengah panjang geladak yang dikosongkan
export function permukaanLumpur(g, lap, { tinggi = () => 0, potong = 0, isi = true } = {}) {
  const L = isi ? susunLetak(lap) : { lubang: [], genang: [], r: benih(77) }, r = L.r, R = (a, b) => a + r() * (b - a); lukisPeta(lap, L);
  const KL = [[-5.4, 1], [-4.85, 1], [-4.35, 1]]; ALUR.forEach((x, p) => { for (const o of JAJAR) KL.push([-o, 0, p]); for (const o of [...JAJAR].reverse()) KL.push([o, 0, p]); if (p === 0) KL.push([-2.3, 1]); if (p === 1) KL.push([-.3, 1], [.4, 1]); if (p === 2) KL.push([2.42, 1]); }); KL.push([4.4, 1], [4.9, 1], [5.4, 1]);
  const nz = 64, V = [], F = []; for (let j = 0; j <= nz; j++) { const z = -30 + j * 60 / nz, h = tinggi(z), lk = potong ? mulus(potong, potong + 3, Math.abs(z)) : 1; for (const [o, bebas, p] of KL) { const s = Math.abs(o); let x = o, y = 0, v = 1; if (!bebas) { const sb = mulus(30, 25.5, Math.abs(z)), D = dalamAlur(lap, p, z) * lk, n = antara(.5, kabut(p * 5 + o * 7, z * .62 + lap * 11), sb); x = alur(p, z) + o * (1 + .22 * (n - .5)); y = s < .15 ? -D : s < .25 ? -D * .62 : s < .4 ? D * .62 * (.45 + n) + .012 : 0; v = s; } else y = (kabut(o * 2.3, z * .5 + lap * 7) - .5) * .05 * lk * mulus(30, 27, Math.abs(z)); V.push([x, .05 + y + h, z, Math.floor((y + .3) * 200) + v * .9 * .999, h]); } }
  const n = KL.length; for (let j = 0; j < nz; j++) { const zt = -30 + (j + .5) * 60 / nz; if (potong && Math.abs(zt) < potong) continue; for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + n; F.push(a, b, a + 1, b, b + 1, a + 1); } }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(V.flatMap((v) => v.slice(0, 3)), 3)); q.setAttribute('uv', new T.Float32BufferAttribute(V.flatMap((v) => [v[3], lap]), 2)); q.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(V.length * 3).fill(KT), 3)); q.setIndex(F); q.computeVertexNormals(); g.add(terima(new T.Mesh(q, TANAH_JALAN)));
  const D = wadah(); for (const l of L.lubang) { mangkuk(D, l.k, l.sx, l.sz, Math.max(.1, Math.min(l.sx, l.sz) * .19), rupaTanah(l.d, .38), { a: l.a, x0: l.x, z0: l.z, luar: .3 }); const c = Math.cos(l.a), s = Math.sin(l.a); for (let i = 0; i < 5; i++) { const [x, z] = diTepi(l.k, l.sx, l.sz, R(0, 6.28), R(.02, .3)); bongkah(D, l.x + x * c - z * s, .066, l.z + x * s + z * c, R(.03, .065), i % 3 ? kerikilW(r) : WT, r); } if (l.air) { const a = new T.Mesh(lembar(l.k, l.sx, l.sz, l.a), airJalan()); a.position.set(l.x, .05 - l.d * .45, l.z); g.add(a); } }
  for (const b of L.genang) { const a = new T.Mesh(lembar(b.k, b.sx, b.sz, b.a), airJalan()); a.position.set(b.x, .064, b.z); g.add(a); for (let i = 0; i < 2; i++) { const [x, z] = diTepi(b.k, b.sx, b.sz, R(0, 6.28), R(-.05, .35)), c = Math.cos(b.a), s = Math.sin(b.a); bongkah(D, b.x + x * c - z * s, .066, b.z + x * s + z * c, R(.03, .07), kerikilW(r), r); } }
  // kerikil tercecer berkelompok
  for (let i = 0; i < (isi ? 6 : 2); i++) { const x = R(-4.4, 4.4), z = R(13, 28) * (r() < .5 ? -1 : 1); for (let k = 0; k < 7; k++) { const X = x + R(-1, 1) * R(.2, .9), Z = z + R(-1, 1) * R(.3, 1.6); if (Math.abs(Z) < 29.6 && Math.abs(X) < 5) bongkah(D, X, .06 + tinggi(Z), Z, R(.028, .06) + (k ? 0 : R(0, .05)), kerikilW(r), r); } }
  g.add(terima(new T.Mesh(jadi(D, -1), TANAH_JALAN))); return L;
}
const terima = (m) => { m.receiveShadow = true; return m; };
// tanah merah menumpuk di kedua sisi jalan. buka(q, z) = 0 di jalan masuk rumah
export function tanahTepi(g, lap, buka = () => 1, tinggi = () => 0, potong = 0) {
  const D = wadah(), r = benih(911 + lap * 577), R = (a, b) => a + r() * (b - a), X = [4.62, 4.9, 5.18, 5.48, 5.85, 6.3], B = [0, .5, 1, .86, .4, 0], nz = 84;
  for (const q of [-1, 1]) { const titik = (i, j) => { const z = -30 + j * 60 / nz, sb = mulus(30, 26, Math.abs(z)), h = antara(.17, .07 + .36 * mulus(.3, .82, kabut(q * 17 + lap * 5, z * .21)) * (.55 + .7 * kabut(i * 3.1, z * 1.4)), sb) * antara(1, buka(q, z), sb), gx = ((kabut(q * 3 + lap, z * .55) - .5) * .5 + (kabut(i * 9, z * 2.1) - .5) * .16) * sb; return [q * (X[i] + gx * (i && i < 5 ? 1 : .6)), (B[i] ? .03 : -.05) + B[i] * h * antara(1, .72 + .56 * kabut(i * 5 + 2, z * 2.3), sb) + tinggi(z), z]; };
    for (let j = 0; j < nz; j++) { const z = -30 + (j + .5) * 60 / nz; if (potong && Math.abs(z) < potong) continue; for (let i = 0; i < 5; i++) { const a = titik(i, j), b = titik(i, j + 1), c = titik(i + 1, j + 1), d = titik(i + 1, j), n = kabut(i * 2.7 + lap, j * .8), w = camp(camp(WM, WT, n * 1.4 - .2), WD, kabut(i * 1.3 + 5, j * .37) * 1.5 - .9); q > 0 ? segi(D, a, b, c, d, w) : segi(D, d, c, b, a, w); } if (buka(q, z) > .5) { if (r() < .5) bongkah(D, q * R(4.8, 5.7), .12 + R(0, .16) + tinggi(z), z, R(.06, .17), r() < .7 ? WM.map((v) => v * R(.85, 1.25)) : kerikilW(r), r); } } }
  const m = terima(new T.Mesh(jadi(D, -2), TANAH_JALAN)); g.add(m); return m;
}

// ---------- genangan bernomor: tiga genangan tak beraturan dalam satu gambar, bentuknya berganti tiap soal ----------
export function buatGenangan(jalur, sx = 1.72, sz = 2.9) {
  const NX = 5, NZ = 9, c = (NX + 1) * (NZ + 1), n = jalur.length, P = new Float32Array(c * n * 3), U = new Float32Array(c * n * 2), I = []; for (let k = 0; k < n; k++) for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = k * c + j * (NX + 1) + i, b = a + NX + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('uv', new T.BufferAttribute(U, 2).setUsage(T.DynamicDrawUsage)); g.setIndex(I); const m = new T.Mesh(g, airGerak()); m.frustumCulled = false; m.renderOrder = .5;
  m.hampar = (zg, tinggi) => { uZg.value = zg; const K = [8, 9, 10, 11, 0, 1, 2, 3].sort(() => Math.random() - .5); let o = 0; T3.length = 0; for (let k = 0; k < n; k++) { const a = acak(-.16, .16), ca = Math.cos(a), sa = Math.sin(a), fx = Math.random() < .5 ? -1 : 1, fz = Math.random() < .5 ? -1 : 1, bx = sx * acak(.94, 1.04), bz = sz * acak(.9, 1.05); T3.push([jalur[k], K[k], ca, sa, fx / bx, fz / bz]); for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const u = i / NX * 2 - 1, v = j / NZ * 2 - 1, X = u * bx * ca - v * bz * sa, Z = u * bx * sa + v * bz * ca; P[o * 3] = jalur[k] + X; P[o * 3 + 1] = .066 + tinggi(zg + Z) - tinggi(zg); P[o * 3 + 2] = Z; const [a1, b1] = uvBentuk(K[k], u * fx, v * fz); U[o * 2] = a1; U[o * 2 + 1] = b1; o++; } } g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = true; };
  const T3 = []; m.ada = (x, z) => T3.some(([x0, k, c, s, fx, fz]) => { const X = x - x0, u = (X * c + z * s) * fx, v = (z * c - X * s) * fz; return Math.max(Math.abs(u), Math.abs(v)) < .98 && nilai(k, u, v) > .02; });
  m.lepas = () => (uZg.value = JAUH); return m;
}

// tinggi permukaan alur di titik (x, z lokal petak), untuk naik turunnya roda
export const reliefAlur = (lap, x, z) => { for (let p = 0; p < 4; p++) { const s = Math.abs(x - alur(p, z)); if (s > .5) continue; const D = dalamAlur(lap, p, z); return s < .15 ? -D : s < .3 ? -D + D * 1.5 * mulus(.15, .3, s) : D * .5 * (1 - mulus(.3, .5, s)); } return 0; };
// apakah titik (x, z lokal petak) berada di air
export const adaAir = (L, x, z) => L.genang.some((b) => Math.abs(z - b.z) < b.sz && jarakBentuk(b, x, z) > 0) || L.lubang.some((b) => b.air && Math.abs(z - b.z) < b.sz && jarakBentuk(b, x, z) > .02);

// ---------- motor makin berlumpur: roda dan bagian bawah badan ----------
export function lapisLumpur(motor) {
  const uKotor = { value: 0 }, ganti = (o, roda) => { const m = o.material.clone(); m.onBeforeCompile = (sh) => { sh.uniforms.uKotor = uKotor; sh.uniforms.uPola = { value: pola }; sh.vertexShader = 'varying vec3 vB;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vB=position;'); sh.fragmentShader = 'varying vec3 vB; uniform float uKotor; uniform sampler2D uPola;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 if(uKotor>.01){ float a=texture2D(uPola,vB.zy*.9+vB.x*.7).g, b=texture2D(uPola,vB.zy*2.1+vB.x*1.3).g, t=${roda ? '.92' : '1.-smoothstep(.10,.30+.48*uKotor,vB.y)'}; float ba=t*min(uKotor,.8)*.60+.225, l=(1.-smoothstep(ba-.07,ba+.09,1.-(a*.62+b*.38)))*step(.02,t)*smoothstep(0.,.12,uKotor); diffuseColor.rgb=mix(diffuseColor.rgb,mix(${v3(0x9a6b41)},${v3(0xcfb184)},b*.9)*(.8+.4*a),l*.93); }`); }; m.customProgramCacheKey = () => 'lumpur' + roda; o.material = m; };
  const roda = motor.userData.roda || []; motor.traverse((o) => { if (o.isMesh && o.material.vertexColors && !o.material.transparent && !o.material.isShaderMaterial) ganti(o, roda.includes(o) || roda.includes(o.parent) ? 1 : 0); }); return uKotor;
}

// ---------- cipratan: tetesan memanjang menurut arah geraknya, dan bercak basah saat jatuh ----------
const N = 190, NB = 56;
function tetes() { // kepala bulat di depan (+y), ekor tipis di belakang; alfa di uv.x
  const P = [], U = [], I = [], R = 6, L = [[1.5, 0, 1], [1.05, .5, 1], [.2, .74, 1], [-1.1, .56, .86], [-2.9, .25, .52], [-5.4, 0, .06]]; L.forEach(([y, r, a], k) => { for (let i = 0; i < R; i++) { const t = i / R * 6.28318; P.push(Math.cos(t) * r, y, Math.sin(t) * r); U.push(a, 0); if (k) { const j = (i + 1) % R, A = (k - 1) * R, B = k * R; I.push(A + i, A + j, B + i, A + j, B + j, B + i); } } });
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
const petaBercak = () => { // empat bentuk bercak jatuh
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#fff'; for (let k = 0; k < 4; k++) { const X = 32 + (k % 2) * 64, Y = 32 + (k >> 1) * 64; x.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 6.283, r = (i % 26 ? acak(10, 19) : 14); x.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); } x.fill(); for (let i = 0; i < 7; i++) { const a = acak(0, 6.28), r = acak(19, 27); x.beginPath(); x.arc(X + Math.cos(a) * r, Y + Math.sin(a) * r, acak(1, 3.2), 0, 7); x.fill(); } }
  const t = new T.CanvasTexture(c); t.anisotropy = 2; return t;
};
export function buatCipratan(adegan, tinggi) {
  const g = tetes(), A = new Float32Array(N * 4), V = new Float32Array(N * 4), Wn = new Float32Array(N * 4), at = (a, n, s = 4) => { const b = new T.InstancedBufferAttribute(a, s).setUsage(T.DynamicDrawUsage); g.setAttribute(n, b); return b; }, aA = at(A, 'letak'), aV = at(V, 'arah'), aW = at(Wn, 'rona');
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: T.UniformsUtils.clone(T.UniformsLib.fog), vertexShader: `attribute vec4 letak, arah, rona; varying vec4 vR; varying vec3 vN; varying vec3 vV;
#include <fog_pars_vertex>
void main(){ vec3 y=arah.xyz, s=normalize(abs(y.y)<.95?cross(y,vec3(0.,1.,0.)):vec3(1.,0.,0.)), t=cross(s,y); vec3 p=(s*position.x+t*position.z)*letak.w+y*(position.y>0.?position.y*letak.w:position.y*letak.w*arah.w); vN=normalize(s*position.x+t*position.z+y*max(position.y,0.)*.8+vec3(0.,1e-4,0.)); vec4 w=vec4(letak.xyz+p,1.); vV=cameraPosition-w.xyz; vR=vec4(rona.rgb,rona.a*uv.x); vec4 mvPosition=viewMatrix*w; gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`, fragmentShader: `varying vec4 vR; varying vec3 vN; varying vec3 vV;
#include <common>
#include <fog_pars_fragment>
void main(){ vec3 kabut=pow(fogColor,vec3(2.2)), n=normalize(vN), v=normalize(vV); float cerah=dot(kabut,vec3(.33)), f=pow(1.-max(dot(n,v),0.),2.); vec3 w=vR.rgb*(.16+cerah*1.5)*(.62+.52*max(n.y,0.)); vec3 h=normalize(v+normalize(vec3(.4,.8,-.35))); w+=kabut*(f*.35+pow(max(dot(n,h),0.),24.)*.9)*vR.a; gl_FragColor=vec4(w,vR.a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` })); m.frustumCulled = false; m.renderOrder = 2; m.visible = false; adegan.add(m);
  const bg = new T.InstancedBufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1], 3)); bg.setIndex([0, 1, 2, 0, 2, 3]); const S = new Float32Array(NB * 4), K = new Float32Array(NB * 4), aS = new T.InstancedBufferAttribute(S, 4).setUsage(T.DynamicDrawUsage), aK = new T.InstancedBufferAttribute(K, 4).setUsage(T.DynamicDrawUsage); bg.setAttribute('letak', aS); bg.setAttribute('rupa', aK);
  const bercak = new T.Mesh(bg, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { peta: { value: petaBercak() } }, vertexShader: 'attribute vec4 letak, rupa; varying vec2 v; varying float a; void main(){ float c=cos(rupa.y), s=sin(rupa.y); vec2 p=position.xz; v=(p*.5+.5)*.5+vec2(mod(rupa.z,2.),floor(rupa.z/2.))*.5; a=rupa.x; p=vec2(p.x*c-p.y*s,p.x*s+p.y*c)*letak.w; gl_Position=projectionMatrix*viewMatrix*vec4(letak.x+p.x,letak.y+p.y*rupa.w,letak.z+p.y,1.); }', fragmentShader: 'uniform sampler2D peta; varying vec2 v; varying float a; void main(){ float d=texture2D(peta,v).r*a; if(d<.02) discard; gl_FragColor=vec4(mix(vec3(1.),vec3(.60,.53,.48),d),1.); }' })); bercak.frustumCulled = false; bercak.renderOrder = .4; bercak.visible = false; adegan.add(bercak);
  const B = Array.from({ length: N }, () => ({ t: 0 })), J = Array.from({ length: NB }, () => ({ t: 0 })), c = new T.Color(); let i = 0, j = 0;
  return {
    // satu tetes: letak, kecepatan, ukuran, air = encer dan tembus pandang
    tetes(x, y, z, vx, vy, vz, u, air) { const b = B[i++ % N]; c.set(air ? (i % 2 ? 0xcf9f66 : 0xb4834c) : (i % 3 ? 0x946238 : 0xb37c49)); Object.assign(b, { t: 2, x, y, z, vx, vy, vz, u, a: air ? .78 : .94, r: c.r, g: c.g, b: c.b }); m.visible = true; },
    kosongkan() { for (const b of B) b.t = 0; for (const b of J) b.t = 0; m.visible = bercak.visible = false; },
    maju(dt) {
      if (m.visible) { let ada = 0; for (let k = 0; k < N; k++) { const b = B[k], o = k * 4; if (b.t > 0) { b.t -= dt; b.vy -= 15 * dt; const h = 1 - dt * .5; b.vx *= h; b.vz *= h; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const y = tinggi(b.z) + .06; if (b.y < y) { b.t = 0; if (b.u > .05 && Math.abs(b.x) < 5) { const q = J[j++ % NB]; Object.assign(q, { t: 1, x: b.x, y: y + .012, z: b.z, u: b.u * acak(2.6, 4.4), p: acak(0, 6.28), k: Math.floor(acak(0, 4)), lama: acak(1.4, 2.6), m: tinggi(b.z + .5) - tinggi(b.z - .5) }); bercak.visible = true; } } } const on = b.t > 0; if (on) ada++; const l = Math.hypot(b.vx || 0, b.vy || 0, b.vz || 0) || 1; A[o] = b.x || 0; A[o + 1] = b.y || 0; A[o + 2] = b.z || 0; A[o + 3] = on ? b.u : 0; V[o] = (b.vx || 0) / l; V[o + 1] = (b.vy || 1) / l; V[o + 2] = (b.vz || 0) / l; V[o + 3] = Math.min(2.4, .5 + l * .27); Wn[o] = b.r || 0; Wn[o + 1] = b.g || 0; Wn[o + 2] = b.b || 0; Wn[o + 3] = on ? b.a : 0; } aA.needsUpdate = aV.needsUpdate = aW.needsUpdate = true; m.visible = ada > 0; }
      if (bercak.visible) { let ada = 0; for (let k = 0; k < NB; k++) { const b = J[k], o = k * 4; if (b.t > 0) { b.t -= dt / b.lama; ada++; } S[o] = b.x || 0; S[o + 1] = b.y || 0; S[o + 2] = b.z || 0; S[o + 3] = b.t > 0 ? b.u * (1 - .25 * Math.max(0, b.t - .85) / .15) : 0; K[o] = b.t > 0 ? Math.min(1, b.t * 1.5) * .8 : 0; K[o + 1] = b.p || 0; K[o + 2] = b.k || 0; K[o + 3] = b.m || 0; } aS.needsUpdate = aK.needsUpdate = true; bercak.visible = ada > 0; }
    }
  };
}
