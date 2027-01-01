// PAK GURU: kepala dari model GLB kiriman Pak Rahmat; badan, rangka, dan gerakannya dari model warga, berseragam dinas cokelat tanpa nama, merek, dan lambang.
import * as T from 'three';
import { data as berkas, gambar } from './simpan.js';
import { buatHelm, BESAR } from './motor.js';
import { kel, bentuk, batang, gabung } from './dunia.js';
import { buatTokoh, raih, METER } from './warga.js';

const { default: modelGuru, ukuran, kerah, banyakKerah } = berkas('js/guru-model.js');
const KHAKI = 0x8f5c2a, KHAKI2 = 0x794b20, KANCING = 0x4a2d10, KULIT = 0xa3704f, HITAM = 0x1b1c20, S = 2.75;
const bongkar = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
let kepala;
export async function muatKepala() {   // dipanggil sekali saat game dimuat
  const t = await new T.TextureLoader().loadAsync(gambar('guru.jpg')); t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  const d = bongkar(modelGuru), { n, i, lo, r } = ukuran, geo = new T.BufferGeometry(), p = new Uint16Array(d, 0, n * 3), P = new Float32Array(n * 3); for (let k = 0; k < n * 3; k++) P[k] = lo[k % 3] + p[k] / 65535 * r;
  geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setAttribute('uv', new T.BufferAttribute(new Uint16Array(d, n * 6, n * 2), 2, true)); geo.setIndex(new T.BufferAttribute(new Uint16Array(d, n * 10, i), 1)); geo.setAttribute('normal', new T.BufferAttribute(Float32Array.from(new Int8Array(d, n * 10 + i * 2, n * 3), (v) => v / 127), 3));
  geo.translate(0, -1.5, 0); geo.scale(S, S, S);
  kepala = new T.Mesh(geo, new T.MeshLambertMaterial({ map: t, side: T.DoubleSide })); kepala.castShadow = true;
}
// kaki kacamata (meter pada berkas GLB): menyusur pelipis, bertumpu di pangkal atas telinga, lalu melengkung ke belakang telinga
const KAKI = [[[0.0586,1.7065,0.12],[0.0633,1.706,0.105],[0.0675,1.705,0.09],[0.0707,1.704,0.075],[0.0739,1.7025,0.06],[0.0732,1.7005,0.048],[0.0727,1.6965,0.036],[0.069,1.688,0.0275],[0.0665,1.677,0.0245]],[[0.0595,1.7065,0.12],[0.0633,1.706,0.105],[0.0675,1.705,0.09],[0.0719,1.704,0.075],[0.0757,1.7025,0.06],[0.0767,1.7005,0.048],[0.0756,1.6965,0.036],[0.0723,1.688,0.0275],[0.0685,1.677,0.0245]]];
const kacamata = () => {
  const g = kel(), A = [.0305, 1.7010, .1585], b = (x, y, z) => new T.Vector3(x * S, (y - 1.5) * S, z * S), pipa = (P, r, n) => bentuk(new T.TubeGeometry(new T.CatmullRomCurve3(P), n, r, 6), HITAM, 0, 0, 0, g, true);
  for (const q of [1, -1]) {
    const r = bentuk(new T.TorusGeometry(.066, .0078, 8, 4, Math.PI * 2).rotateZ(Math.PI / 4), HITAM, q * A[0] * S, (A[1] - 1.5) * S, A[2] * S, g, true); r.scale.set(1.12, .92, .8); r.rotation.y = q * .20;
    pipa([b(q * .0490, 1.7090, .1535), b(q * .0560, 1.7088, .1500), b(q * .0605, 1.7082, .1400), b(q * .0622, 1.7074, .1240), ...KAKI[q > 0 ? 0 : 1].slice(1).map(([x, y, z]) => b(q * x, y, z))], .0062, 40);
  }
  pipa([b(-.0125, 1.7045, .1620), b(0, 1.7062, .1640), b(.0125, 1.7045, .1620)], .0070, 8); return gabung(g);
};
// kepala menempel pada tulang kepala badan warga, dengan ukuran kepala orang dewasa
const pasangKepala = (o) => { const k = kepala.clone(); k.position.set(.001, -.112, -.062); k.scale.setScalar(1.2 / S); o.userData.tulang.head.add(k); const m = kacamata(); m.name = 'kacamata'; k.add(m); return k; };
// kerah kemeja dilebarkan sedikit supaya melingkari leher, hanya untuk Pak Guru
let bajuGuru; const pasangKerah = (o) => {
  if (!bajuGuru) { const d = bongkar(kerah), N = new Uint16Array(d, 0, banyakKerah), G = new Int8Array(d, banyakKerah * 2), h = o.geometry, p = h.attributes.position.clone(); N.forEach((v, i) => p.setXYZ(v, p.getX(v) + G[i * 3] * .0004, p.getY(v) + G[i * 3 + 1] * .0004, p.getZ(v) + G[i * 3 + 2] * .0004)); bajuGuru = new T.BufferGeometry(); for (const k in h.attributes) bajuGuru.setAttribute(k, h.attributes[k]); bajuGuru.setAttribute('position', p); bajuGuru.setIndex(h.index); bajuGuru.boundingSphere = h.boundingSphere; }
  o.geometry = bajuGuru;
};

