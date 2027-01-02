// PAK GURU: badan dan kepala dari dua model GLB kiriman Pak Rahmat, diringankan tanpa mengubah rupa; rangka 22 tulang dan gerakannya sama dengan warga. Seragam dinas cokelat tanpa nama, merek, dan lambang.
import * as T from 'three';
import { data as berkas, gambar } from './simpan.js';
import { buatHelm, BESAR } from './motor.js';
import { kel, bentuk, gabung } from './dunia.js';
import { raih, METER, rangkaBaru, mainkan, bongkar } from './warga.js';
import { waktu } from './tanaman.js';

const { default: modelGuru, ukuran } = berkas('js/guru-model.js');
const HITAM = 0x17181c, BERKACAMATA = false;   // Pak Rahmat memilih model aslinya apa adanya (2 Jan 2027)
let geo, kulit, geoKepala, kulitKepala;
export async function muatKepala() {   // dipanggil sekali saat game dimuat
  const t = await new T.TextureLoader().loadAsync(gambar('guru.webp')); t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const na = await new T.TextureLoader().loadAsync(gambar('guru-arah.webp')); na.flipY = false; na.anisotropy = 4;
  kulit = new T.MeshStandardMaterial({ map: t, normalMap: na, roughness: .82, metalness: 0, side: T.DoubleSide });   // warna dan detail asli model, tanpa penghalusan
  const tk = await new T.TextureLoader().loadAsync(gambar('guru-kepala.webp')); tk.flipY = false; tk.colorSpace = T.SRGBColorSpace; tk.anisotropy = 8; kulitKepala = new T.MeshStandardMaterial({ map: tk, color: new T.Color(1.14, 1.14, 1.14), roughness: .72, metalness: 0 });
  const d = bongkar(modelGuru); let o = 0; [geo, geoKepala] = ukuran.bagian.map(({ n, i, lo, r }) => {
    const a = (C, k) => { const q = new C(d, o, k); o += q.byteLength; return q; }, p = a(Uint16Array, n * 3), u = a(Uint16Array, n * 2), I = a(Uint16Array, i), N = a(Int8Array, n * 3), S = a(Uint8Array, n * 3), W = a(Uint8Array, n * 2); a(Uint8Array, n); o += (4 - o % 4) % 4;
    const P = new Float32Array(n * 3), si = new Uint8Array(n * 4), sw = new Float32Array(n * 4); for (let k = 0; k < n * 3; k++) P[k] = lo[k % 3] + p[k] / 65535 * r; for (let k = 0; k < n; k++) { const x = W[k * 2] / 255, y = W[k * 2 + 1] / 255; for (let q = 0; q < 3; q++) si[k * 4 + q] = S[k * 3 + q]; sw.set([x, y, Math.max(0, 1 - x - y)], k * 4); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(N, (v) => v / 127), 3)); g.setAttribute('uv', new T.BufferAttribute(Float32Array.from(u, (v) => v / 65535), 2)); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); g.setIndex(new T.BufferAttribute(I, 1)); g.boundingSphere = new T.Sphere(new T.Vector3(0, .9, 0), 1.3); return g;
  });
}
// kacamata hitam: bingkai persegi membulat di depan mata, kaki menyusur pelipis lalu melengkung di belakang telinga. satuan meter terhadap tulang kepala
const kacamata = () => {
  const g = kel(), V = (p) => new T.Vector3(...p), pipa = (P, r, n) => bentuk(new T.TubeGeometry(new T.CatmullRomCurve3(P), n, r, 6), HITAM, 0, 0, 0, g, true), { lensa, hidung, kaki } = ukuran, A = .0262, B = .0178;
  for (const [i, q] of [[0, 1], [1, -1]]) {
    const [cx, cy, c0] = lensa[i], cz = c0 + .005, P = []; for (let k = 0; k < 28; k++) { const a = k / 28 * 6.28319, c = Math.cos(a), s = Math.sin(a), x = Math.sign(c) * Math.abs(c) ** .55 * A, y = Math.sign(s) * Math.abs(s) ** .55 * B; P.push(new T.Vector3(cx + x, cy + y, cz - Math.max(0, x * q + .006) * .32 + Math.max(0, -x * q - .012) * .38)); }
    bentuk(new T.TubeGeometry(new T.CatmullRomCurve3(P, true), 56, .0024, 6, true), HITAM, 0, 0, 0, g, true);
    const k = kaki[i], e = k[5]; pipa([V([cx + q * (A + .001), cy + .010, cz - .0095]), V([(cx + q * A + k[0][0]) / 2 + q * .004, k[0][1], (cz - .010 + k[0][2]) / 2]), ...k.slice(0, 5).map(V), V([e[0] - q * .002, e[1] - .002, e[2]]), V([e[0] - q * .004, e[1] - .014, e[2] - .013]), V([e[0] - q * .008, e[1] - .028, e[2] - .018])], .0021, 44);
  }
  const [a, b] = ukuran.lensa; pipa([V([b[0] + A, b[1] + .006, b[2] + .0105]), V([(a[0] + b[0]) / 2, a[1] + .010, a[2] + .0125]), V([a[0] - A, a[1] + .006, a[2] + .0105])], .0024, 10); return gabung(g);
};
let ke = 0;
// berdiri tegap: punggung, bahu, dan kaki diluruskan dari klip warga, gerak tangan saat bicara tetap. tunduk = sudut pandang ke bawah (radian), menoleh pelan
const LURUS = [['pelvis', .9], ['spine_01', .9], ['spine_02', .9], ['spine_03', .85], ['neck_01', .9], ['head', .75], ['clavicle_l', .8], ['clavicle_r', .8], ['thigh_l', .8], ['thigh_r', .8], ['calf_l', .85], ['calf_r', .85], ['foot_l', .85], ['foot_r', .85]], QN = new T.Quaternion(), QP = new T.Quaternion(), EP = new T.Euler();
function tegap(u) {
  const t = u.tulang; for (const [n, k] of LURUS) t[n].quaternion.slerp(QN, k); t.pelvis.position.lerp(t.pelvis.userData.asal, .85); const p = (x, y, z) => QP.setFromEuler(EP.set(x, y, z));
  t.spine_02.quaternion.multiply(p(-.035, 0, 0)); t.spine_03.quaternion.multiply(p(-.035, 0, 0)); t.neck_01.quaternion.multiply(p(.05, 0, 0)); for (const q of [1, -1]) t[q > 0 ? 'thigh_l' : 'thigh_r'].quaternion.multiply(p(0, 0, q * .035));
  const a = u.tunduk || 0; u.kini = (u.kini ?? a) + (a - (u.kini ?? a)) * .16; t.neck_01.quaternion.multiply(p(u.kini * .4, 0, 0)); t.head.quaternion.multiply(p(u.kini * .6, 0, 0));
}
export function guruBerdiri() {
  const tl = rangkaBaru(ukuran.tulang), m = new T.SkinnedMesh(geo, kulit); m.add(tl[0]); m.updateMatrixWorld(true); m.bind(new T.Skeleton(tl)); m.castShadow = true;
  const muka = new T.SkinnedMesh(geoKepala, kulitKepala); muka.name = 'muka'; muka.castShadow = true; muka.frustumCulled = false; m.add(muka); muka.bind(m.skeleton, new T.Matrix4()); m.scale.setScalar(METER); m.boundingSphere = new T.Sphere(new T.Vector3(0, .9, 0), 1.3);
  const geser = ++ke * 1.9, u = m.userData; u.tulang = Object.fromEntries(tl.map((b) => [b.name, b])); u.urut = tl; u.klip = 'idle'; mainkan(tl, 'idle', geser); m.kepala = u.tulang.head; if (BERKACAMATA) { const k = kacamata(); k.name = 'kacamata'; m.kepala.add(k); }
  m.onBeforeRender = () => { if (u.klip && u.akhir !== waktu.value) { u.akhir = waktu.value; mainkan(tl, u.klip, waktu.value + geser); if (u.klip === 'idle' || u.klip === 'talk') tegap(u); } }; return m;
}

