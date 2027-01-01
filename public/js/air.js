// AIR SUNGAI: dangkal terang kekuningan, tengah gelap, bercak cahaya bergoyang, kilau matahari, pantulan langit dan pohon, buih berenda di tepi dan tiang.
// Warna dasarnya selalu cokelat teh Sungai Pengabuan. Tekstur riak dari three.js (MIT); pola renda, pohon, dan buih dihitung sendiri tanpa unduhan.
import * as T from 'three';
import { gambar } from './simpan.js';
import { waktu } from './tanaman.js';

let riak; export async function siapAir() { riak = await new T.TextureLoader().loadAsync(gambar('air.jpg')); riak.wrapS = riak.wrapT = T.RepeatWrapping; riak.anisotropy = 4; }
// pola berulang 256 x 256. R: renda (tepi sel, gelap di garisnya), G: gumpalan halus, B: renda yang lebih rapat, A: bintik kilau
export const pola = (() => {
  const N = 256, d = new Uint8Array(N * N * 4); let b = 7; const ac = () => (b = b * 16807 % 2147483647) / 2147483647;
  const sel = (K) => { const P = Array.from({ length: K * K }, () => [ac(), ac()]); return (x, y) => { const u = x / N * K, v = y / N * K, i = Math.floor(u), j = Math.floor(v); let a = 9, c = 9; for (let q = -1; q < 2; q++) for (let r = -1; r < 2; r++) { const p = P[((j + r + K) % K) * K + (i + q + K) % K], e = Math.hypot(i + q + p[0] - u, j + r + p[1] - v); if (e < a) { c = a; a = e; } else if (e < c) c = e; } return Math.min(1, (c - a) * 1.5); }; };
  const kabut = (K) => { const P = Array.from({ length: K * K }, ac), h = (t) => t * t * (3 - 2 * t); return (x, y) => { const u = x / N * K, v = y / N * K, i = Math.floor(u), j = Math.floor(v), f = h(u - i), g = h(v - j), q = (a, c) => P[(c % K) * K + a % K]; return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g; }; };
  const s1 = sel(9), s2 = sel(17), g1 = kabut(5), g2 = kabut(11), g3 = kabut(23), g4 = kabut(64); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = (y * N + x) * 4, w = (g2(x, y) - .5) * 14, z = (g3(y, x) - .5) * 9, m = (a) => ((a % N) + N) % N; d[o] = s1(m(x + w), m(y + z)) * 255; d[o + 1] = (g1(x, y) * .55 + g2(x, y) * .3 + g3(x, y) * .15) * 255; d[o + 2] = s2(m(x + z), m(y - w)) * 255; d[o + 3] = g4(x, y) * 255; }
  const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
})();
const satu = (r, g, b) => { const t = new T.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.needsUpdate = true; return t; }, KOSONG = satu(0, 0, 0);
export const langitAir = { value: satu(200, 215, 222) }, ringan = { value: 0 };   // gambar langit untuk pantulan; ringan = 1 di mutu hemat