// jam tangan hitam di pergelangan kiri, menempel pada tulang hand_l; sumbunya searah lengan bawah
const pasangJam = (o) => {
  const g = kel(), X = Math.PI / 2; bentuk(new T.CylinderGeometry(1, 1, .023, 20, 1), 0x15161a, 0, 0, 0, g, true).scale.set(.0265, 1, .0335); bentuk(new T.CylinderGeometry(1, 1, .013, 20, 1), 0x24262c, 0, 0, 0, g, true).scale.set(.0278, 1, .0348);
  bentuk(new T.CylinderGeometry(.0195, .0205, .011, 20), 0x17181c, .0285, 0, 0, g, true).rotation.z = -X; bentuk(new T.TorusGeometry(.0172, .0021, 8, 22), 0x9aa1ab, .0345, 0, 0, g, true).rotation.y = X; bentuk(new T.CylinderGeometry(.0155, .0155, .0012, 20), 0x2c333c, .0345, 0, 0, g, true).rotation.z = -X;
  bentuk(new T.BoxGeometry(.0012, .0105, .0016), 0xe8edf2, .0356, .0045, 0, g, true); bentuk(new T.BoxGeometry(.0012, .0016, .0080), 0xe8edf2, .0356, 0, .0035, g, true); bentuk(new T.BoxGeometry(.0050, .0050, .0040), 0x9aa1ab, .0285, 0, .0215, g, true);
  const m = gabung(g), u = new T.Vector3(.008, .941, -.339).normalize(); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), u); m.position.copy(u).multiplyScalar(.031).add(new T.Vector3(.001, 0, -.002)); m.name = 'jam'; o.userData.tulang.hand_l.add(m);
};
const badanGuru = () => { const m = buatTokoh('pria', { 1: KHAKI, 2: KHAKI2, 6: KULIT, 9: KULIT }, { buang: [5, 7, 8, 9], skala: 1 }); pasangKerah(m); m.kepala = pasangKepala(m); pasangJam(m); return m; };
export const guruBerdiri = badanGuru;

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
export function guruMotor() {   // memboncengkan Humus, helm toska merah muda tanpa merek
  const m = badanGuru(); m.userData.klip = null; m.onBeforeRender = () => {}; m.frustumCulled = false; m.duduk = () => duduk(m, m.scale.x, { pinggul: [.815, -.26], kaki: [.195, .335, -.05], tangan: [.325, 1.075, .225], telapak: .25, membungkuk: .26 }); m.duduk();
  const h = buatHelm(.385, 'toska'); h.position.set(0, .5, .075); m.kepala.add(h); return m;
}
