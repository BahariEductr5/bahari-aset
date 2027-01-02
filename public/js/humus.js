// HUMUS dari model 3D kiriman Pak Rahmat: rambut jabrik, mata sayu, seragam SMP, ransel hitam. Rangka 22 tulang dan klip jalan/larinya sama dengan warga.
import * as T from 'three';
import { kel, bentuk, gabung } from './dunia.js';
import { data as berkas, gambar } from './simpan.js';
import { rangkaBaru, mainkan, klip, METER, bongkar } from './warga.js';

const { default: modelHumus, kepala } = berkas('js/humus-model.js');
export const TINGGI = .8;   // Humus 1,36 m, Pak Guru 1,7 m; tingginya 6,5 kepala
const HELM = 1.12;           // kepala dan helm di motor memakai ukuran kepala yang lama
// Bahan 3D lembut: cahaya membungkus badan, sedikit tembus kulit, kilau tipis per jenis bahan, tanpa garis tepi.
// titik: jenis bahan (0 kain, 1 kulit, 2 kulit samak, 3 logam, 4 kain tas, 5 kosong, 6 rambut, 7 muka yang rautnya berganti); gambar dan warna titik sudah memuat bayangan lipatan (AO)
const BUNGKUS = [[.30, .32, .36], [.78, .52, .42], [.16, .16, .16], [.12, .12, .12], [.95, .95, .95], [.95, .95, .95], [.22, .22, .24], [.78, .52, .42]];   // seberapa jauh terang merambat ke sisi gelap, per warna
const KILAU = [[.015, 6, .10], [.045, 14, .16], [.20, 26, .20], [.85, 34, .25], [.045, 9, .16], [.10, 60, 0], [.15, 20, .06], [.030, 14, .14]];   // kuat pantulan, ketajaman, cahaya tepi
export function bahanLembut(map, raut, lebar) {
  const m = new T.MeshLambertMaterial({ map, vertexColors: true, side: T.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.raut = raut; s.uniforms.bungkus = { value: BUNGKUS.map((v) => new T.Vector3(...v)) }; s.uniforms.kilau = { value: KILAU.map((v) => new T.Vector3(...v)) };
    s.vertexShader = 'attribute float bahan; uniform float raut; uniform vec3 bungkus[8]; uniform vec3 kilau[8]; varying vec3 vBungkus; varying vec3 vKilau;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nint jb = int(bahan + .5); vBungkus = bungkus[jb]; vKilau = kilau[jb]; if (jb == 7) vMapUv.x += raut * ' + lebar.toFixed(7) + ';');
    s.fragmentShader = 'varying vec3 vBungkus; varying vec3 vKilau; vec3 pantul = vec3(0.); vec3 sekitar = vec3(0.);\n' + s.fragmentShader
      .replace('#include <map_fragment>', 'diffuseColor *= texture2D(map, vMapUv, -.7);')   // garis mata dan mulut tetap tegas dari jauh
      .replace('#include <lights_lambert_pars_fragment>', T.ShaderChunk.lights_lambert_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );', 'vec3 dotNL = clamp((vec3(dot(geometryNormal, directLight.direction)) + vBungkus) / (1. + vBungkus), 0., 1.); dotNL *= dotNL * (1.6 - .6 * dotNL); float dh = saturate(dot(geometryNormal, normalize(directLight.direction + geometryViewDir))); pantul += directLight.color * pow(dh, vKilau.y) * vKilau.x * smoothstep(-.1, .4, dot(geometryNormal, directLight.direction)) * .318;')
        .replace('reflectedLight.indirectDiffuse +=', 'sekitar += irradiance * .318; reflectedLight.indirectDiffuse += 1.32 *'))
      .replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;', `float tepi = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.2);
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance + pantul * (.45 + 3. * sqrt(max(diffuseColor.g, 0.))) * .8 + sekitar * tepi * vKilau.z * (.25 + diffuseColor.rgb);
	outgoingLight = mix(outgoingLight, .74 + .26 * (1. - exp(-(outgoingLight - .74) / .26)), step(.74, outgoingLight));`);
  };
  return m;
}
export async function buatHumus() {
  const akar = kel(), peta = await new T.TextureLoader().loadAsync(gambar('humus.webp')); peta.flipY = false; peta.colorSpace = T.SRGBColorSpace; peta.anisotropy = 4;
  const raut = { value: 0 }, kulit = bahanLembut(peta, raut, kepala.raut);
  const urut = rangkaBaru(kepala.tulang), B = Object.fromEntries(urut.map((b) => [b.name, b])), data = bongkar(modelHumus); let o = 0, model, rangka;
  const tempel = (g, m) => { const s = new T.SkinnedMesh(g, m); s.onBeforeRender = () => rangka.update(); s.frustumCulled = false; model.add(s); s.bind(rangka, new T.Matrix4()); return s; };
  for (const h of kepala.bagian) {
    const n = h.n, ambil = (C, k) => { const a = new C(data, o, k); o += a.byteLength; return a; }, p = ambil(Uint16Array, n * 3), u = ambil(Uint16Array, n * 2), I = ambil(Uint16Array, h.i), N = ambil(Int8Array, n * 3), C = ambil(Uint8Array, n), S = ambil(Uint8Array, n * 3), Wt = ambil(Uint8Array, n * 2), J_ = ambil(Uint8Array, n); o += (4 - o % 4) % 4;
    const g = new T.BufferGeometry(), P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = h.lo[i % 3] + p[i] / 65535 * h.r;
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(N, (v) => v / 127), 3)); g.setAttribute('uv', new T.BufferAttribute(Float32Array.from(u, (v) => v / 65535), 2)); g.setAttribute('bahan', new T.BufferAttribute(Float32Array.from(J_), 1)); g.setAttribute('color', new T.BufferAttribute(Uint8Array.from({ length: n * 3 }, (_, i) => C[i / 3 | 0]), 3, true));
    const si = new Uint8Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const a = Wt[i * 2] / 255, b = Wt[i * 2 + 1] / 255; for (let k = 0; k < 3; k++) si[i * 4 + k] = S[i * 3 + k]; sw[i * 4] = a; sw[i * 4 + 1] = b; sw[i * 4 + 2] = Math.max(0, 1 - a - b); }
    g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); g.setIndex(new T.BufferAttribute(I, 1));
    if (!model) { model = new T.SkinnedMesh(g, kulit); model.add(urut[0]); model.updateMatrixWorld(true); model.bind(rangka = new T.Skeleton(urut)); model.scale.setScalar(METER * TINGGI); model.frustumCulled = false; model.castShadow = true; model.onBeforeRender = () => rangka.update(); model.userData = { tulang: B, urut }; akar.add(model); model.name = h.nama; continue; }
    const m = tempel(g, kulit); m.name = h.nama; m.castShadow = true;
  }
  // saat berhelm: hanya rambut di dalam helm yang tampak (poni dan cambang)
  const rb = model.children.find((c) => c.name === 'M_Rambut'), kp = new T.Vector3(); { let b = B.head; while (b.isBone) { kp.add(b.userData.asal); b = b.parent; } }
  const pr = rb.geometry.attributes.position, ir = rb.geometry.index.array, dalam = (i) => { const x = (pr.getX(i) - kp.x) * HELM + .008, y = (pr.getY(i) - kp.y) * HELM - .116, z = ((pr.getZ(i) - kp.z) * HELM - .006) / 1.0; return x * x + y * y + z * z < .166 ** 2; }, J = []; for (let i = 0; i < ir.length; i += 3) if (dalam(ir[i]) && dalam(ir[i + 1]) && dalam(ir[i + 2])) J.push(ir[i], ir[i + 1], ir[i + 2]); const gp = rb.geometry.clone(); gp.setIndex(J); const poni = tempel(gp, kulit); poni.visible = false;
  // lima raut berderet di gambar: 0 biasa (mata sayu), 1 berkedip, 2 membidik, 3 kaget, 4 gembira. pergantian raut diselingi kedip singkat
  let kini = 0, jeda = 0;
  // alat gelembung bergagang: gagang masuk ke lorong kepalan, laras di sisi telunjuk searah lengan
  const m = kel(), X = 1.5708; bentuk(new T.CylinderGeometry(.0125, .0135, .088, 10), 0x0f7f92, 0, 0, -.002, m, true).rotation.x = X;
  bentuk(new T.CylinderGeometry(.027, .030, .165, 14), 0x16a5bb, 0, -.045, .062, m, true); bentuk(new T.CylinderGeometry(.031, .031, .012, 14), 0xffc93c, 0, .032, .062, m, true); bentuk(new T.CylinderGeometry(.030, .047, .042, 16), 0xffc93c, 0, -.148, .062, m, true); bentuk(new T.TorusGeometry(.046, .0065, 8, 18), 0xff9f1c, 0, -.170, .062, m, true).rotation.x = X; bentuk(new T.SphereGeometry(.029, 14, 10), 0xc9f6ff, 0, -.020, .108, m, true); bentuk(new T.CylinderGeometry(.013, .013, .02, 10), 0xff9f1c, 0, -.020, .086, m, true).rotation.x = X; bentuk(new T.BoxGeometry(.008, .026, .012), 0xff9f1c, 0, -.036, .030, m, true);
  const meriam = gabung(m); meriam.position.set(.012, -.066, .002); meriam.name = 'meriam'; B.hand_r.add(meriam);
  // berdiri tegak menurut lembar tokoh, hanya napas dan sedikit goyangan kepala yang bergerak
  const E = new T.Euler(), Q = new T.Quaternion(), putar = (n, x, y, z, k) => B[n].quaternion.slerp(Q.setFromEuler(E.set(x, y, z)), k), tambah = (n, x, y, z) => B[n].quaternion.multiply(Q.setFromEuler(E.set(x, y, z))), TAU = Math.PI * 2;
  const berdiri = (t) => { urut.forEach((b, i) => b.quaternion.fromArray(kepala.diam[i])); const n = Math.sin(t * 1.9), g = Math.sin(t * .55); B.pelvis.position.fromArray(kepala.pinggul); B.pelvis.position.y += n * .0012; tambah('spine_02', -.010 * n, 0, g * .006); tambah('spine_03', -.008 * n, 0, 0); tambah('head', .03 + .012 * n, Math.sin(t * .37) * .07, -g * .015); tambah('upperarm_l', .010 * n, 0, .008 * n); tambah('upperarm_r', .010 * n, 0, -.008 * n); };
  let kedip = 2, bidikK = 0, lajuK = 0;
  return { akar, model, tulang: B, meriam, poni, rambut: model.children.filter((c) => c.name === 'M_Rambut'), berhelm(ya) { B.head.scale.setScalar(ya ? HELM : 1); return 1 / HELM; }, gerak(dt, { laju, langkah, bidik, t, luka, riang, duduk }) {
    const L = Math.min(1, dt * 18); lajuK += (laju - lajuK) * L; bidikK += (bidik - bidikK) * L; if (!duduk) berdiri(t);
    if (lajuK > .02 && !duduk) { const f = ((langkah / TAU) % 1 + 1) % 1, jl = Math.max(0, 1 - Math.abs(lajuK - .35) / .35); if (jl > 0 && lajuK < .7) mainkan(urut, 'walk', f * klip.walk.n * klip.walk.dt, Math.min(1, lajuK * 4)); mainkan(urut, 'run', f * klip.run.n * klip.run.dt, Math.max(0, Math.min(1, (lajuK - .3) / .4))); }
    if (bidikK > .02 && !duduk) { putar('clavicle_r', 0, 0, 0, bidikK); putar('upperarm_r', -1.42, 0, .1, bidikK); putar('lowerarm_r', -.12, 0, 0, bidikK); putar('hand_r', 0, 0, 0, bidikK); putar('upperarm_l', -.95, 0, 0, bidikK); putar('lowerarm_l', -.85, 0, -.55, bidikK); putar('spine_03', 0, 0, 0, bidikK * .8); }
    kedip -= dt; if (kedip < 0) kedip = 2.5 + Math.random() * 2.5; const e = luka ? 3 : riang ? 4 : bidik > .3 ? 2 : 0; if (e !== kini) { kini = e; jeda = .07; } jeda -= dt; raut.value = jeda > 0 || (kedip < .12 && e < 3) ? 1 : kini;
  } };
}