// posisi duduk di motor. semua titik memakai ukuran motor (meter), y = 0 di tanah
const MT = METER * BESAR, TJ = new T.Matrix4(), QT = new T.Quaternion(), QK = new T.Quaternion(), EU = new T.Euler();
export function duduk(m, skala, { pinggul, kaki, tangan, telapak, membungkuk, lihat = 0, siku = [.5, -.6, -.5], lutut = [.35, .6, 1] }) {
  const t = m.userData.tulang, a = t.pelvis.userData.asal, ke = (p) => [(p[0] - (m.dx || 0)) * MT / skala, (p[1] * MT - m.position.y) / skala, (p[2] * MT - m.position.z) / skala];
  t.pelvis.position.copy(a); m.position.set(-a.x * skala, pinggul[0] * MT - a.y * skala, pinggul[1] * MT - a.z * skala); m.dx = -a.x * skala / MT; for (const k in t) t[k].quaternion.identity();
  t.pelvis.rotation.x = membungkuk * .3; t.spine_01.rotation.x = membungkuk * .5; t.spine_02.rotation.x = membungkuk * .3; t.neck_01.rotation.x = -membungkuk * .5; t.head.rotation.x = lihat - membungkuk * .5;
  for (const q of [1, -1]) {
    const s = q > 0 ? '_l' : '_r', w = raih(m, 'thigh' + s, 'calf' + s, 'foot' + s, ke([kaki[0] * q, kaki[1], kaki[2]]), [lutut[0] * q, lutut[1], lutut[2]]); t['foot' + s].quaternion.copy(w).invert().multiply(QT.setFromEuler(EU.set(0, q * .12, 0)));
    const v = raih(m, 'upperarm' + s, 'lowerarm' + s, 'hand' + s, ke([tangan[0] * q, tangan[1], tangan[2]]), [siku[0] * q, siku[1], siku[2]]); TJ.makeBasis(new T.Vector3(0, q, 0), new T.Vector3(0, 0, -1), new T.Vector3(-q, 0, 0));   // telapak menghadap ke bawah, jari ke depan
     QK.setFromRotationMatrix(TJ).premultiply(QT.setFromEuler(EU.set(telapak, 0, 0))); t['hand' + s].quaternion.copy(v).invert().multiply(QK);
  }
}
// jari dilipat dua ruas supaya menggenggam setang
let geoGenggam; function genggam(m) {
  if (!geoGenggam) {
    geoGenggam = geo.clone(); const p = geoGenggam.attributes.position, nr = geoGenggam.attributes.normal, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, O = ukuran.tulang, u = m.userData.urut;
    for (const [n, q] of [['hand_l', 1], ['hand_r', -1]]) { const k = u.findIndex((b) => b.name === n), J = new T.Vector3(); for (let b = u[k]; b.isBone; b = b.parent) J.add(b.userData.asal); const lipat = (y0, lebar, sudut) => { for (let i = 0; i < p.count; i++) { if (si.getX(i) !== k || sw.getX(i) < .9) continue; const x = (p.getX(i) - J.x) * q, y = p.getY(i) - J.y, t = Math.min(1, Math.max(0, (y0 + lebar - y) / (2 * lebar))); if (!t) continue; const a = -sudut * t, c = Math.cos(a), s = Math.sin(a), dx = x + .008, dy = y - y0, nx = nr.getX(i) * q, ny = nr.getY(i); p.setXY(i, J.x + (dx * c - dy * s - .008) * q, J.y + y0 + dx * s + dy * c); nr.setXY(i, (nx * c - ny * s) * q, nx * s + ny * c); } }; lipat(-.122, .010, 1.0); lipat(-.088, .012, 1.05); }
  } m.geometry = geoGenggam;
}
export function guruMotor() {   // memboncengkan Humus, helm toska merah muda tanpa merek
  const m = guruBerdiri(); genggam(m); m.userData.klip = null; m.onBeforeRender = m.getObjectByName('muka').onBeforeRender = () => m.skeleton.update();   // tanpa ini three memakai tulang dari gambar sebelumnya saat bayangan tidak digambar, jadi badan tertinggal dari motor
  m.frustumCulled = false; m.duduk = () => duduk(m, m.scale.x, { pinggul: [.815, -.20], kaki: [.205, .335, -.05], tangan: [.362, 1.035, .285], telapak: .35, membungkuk: .42, lutut: [1.1, .6, 1] }); m.duduk();
  const h = buatHelm(.168, 'toska'); h.position.set(.007, .118, .022); m.kepala.add(h); return m;
}