// genangan = air keruh di jalan: uv menunjuk ke peta bentuk tak beraturan uBentuk (lihat lumpur.js); cincin = lingkaran riak bekas roda (x, z, saat mulai, kuat)
// pilihan: sisi = setengah lebar sungai (0 tanpa tepi), pohon = [batas kiri, batas kanan, tinggi, 1 bila tepinya memanjang ke arah x], uv = tepi menurut petak airnya, kilau = arah kilau, ombak = tinggi gelombang
export function buatAir(warna = 0x7d6a52, { sisi = 0, pohon = [0, 0, 0, 0], uv = 0, kilau = [.3, .4, .86], ombak = 0, genangan = false } = {}) {
  const u = T.UniformsUtils.merge([T.UniformsLib.fog, { dasar: { value: new T.Color(warna) }, surya: { value: new T.Vector3(...kilau).normalize() }, arus: { value: new T.Vector2(0, -.035) }, sisi: { value: sisi }, pohon: { value: new T.Vector4(...pohon) }, bidang: { value: new T.Vector4(0, 0, 0, 0) }, tepiUv: { value: uv }, ombak: { value: ombak } }]);
  u.riak = { value: riak }; u.waktu = waktu; u.pola = { value: pola }; u.langit = langitAir; u.ringan = ringan; u.dekat = { value: KOSONG }; u.jauh = { value: KOSONG };
  const m = new T.ShaderMaterial({ uniforms: u, fog: true, vertexShader: `uniform float waktu, ombak; varying vec3 vD; varying float vJ; varying vec2 vUv;
#include <fog_pars_vertex>
void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); w.y+=(sin(w.x*.5+waktu*1.1)+cos(w.z*.6+waktu))*ombak; vD=w.xyz; vec4 mvPosition=viewMatrix*w; vJ=-mvPosition.z; gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`, fragmentShader: `uniform sampler2D riak, pola, langit, dekat, jauh; uniform float waktu, sisi, tepiUv, ringan; uniform vec3 dasar, surya; uniform vec2 arus; uniform vec4 pohon, bidang; varying vec3 vD; varying float vJ; varying vec2 vUv;
#include <common>
#include <fog_pars_fragment>
#ifdef GENANGAN
uniform vec4 cincin[6], uLb[2]; uniform sampler2D uBentuk; uniform float uZg, statis;
void main(){ vec3 kabut=pow(fogColor,vec3(2.2)); vec2 p=vD.xz; float t=mod(waktu,600.), cerah=dot(kabut,vec3(.33)), alfa=1., dt=texture2D(uBentuk,vUv).r-.5; if(dt<-.36) discard;
 if(statis>.5){ alfa=smoothstep(3.2,4.4,abs(p.y-uZg)); for(int i=0;i<2;i++) alfa*=smoothstep(.95,1.35,length((p-uLb[i].xy)/(uLb[i].zw+vec2(.7)))); if(alfa<.01) discard; }
 vec3 a=texture2D(riak,p*.33+vec2(t*.021,t*.013)).xyz-.5, b=texture2D(riak,p.yx*.57-vec2(t*.017,t*.026)).xyz-.5; float dk=1./(1.+vJ*.05), gumpal=texture2D(pola,p*.09).g, tp=dt*2.5+(texture2D(pola,p*.31).g-.5)*.11; vec2 s=(a.xy+b.xy)*.26*(.3+.7*dk); float gelang=0.;
 for(int i=0;i<6;i++){ float u=waktu-cincin[i].z; if(u>0.&&u<2.2){ vec2 d=p-cincin[i].xy; float l=length(d)+.001, x=l-u*1.25, k=exp(-x*x*7.)*exp(-u*1.7)*cincin[i].w*smoothstep(0.,.12,u); s+=d/l*cos(x*15.)*k*.55; gelang+=sin(x*15.)*k; } }
 vec3 n=normalize(vec3(s.x,1.,s.y)), v=normalize(cameraPosition-vD), r=reflect(-v,n); r.y=abs(r.y)+.02; float f=.07+.62*pow(1.-max(dot(n,v),0.),2.6);
 vec3 badan=mix(dasar*vec3(1.16,1.13,1.06),dasar*vec3(.96,.92,.86),smoothstep(.02,.60,tp+(gumpal-.5)*.35))*(.12+cerah*1.46)*mix(.92,1.08,gumpal);
 vec3 atas=mix(kabut*1.05,kabut*vec3(.55,.75,1.),clamp(r.y*1.5,0.,1.)); if(ringan<.5){ vec3 l=textureLod(langit,vec2(atan(r.z,-r.x)/3.14159+1.,1.-acos(clamp(r.y,0.,1.))/1.68),2.).rgb; atas=l*mix(vec3(1.),kabut/max(cerah,.001),.45)*min(1.,cerah*1.75); } atas=mix(atas,vec3(dot(atas,vec3(.3333)))*vec3(1.10,1.,.84),.34);
 // pohon di kiri dan kanan jalan ikut terpantul, bergaris tegak dan bergoyang oleh riak
 float phn=1.-smoothstep(-.10,.06,r.y-abs(r.x)*.95-.34*texture2D(pola,vec2(p.x*.11+r.x*.6,p.y*.021)).g+.07); atas=mix(atas,vec3(.20,.19,.085)*(.2+cerah*1.3),phn*.72);
 vec3 w=mix(badan,atas*mix(vec3(1.),dasar*2.3,.55),clamp(f,0.,.52)); w+=vec3(1.,.92,.76)*cerah*(pow(max(dot(normalize(r+vec3(s.x,0.,s.y)*1.6),surya),0.),170.)*.20+max(gelang,0.)*.20);
 // tepi: garis air terang tipis, lalu tanah basah yang lebih gelap dan memudar ke luar
 float e=tp, air=smoothstep(-.03,.035,e); w*=1.-.34*(1.-smoothstep(.0,.13,e)); w+=kabut*.09*(1.-smoothstep(.0,.035,abs(e-.05)));
 vec3 basah=dasar*vec3(.40,.34,.28)*(.14+cerah*1.15); float ab=smoothstep(-.78,-.04,tp+(gumpal-.5)*.4)*mix(.74,.50,statis); gl_FragColor=vec4(mix(basah,w,air),mix(ab,.84+.12*smoothstep(0.,.4,tp),air)*alfa);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}
#else
void main(){ vec3 kabut=pow(fogColor,vec3(2.2)); vec2 p=vD.xz; float t=mod(waktu,600.);
 vec3 a=texture2D(riak,p*.052+arus*t).xyz-.5, b=texture2D(riak,p.yx*.021+vec2(t*.011,-t*.007)).xyz-.5, c=texture2D(riak,p*.17+arus*t*1.9+vec2(t*.02,0.)).xyz-.5;
 float dk=1./(1.+vJ*.022), cerah=dot(kabut,vec3(.33)); vec2 s=(a.xy*.9+b.xy*1.1+c.xy*.6*dk)*(.35+.65*dk); vec3 n=normalize(vec3(s.x*.58,1.,s.y*.58)), v=normalize(cameraPosition-vD);
 float gumpal=texture2D(pola,p*.0105+vec2(t*.0011,-t*.0016)).g;
 // seberapa dekat ke tepi: k = kedalaman 0..1, bt = kedekatan buih 0..1
 float k=1., bt=0., jt=99.;
 if(sisi>0.) jt=sisi-abs(p.x); if(tepiUv>0.) jt=min(vUv.y,1.-vUv.y)*tepiUv;
 if(jt<90.){ k=smoothstep(-.5,10.5,jt+(gumpal-.5)*7.); bt=1.-smoothstep(0.,2.6,jt+(gumpal-.5)*2.2); }
 if(bidang.z>0.){ vec2 q=(p-bidang.xy)*bidang.zw; if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ q.y=1.-q.y; bt=max(bt,pow(texture2D(dekat,q).r,.42)*1.3-.10); k=min(k,1.-smoothstep(.02,.50,texture2D(jauh,q).r*1.25+(gumpal-.5)*.14)); } }
 // badan air
 float ombak=clamp(.5+(a.x+b.y+c.x*.5*dk)*1.5,0.,1.); vec3 dangkal=dasar*vec3(1.62,1.44,1.08), dalam=dasar*vec3(.74,.68,.64);
 vec3 badan=mix(dangkal,dalam,k)*mix(.72,1.22,ombak)*mix(.86,1.16,gumpal)*(.12+cerah*1.45);
 // pantulan langit berawan dan barisan pohon di tepi
 float f=.045+.62*pow(1.-max(dot(n,v),0.),3.7); vec3 r=reflect(-v,n); r.y=abs(r.y)+.02; vec3 atas=mix(kabut*1.05,kabut*vec3(.55,.75,1.),clamp(r.y*1.5,0.,1.));
 if(ringan<.5){ vec3 l=textureLod(langit,vec2(atan(r.z,-r.x)/3.14159+1.,1.-acos(clamp(r.y,0.,1.))/1.68),3.).rgb; atas=l*mix(vec3(1.),kabut/max(cerah,.001),.45)*min(1.,cerah*1.75); }
 atas=mix(atas,vec3(dot(atas,vec3(.3333)))*vec3(1.10,1.,.84),.62);   // pantulan dihangatkan supaya sungai tetap cokelat teh
 if(pohon.z>0.&&r.y<.55){ vec2 q=pohon.w>.5?p.yx:p, h=pohon.w>.5?r.zx:r.xz; float x=max(abs(h.x),.002), j=(h.x>0.?pohon.y-q.x:q.x-pohon.x), y=r.y/x*j, u=q.y+h.y/x*j, H=pohon.z*(.62+.75*textureLod(pola,vec2(u*.013,.3+step(0.,h.x)*.4),1.).g+.10); atas=mix(atas,vec3(.105,.135,.045)*(.25+cerah*1.5),smoothstep(H+1.4,H-1.2,y)*.9); }
 vec3 w=mix(badan,atas,clamp(f,0.,.82));
 // bercak cahaya bergoyang di permukaan
 vec2 g=p+s*2.6; float petak=smoothstep(.50,.72,gumpal+(1.-k)*.13);
 if(petak*dk>.12){ float l=clamp(log2(vJ*.03),0.,4.), r1=textureLod(pola,g*.036+vec2(t*.006,t*.004),l).r, r2=ringan<.5?textureLod(pola,g.yx*.041-vec2(t*.005,-t*.007),l).r:r1; w+=vec3(1.,.88,.62)*(1.-smoothstep(.02,.20,min(r1,r2)))*petak*.20*cerah*dk*mix(1.,.62,k); }
 // kilau matahari: jalur lembut ditambah titik yang berkedip
 float kl=pow(max(dot(r,surya),0.),26.); if(kl>.02) kl*=.16+.75*smoothstep(.80,.93,textureLod(pola,g*.33+vec2(t*.05,-t*.04),clamp(log2(vJ*.12),0.,5.)).a*.55+ombak*.5); w+=vec3(1.,.90,.70)*cerah*kl;
 // buih berenda di tepi, tiang, dan lambung
 if(bt>.01){ float l=clamp(log2(vJ*.06),0.,5.), rn=textureLod(pola,p*.115+s*.35+vec2(0.,t*.012),l).r, rk=textureLod(pola,p*.21-s*.25-vec2(t*.014,0.),l+.8).b, d=bt+.10*sin(t*1.25+gumpal*21.); float inti=smoothstep(.96,1.12,d)*.7, jala=smoothstep(.16,.66,d)*(1.-smoothstep(mix(.03,.05,d),mix(.18,.30,d),min(rn,rk*1.2))); w=mix(w,vec3(.93,.88,.76)*(.10+cerah*1.35),clamp(inti*(.55+.45*rk)+jala*.8,0.,1.)*.86); }
 gl_FragColor=vec4(w,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}
#endif` }); if (genangan) m.defines = { GENANGAN: 1 }; m.color = u.dasar.value; return m;
}

