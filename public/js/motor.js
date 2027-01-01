// MOTOR BEBEK SPORT dan HELM: bentuk umum dengan warna dari gambar acuan Pak Rahmat, tanpa merek, tulisan, dan logo.
import * as T from 'three';
import { kel, bentuk, kotak, batang, gabung } from './dunia.js';
import { aset } from './aset.js';
import { METER } from './warga.js';
import { nyala, MERAH, PUTIH } from './nyala.js';

// Motor bebek berukuran nyata: "Underbone motorcycle" dari Asia 3D Assets oleh Pandhu Wibowo (CC BY 4.0), dicat ulang biru, perak, dan hitam. Roda terpisah supaya bisa berputar.
export const BESAR = 1.22;   // perbandingan motor dan pengendara mengikuti lembar tokoh Pak Rahmat
export const PUSAT = { depan: [.283, .619], belakang: [.288, -.62] };   // tinggi dan letak poros roda, meter
export function buatMotor(standar = true) {
  const o = new T.Group(), g = kel(); g.add(aset('motor', 0x1b48e0)); const roda = [['rodaD', PUSAT.depan], ['rodaB', PUSAT.belakang]].map(([n, [y, z]]) => { const m = aset(n, null); m.position.set(0, y, z); if (standar) g.add(m); return m; });
  if (standar) { batang(g, [.1, .3, -.02], [.21, .015, -.12], .013, 0x24262b, 6); g.rotation.z = -.09; }
  // pijakan belakang dinaikkan 9 cm supaya lutut Humus menekuk wajar saat duduk, lalu diberi dudukan ke rangka
  if (!standar) for (const o of g.children) { const p = o.geometry && o.geometry.attributes.position; if (!p) continue; for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) > .146 && Math.abs(p.getY(i) - .35) < .017 && Math.abs(p.getZ(i) + .34) < .018) p.setY(i, p.getY(i) + .09); }
  if (!standar) for (const q of [-1, 1]) batang(g, [q * .142, .345, -.335], [q * .152, .445, -.34], .0085, 0x24262b, 6);
  if (!standar) { nyala(bentuk(new T.SphereGeometry(.062, 12, 8).scale(1.25, .8, .45), 0xeaf3fa, 0, .985, .455, g, true), PUTIH, 2, 1.5); for (const q of [-1, 1]) nyala(bentuk(new T.SphereGeometry(.026, 8, 6), 0xf59a2a, q * .17, .945, .47, g, true), 0xff9020, .9, .25); nyala(bentuk(new T.SphereGeometry(.058, 10, 8).scale(1.1, .8, .5), 0xc81e1c, 0, .765, -.925, g, true), MERAH, 1.4, .7); }
  o.add(gabung(g)); if (!standar) { o.add(...roda); roda.forEach((m) => (m.castShadow = true)); o.userData.roda = roda; } o.scale.setScalar(METER * BESAR); return o;
}

// ---------- helm setengah wajah berkaca bening ----------
const bidang = (R, a0, a1, e0, e1, n, m, buang, tekuk = 1.07) => { // potongan bola: a = sudut dari depan, e = tinggi (sinus)
  const P = [], N = [], U = [], I = [], D = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, e = e0 + (e1 - e0) * j / m, c = Math.cos(e), d = [Math.sin(a) * c, Math.sin(e), Math.cos(a) * c]; D.push([a, e]); P.push(d[0] * R, d[1] * R, d[2] * R * tekuk); N.push(...d); U.push(i / n, j / m); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; if (buang && buang(a0 + (a1 - a0) * (i + .5) / n, e0 + (e1 - e0) * (j + .5) / m)) continue; I.push(a, a + 1, b, a + 1, b + 1, b); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
};
const BUKA = 1.08, ATAP = .36, DAGU = -.86, TENGKUK = -.62;   // bukaan wajah
const lukis = (W) => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.fillStyle = W.dasar; x.fillRect(0, 0, 1024, 512);
  const X = (a) => 512 + a / Math.PI * 512, Y = (e) => 512 - (e - DAGU) / (1.5708 - DAGU) * 512, bd = (P, w) => { x.fillStyle = w; for (const q of [-1, 1]) { x.beginPath(); P.forEach(([a, e], i) => x[i ? 'lineTo' : 'moveTo'](X(a * q), Y(e))); x.closePath(); x.fill(); } }, gr = (P, w, l) => { x.strokeStyle = w; x.lineWidth = l; x.lineJoin = 'miter'; for (const q of [-1, 1]) { x.beginPath(); P.forEach(([a, e], i) => x[i ? 'lineTo' : 'moveTo'](X(a * q), Y(e))); x.stroke(); } }, { a: A, b: M, a2: A2, putih: P } = W;
  bd([[.25, .42], [.42, .85], [.62, .62], [.7, .95], [1.05, .72], [1.5, .8], [1.25, .5], [.85, .38]], A); bd([[.5, .52], [.62, .75], [.8, .5]], A2); bd([[.16, .42], [.3, .8], [.27, .42]], P); bd([[.9, .36], [1.25, .52], [1.12, .3], [1.45, .22], [1.05, .2]], P);
  bd([[1.2, .62], [1.75, .72], [2.35, .42], [2.75, .5], [2.75, .36], [2.3, .24], [1.8, .52]], M); bd([[1.5, .42], [1.95, .5], [2.3, .18], [2.8, .3], [2.85, .16], [2.2, -.02], [1.7, .2]], A); bd([[1.75, .38], [2.0, .42], [2.15, .2]], A2);
  bd([[1.2, -.02], [1.55, .24], [1.68, .1], [1.35, -.42], [1.14, -.52]], A); bd([[1.42, -.06], [1.72, .12], [1.95, .06], [1.5, -.34]], M); bd([[1.1, -.6], [1.5, -.44], [2.0, -.5], [1.62, -.72], [1.2, -.8]], M); bd([[1.32, -.66], [1.66, -.54], [1.8, -.68]], A);
  bd([[1.95, -.34], [2.6, -.12], [3.14, -.2], [3.14, -.34], [2.7, -.3], [2.2, -.5]], A); bd([[2.45, -.36], [2.8, -.26], [3.14, -.3], [3.14, -.52], [2.65, -.56]], M); gr([[1.72, .02], [2.02, .14], [2.5, .02], [2.58, -.2], [2.1, -.36], [1.8, -.28], [1.72, .02]], P, 4); gr([[1.6, .56], [2.2, .32], [2.8, .42]], P, 3);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const WARNA = { toska: { dasar: '#121216', a: '#14b9d4', a2: '#0c7f98', b: '#f5189a', putih: '#ffffff' }, biru: { dasar: '#f4f6f8', a: '#1f6fd0', a2: '#144a92', b: '#101c33', putih: '#ffc93c' } }, KACA = new T.MeshPhongMaterial({ color: 0xcfe9f5, transparent: true, opacity: .2, shininess: 140, specular: 0xffffff, side: T.DoubleSide, depthWrite: false });
export function buatHelm(R, corak) {
  const o = new T.Group(), g = kel(), GL = 0x101014, buka = (a, e) => (Math.abs(a) < BUKA && e < ATAP) || (e < TENGKUK && Math.abs(a) > 1.95), D = (a, e, r) => [Math.sin(a) * Math.cos(e) * R * r, Math.sin(e) * R * r, Math.cos(a) * Math.cos(e) * R * r * 1.07];
  const kulit = new T.Mesh(bidang(R, -Math.PI, Math.PI, DAGU, 1.5708, 64, 28, buka), new T.MeshPhongMaterial({ map: lukis(WARNA[corak]), shininess: 90, specular: 0x777777 })); kulit.castShadow = true; o.add(kulit);
  { const d = bidang(R * .955, -Math.PI, Math.PI, DAGU, 1.5708, 32, 14, buka), i = d.index.array; for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; } const n = d.attributes.normal.array; for (let k = 0; k < n.length; k++) n[k] *= -1; bentuk(d, 0x1a1b20, 0, 0, 0, g, true); }
  const pipa = (P, r) => bentuk(new T.TubeGeometry(new T.CatmullRomCurve3(P.map((p) => new T.Vector3(...p)), false, 'catmullrom', .2), 44, r, 6), GL, 0, 0, 0, g, true); // karet tepi
  const tp = []; for (let i = 0; i <= 5; i++) tp.push(D(-BUKA, DAGU + (ATAP - DAGU) * i / 5, .985)); for (let i = 1; i < 10; i++) tp.push(D(-BUKA + 2 * BUKA * i / 10, ATAP, .985)); for (let i = 5; i >= 0; i--) tp.push(D(BUKA, DAGU + (ATAP - DAGU) * i / 5, .985)); pipa(tp, R * .05);
  for (const q of [-1, 1]) { const b = []; for (let i = 0; i <= 5; i++) b.push(D(q * (BUKA + (1.95 - BUKA) * i / 5), DAGU, .985)); pipa(b, R * .05); const s = bentuk(new T.CylinderGeometry(R * .17, R * .19, R * .07, 18), GL, 0, 0, 0, g, true), k = new T.Vector3(...D(q * 1.32, .1, 1.01)); s.position.copy(k); s.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), k.clone().normalize()); const t = bentuk(new T.CylinderGeometry(R * .07, R * .07, R * .03, 14), 0xc9ced4, 0, 0, 0, g, true); t.position.copy(k).multiplyScalar(1.045); t.quaternion.copy(s.quaternion); batang(g, D(q * 1.25, DAGU, .95), [q * R * .3, -R * 1.02, R * .42], R * .035, 0x17181c, 5); const l = kotak(g, R * .2, R * .07, R * .42, GL, q * R * .34, R * .93, R * .16); l.rotation.set(.12, 0, -q * .42); }
  { const e = []; for (let i = 0; i <= 10; i++) e.push(D(1.95 + (2 * Math.PI - 3.9) * i / 10, TENGKUK, .985)); pipa(e, R * .05); } batang(g, [-R * .3, -R * 1.02, R * .42], [R * .3, -R * 1.02, R * .42], R * .035, 0x17181c, 5); kotak(g, R * .13, R * .13, R * .07, 0xd8262c, R * .28, -R * 1.0, R * .43); { const s = kotak(g, R * .95, R * .09, R * .34, GL, 0, R * .62, -R * .92); s.rotation.x = -.55; const v = kotak(g, R * .4, R * .07, R * .34, GL, 0, R * .97, R * .3); v.rotation.x = .3; }
  o.add(gabung(g)); const kc = new T.Mesh(bidang(R * 1.07, -1.3, 1.3, -.62, .4, 24, 8, null, 1.12), KACA); kc.renderOrder = 3; o.add(kc); return o;
}