// ---------- peta tepi: dari mana saja benda memotong permukaan air (tepian, tiang jembatan, perahu diam), dihitung sekali di kartu gambar ----------
const layar = new T.Mesh(new T.PlaneGeometry(2, 2)), KL = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), KABUR = () => new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { g: { value: null }, a: { value: new T.Vector2() } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D g; uniform vec2 a; varying vec2 v; void main(){ float s=0.,w=0.; for(int i=-6;i<=6;i++){ float f=float(i), k=exp(-f*f*.075); s+=texture2D(g,v+a*f).r*k; w+=k; } gl_FragColor=vec4(vec3(s/w),1.); }' });
export function petaTepi(R, adegan, air, { x0, x1, z0, z1, y, tanpa = [] }) {
  const w = x1 - x0, d = z1 - z0, W = Math.min(2048, R.capabilities.maxTextureSize), H = Math.round(W * d / w), rt = (a, b) => new T.WebGLRenderTarget(a, b, { depthBuffer: false, generateMipmaps: false }), topeng = new T.WebGLRenderTarget(W, H), kam = new T.OrthographicCamera(-w / 2, w / 2, d / 2, -d / 2, 0, 14); kam.up.set(0, 0, -1); kam.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); kam.lookAt((x0 + x1) / 2, y - 9, (z0 + z1) / 2); kam.updateMatrixWorld();
  const simpan = [air, ...tanpa].map((o) => [o, o.visible]), latar = adegan.background, kabut = adegan.fog, warna = R.getClearColor(new T.Color()), alfa = R.getClearAlpha(), otomatis = R.shadowMap.autoUpdate; adegan.traverse((o) => { if ((o.isSprite || o.isPoints || o.isSkinnedMesh) && o.visible) { simpan.push([o, true]); } }); for (const [o] of simpan) o.visible = false;
  adegan.background = null; adegan.fog = null; adegan.overrideMaterial = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }); R.shadowMap.autoUpdate = false; R.setClearColor(0, 1); R.setRenderTarget(topeng); R.clear(); R.render(adegan, kam); adegan.overrideMaterial.dispose(); adegan.overrideMaterial = null; adegan.background = latar; adegan.fog = kabut; for (const [o, v] of simpan) o.visible = v;
  const m = KABUR(), kabur = (asal, a, b, jari) => { const p = rt(a, b), q = rt(a, b); layar.material = m; m.uniforms.g.value = asal; m.uniforms.a.value.set(jari / 5 / w, 0); R.setRenderTarget(p); R.render(layar, KL); m.uniforms.g.value = p.texture; m.uniforms.a.value.set(0, jari / 5 / d); R.setRenderTarget(q); R.render(layar, KL); p.dispose(); return q; };
  const dekat = kabur(topeng.texture, W, H, 1.15), a1 = kabur(topeng.texture, W >> 2, H >> 2, 2.6), jauh = kabur(a1.texture, W >> 3, H >> 3, 7); topeng.dispose(); a1.dispose(); m.dispose(); R.setRenderTarget(null); R.setClearColor(warna, alfa); R.shadowMap.autoUpdate = otomatis;
  const u = air.material.uniforms; u.dekat.value = dekat.texture; u.jauh.value = jauh.texture; u.bidang.value.set(x0, z0, 1 / w, 1 / d);
}

// ---------- buih yang ikut benda bergerak ----------
const BUIH = (isi, lain = {}) => new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -1, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), waktu, pola: { value: pola }, ...lain }, vertexShader: `attribute float kuat; varying vec2 vU; varying vec3 vD; varying float vK;
#include <fog_pars_vertex>
void main(){ vU=uv; vK=kuat; vec4 w=modelMatrix*vec4(position,1.); vD=w.xyz; vec4 mvPosition=viewMatrix*w; gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`, fragmentShader: `uniform float waktu; uniform sampler2D pola; varying vec2 vU; varying vec3 vD; varying float vK; uniform vec2 ukuran; uniform float laju;
#include <common>
#include <fog_pars_fragment>
void main(){ float cerah=dot(pow(fogColor,vec3(2.2)),vec3(.33)), t=mod(waktu,600.), a=0.; ${isi}
 if(a<.01) discard; gl_FragColor=vec4(vec3(.95,.90,.79)*(.10+cerah*1.35),min(a,1.));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` });
const bidang = (w, d, z = 0) => { const g = new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(0, 0, z); g.setAttribute('kuat', new T.BufferAttribute(new Float32Array(4).fill(1), 1)); return g; };
// lingkar buih mengikuti lambung: r setengah lebar, p setengah panjang; lancip = haluan meruncing (+z)
export function buihLambung(r, p, lancip = 0, laju = 0) {
  const w = r * 2 + 3.2, d = p * 2 + 3.6, m = new T.Mesh(bidang(w, d), BUIH(`vec2 q=(vU-.5)*ukuran.xy; q.y=-q.y; float R=${r.toFixed(2)}, P=${p.toFixed(2)}, s=clamp(q.y/P,-1.,1.); float lb=R*(1.-${lancip.toFixed(2)}*smoothstep(.5,1.,s))*(1.-.12*smoothstep(-.6,-1.,s)); float e=max(abs(q.x)-lb,abs(q.y)-P); vec2 o=max(vec2(abs(q.x)-lb,abs(q.y)-P),0.); e=e>0.?length(o):e; e+=(texture2D(pola,vD.xz*.05).g-.5)*.7-.07*sin(t*2.+q.y);
 float g=laju*t, rn=texture2D(pola,vec2(q.x,q.y+g)*.17).r, rk=texture2D(pola,vec2(q.x,q.y+g)*.27+.3).b; float dekat=1.-smoothstep(0.,1.45,e); a=(smoothstep(.55,.95,dekat)*(.6+.4*rk)+smoothstep(.05,.6,dekat)*(1.-smoothstep(.05,.36,min(rn,rk*1.2)))*.75)*smoothstep(-.16,-.02,e)*.85; if(laju>6.5&&q.y>-2.&&q.y<P*1.04) a*=smoothstep(R*.62,R*.74,abs(q.x)+max(q.y-P*.7,0.)*.2);`, { ukuran: { value: new T.Vector2(w, d) }, laju: { value: laju } })); m.renderOrder = 1; m.castShadow = false; m.userData.buih = true; return m;
}
// ombak di belakang kapal yang lajunya tetap: dua lengan melebar, tengahnya bergolak, memudar halus. ujung depan di z = 0, memanjang ke -z
const EKOR = `float v=vU.y, x=(vU.x-.5)*2.; float lb=mix(.62,1.,sqrt(v)), n=(texture2D(pola,vD.xz*.045).g-.5)*.22; float lengan=1.-smoothstep(0.,mix(.10,.20,v),abs(abs(x)-lb*.80+n)); float tengah=(1.-smoothstep(.0,mix(.30,.62,v),abs(x)+n*.6))*(1.-smoothstep(.12,.72,v));
 vec2 q=vec2(vD.x,vD.z); float rn=texture2D(pola,q*.13).r, rk=texture2D(pola,q*.24+.37).b, jala=1.-smoothstep(mix(.30,.04,v),mix(.62,.20,v),min(rn,rk*1.15)); float pudar=pow(1.-v,1.35)*smoothstep(0.,.025,v); a=(lengan*.95+tengah)*mix(1.,jala,smoothstep(.0,.22,v)*.9+.1)*pudar*vK*.92;`;
export function ombakTetap(lebar, panjang) { const g = new T.PlaneGeometry(lebar, panjang).rotateX(-Math.PI / 2).translate(0, 0, -panjang / 2), u = g.attributes.uv; g.setAttribute('kuat', new T.BufferAttribute(new Float32Array(4).fill(1), 1)); for (let i = 0; i < 4; i++) u.setY(i, 1 - u.getY(i)); const p = g.attributes.position; for (let i = 0; i < 4; i++) u.setY(i, -p.getZ(i) / panjang); const m = new T.Mesh(g, BUIH(EKOR, { ukuran: { value: new T.Vector2() }, laju: { value: 0 } })); m.renderOrder = 1; m.userData.buih = true; return m; }
// jejak ombak kapal Humus: pita yang mengikuti lintasan kapal
export function jejakKapal(N = 72, SELA = .85, L0 = 2.1, L1 = 9) {
  const g = new T.BufferGeometry(), P = new Float32Array(N * 6), U = new Float32Array(N * 4), K = new Float32Array(N * 2), I = []; for (let i = 0; i < N; i++) { U.set([0, i / (N - 1), 1, i / (N - 1)], i * 4); if (i < N - 1) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  g.setAttribute('position', new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setAttribute('kuat', new T.BufferAttribute(K, 1).setUsage(T.DynamicDrawUsage)); g.setIndex(I); const bh = BUIH(EKOR, { ukuran: { value: new T.Vector2() }, laju: { value: 0 } }); bh.side = T.DoubleSide; const m = new T.Mesh(g, bh); m.frustumCulled = false; m.renderOrder = 1; let T_ = [];
  return { mesh: m, kosongkan() { T_ = []; K.fill(0); g.attributes.kuat.needsUpdate = true; }, maju(x, z, arah, kuat) {
    if (!T_.length) T_ = Array.from({ length: N }, (_, i) => ({ x: x - Math.sin(arah) * i * .01, z: z - Math.cos(arah) * i * .01, k: 0 })); const a = T_[1], d = Math.hypot(x - a.x, z - a.z); T_[0] = { x, z, k: kuat }; if (d > SELA) { T_.unshift({ x, z, k: kuat }); T_.length = N; } const geser = Math.min(1, Math.hypot(T_[0].x - T_[1].x, T_[0].z - T_[1].z) / SELA);
    for (let i = 0; i < N; i++) { const p = T_[i], q = T_[Math.max(0, i - 1)], r = T_[Math.min(N - 1, i + 1)]; let dx = q.x - r.x, dz = q.z - r.z; const l = Math.hypot(dx, dz) || 1; if (l < .02) { dx = Math.sin(arah); dz = Math.cos(arah); } else { dx /= l; dz /= l; } const v = Math.max(0, i - 1 + (i ? geser : 0)) / (N - 1), w = L0 + (L1 - L0) * v; P.set([p.x + dz * w, .07, p.z - dx * w, p.x - dz * w, .07, p.z + dx * w], i * 6); U[i * 4 + 1] = U[i * 4 + 3] = v; K[i * 2] = K[i * 2 + 1] = p.k; }
    g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = g.attributes.kuat.needsUpdate = true;
  } };
}
