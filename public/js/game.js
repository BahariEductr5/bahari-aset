// CARA MAIN Penjaga Angka. Rupa 3D ada di dunia.js.
import * as T from 'three';
import { buatPejalan } from './ruko.js';
import { siapAir, siapAlam, waktu, SURYA_WFC, buatPulau, buatHumus, buatPeti, KEMAH, ARENA, AWAL, LANTAI, SKALA, TEMPAT, diLantai, tinggi, pandang, GEROBAK, buatOrang, siapWarga, buatJeruk } from './dunia.js';
import { buatRobot } from './robot.js';
import { siapNama, pemain as namaPemain, catat, buatKartu, ulangSkor, SKOR } from './skor.js';

import { buatAlun } from './alun.js';
import { buatBoat } from './boat.js';
import { buatJalan } from './jalan.js';
import { buatSekolah } from './sekolah.js';
import { muatKepala } from './guru.js';
import { nyalakan } from './nyala.js';
import { ringan } from './air.js';
import { pasangNada, aturCahaya, ikutSurya, pasangBayangan, gambarkan, mulus, warnaHari, SORE } from './cahaya.js';
import { buatDebu } from './debu.js';
import { fx, salahSatu, nada, kaki, tikSuara, aturBisu } from './suara.js';
import { pakaiSiswa, sudahLatihan, aturLatihan, ulangiLabel, catatanSoal, saatNaik } from './catatan.js';
import { label, tikLabel, kosongkanLabel, latih } from './petunjuk.js';
import { qJumlah, benar, salah, nilaiRobot, kartuSoal, potretHumus } from './garis.js';
import { GARIS, diGaris, jangkauanBaru, buatGarisRaja } from './raja.js';
import { foto, siapFoto, bukaFoto, gambarFoto } from './foto.js';
import { siapkanLagu, siapPemutar, tikLagu, keadaanLagu, lagunyaHidup, aturLagu } from './lagu.js';
import { kabar, sekilas, tenang, aturTenang } from './notifikasi.js';
import { mutu, pasangMutu, aturBayangan, pantau, hangatkan, kelancaran } from './mutu.js';

// ---------- angka yang gampang diubah ----------
const JURUS = [{ n: 1, jeda: .5 }, { n: 3, jeda: 1 }, { n: 5, jeda: 1.8 }, { n: -1, jeda: .5 }, { n: -3, jeda: 1 }, { n: -5, jeda: 1.8 }];
const LARI = 6.2, JANGKAUAN = 9, NILAI_BOS = -24, WAKTU_PELITA = 60;
const ANGIN = [[-14, 9], [7, -13], [-9, -6]];       // soal garis bilangan: posisi awal, dorongan angin
const PETI = [[-15, 8], [6, -14], [-4, 13], [12, -9]];   // petunjuk letak peti di garis bilangan

const UANG_AWAL = 10000, HABIS = 90;                  // uang jajan (rupiah), energi penuh habis dalam ... detik
const JAJAN = [{ id: 'gorengan', nama: 'Gorengan', harga: 1000, energi: 10 }, { id: 'sosis', nama: 'Sosis', harga: 2000, energi: 25 }, { id: 'nasi', nama: 'Nasi gemuk', harga: 5000, energi: 65 }, { id: 'es', nama: 'Es teh', harga: 2000, energi: 20 }];
const DAGANG = { nasi: { papan: 'Nasi gemuk', isi: ['nasi', 'gorengan'] }, gorengan: { papan: 'Gorengan', isi: ['gorengan', 'sosis'] }, kaca: { papan: 'Gorengan', isi: ['gorengan', 'sosis'] }, es: { papan: 'Es teh', isi: ['es', 'sosis'] } };
const BOOSTER = { kilat: { nama: 'Sepatu Kilat', guna: 'lari lebih cepat', t: 20 }, jaring: { nama: 'Gelembung Raksasa', guna: 'lingkaran gelembung lebih luas', t: 25 }, payung: { nama: 'Payung Pelindung', guna: 'kebal gigitan', t: 20 } };

const $ = (i) => document.getElementById(i);
const tulis = (n) => (n < 0 ? '\u2212' + -n : '' + n), kurung = (n) => (n < 0 ? '(\u2212' + -n + ')' : '' + n), tanda = (n) => (n > 0 ? '+' + n : tulis(n));
const jarak = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), sela = (a, b) => a + Math.random() * (b - a);

// ---------- panggung ----------
const adegan = new T.Scene(), kamera = new T.PerspectiveCamera(46, 1, .2, 420);
const R = new T.WebGLRenderer({ canvas: $('layar'), antialias: true, powerPreference: 'high-performance' });
let perluUkur = false; pasangMutu(R, () => { ringan.value = mutu.efek ? 0 : 1; perluUkur = true; }); R.shadowMap.enabled = true; pasangNada(R);
const langit = new T.HemisphereLight(0xffffff, 0xc9b890, 1.35), surya = new T.DirectionalLight(0xfff0cf, 2.3), pelita = new T.PointLight(0xffc878, 0, 15, 1.1);
pasangBayangan(surya); const debu = buatDebu(adegan);
adegan.add(langit, surya, surya.target, pelita); adegan.fog = new T.Fog(0xd3dfe2, 40, 95); adegan.background = new T.Color(0xd3dfe2);
await Promise.all([siapAir(), siapWarga()]); const pulau = buatPulau(adegan), humus = await buatHumus(); adegan.add(humus.akar); await muatKepala(); await siapAlam; const pejalan = buatPejalan(adegan);
const cincin = (r, c, o) => { const m = new T.Mesh(new T.RingGeometry(r - .1, r, 48), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .13; m.visible = false; adegan.add(m); return m; };
const lingkar = cincin(1, 0xffffff, .95), tujuan = cincin(.5, 0xffffff, .8);
const isiLingkar = new T.Mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .16, depthWrite: false })); isiLingkar.rotation.x = -Math.PI / 2; isiLingkar.position.y = .12; adegan.add(isiLingkar);
const bahaya = new T.Mesh(new T.CircleGeometry(2.6, 36), new T.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: .4, depthWrite: false })); bahaya.rotation.x = -Math.PI / 2; bahaya.position.y = .14; bahaya.visible = false; adegan.add(bahaya);
const peti = buatPeti(); peti.visible = false; adegan.add(peti); const garisRaja = buatGarisRaja(adegan);

const kubah = new T.Mesh(new T.SphereGeometry(1.75, 24, 16), new T.MeshBasicMaterial({ color: 0x8fe6ff, transparent: true, opacity: .22, depthWrite: false })); kubah.visible = false; adegan.add(kubah);

// papan bilangan di atas monster
const papan = {};
function papanAngka(v, jinak) {
  return papan[v + '|' + jinak] ||= (() => {
    const c = document.createElement('canvas'); c.width = 192; c.height = 112; const x = c.getContext('2d');
    x.fillStyle = '#012858'; x.beginPath(); x.roundRect(4, 4, 184, 104, 34); x.fill(); x.fillStyle = jinak ? '#8ff0bd' : v < 0 ? '#bfe3ff' : '#ffe08a'; x.beginPath(); x.roundRect(12, 12, 168, 88, 27); x.fill();
    x.fillStyle = '#012858'; x.font = "800 76px 'Baloo 2',system-ui"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(tulis(v), 96, 63);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.SpriteMaterial({ toneMapped: false, map: t, depthTest: false, transparent: true, fog: false });
  })();
}

// ---------- keadaan ----------
let babak = 'wfc', alun = null, boat = null, jalur = null, sekolah = null, kend = null;   // kend = babak berkendara yang sedang dimainkan
let S, monster = [], peluru = [], percik = [], malam = false, hari = 0, keHari = 0, padam = 0, beku = false, dekat = true, bisu = false, main = false;
const pilih = { m: null }, kolam = [[], []];   // robot yang sudah jadi dipakai lagi, tidak dibuat ulang
const muncul = (v, x, z, bos) => {
  const r = kolam[+!!bos].pop() || buatRobot(bos), s = new T.Sprite(papanAngka(v, false)), k = bos ? 1.9 : .94;
  r.rupa(v); r.mesh.scale.setScalar(k); s.scale.set(bos ? 2.9 : 1.55, bos ? 1.7 : .9, 1); s.renderOrder = 5; adegan.add(r.mesh, s);
  const m = { v, x, z, ax: x, az: z, k, bos, r, s, tx: x, tz: z, jeda: sela(0, 2), arah: 0, gigit: 0, goyang: 0, jinak: 0, fase: sela(0, 6), slam: 4, raung: 8 }; monster.push(m); return m;
};
function mulai() {
  keluarBoat();
  monster.forEach((m) => { adegan.remove(m.r.mesh, m.s); kolam[+!!m.bos].push(m.r); }); peluru.forEach((p) => adegan.remove(p.b)); monster = []; peluru = [];
  S = { x: AWAL.x, z: AWAL.z, arah: Math.PI, laju: 0, hp: 100, hpMax: 100, lv: 1, xp: 0, aman: 0, kebal: 0, tembakan: 0, jinak: 0, kombo: 0, komboT: 0, komboMax: 0, t: 0, tahap: 'kemah', zona: '', pelita: 0, skor: 0, jurus: JURUS.map(() => 0), ayun: 0, ke: null, antre: null, bos: null, kunci: null, terakhir: 1, angin: null, nAngin: 0, jk: null, uang: UANG_AWAL, energi: 100, booster: [], efek: {}, ditolong: 0, beres: KEMAH.map(() => false) };
  KEMAH.forEach((k, ik) => k.nilai.forEach((v, i) => { const a = i / k.nilai.length * 6.28; muncul(v, k.x + Math.cos(a) * 1.35, k.z + Math.sin(a) * 1.35).kemah = ik; }));
  aturWarga(); pilih.m = null; peti.visible = false; bahaya.visible = false; garisRaja.g.visible = false; $('bos').hidden = true; $('tamat').hidden = true; padam = 0; cahaya(); hud();
  bicara([['Kakek Nakhoda', 'Selamat datang di WFC, Humus. Seberangi titian ini, lalu naik speed boat dan motor ke sekolah.'], ['Kakek Nakhoda', 'Awas, Robot Salah menghadang! Banyak juga orang di titian yang butuh bantuanmu.']], () => label('layar', 'energi'));
}

// ---------- suara ----------
const bunyi = nada;

// ---------- tampilan ----------
const v3 = new T.Vector3();
const pop = sekilas((teks, x, y, z, kelas = '', cam) => { v3.set(x, y + (cam ? 0 : tinggi(x, z)), z).project(cam || kamera); if (v3.z > 1) return; const e = document.createElement('div'), i = document.createElement('i'); e.className = 'pop ' + kelas; i.textContent = teks; e.append(i); e.style.transform = `translate(${(v3.x + 1) / 2 * innerWidth}px,${(1 - v3.y) / 2 * innerHeight}px) translate(-50%,-50%)`; $('popup').append(e); setTimeout(() => e.remove(), 1550); });
// pengaturan ringkas saat bermain, lihat bukaRingkas di bawah
const tutupRingkas = () => { const a = $('aturL'); if (!a.classList.contains('ringkas')) return; a.hidden = true; a.classList.replace('ringkas', 'tirai'); };
let naskah = [], usai; function bicara(b, f) { naskah = [...b]; usai = f; lanjutBicara(); }
function lanjutBicara() { const n = naskah.shift(); $('dialog').hidden = !n; $('jurus').style.visibility = $('stik').style.visibility = n ? 'hidden' : ''; if (n) { $('dNama').textContent = n[0]; $('dTeks').textContent = n[1]; $('dLanjut').focus({ preventScroll: true }); } else { $('dLanjut').blur(); usai && usai(); usai = null; } }
$('dLanjut').onclick = lanjutBicara;
function hud() {
  hudEnergi();
  const hp = Math.max(0, Math.ceil(S.hp)); $('nyawa').style.transform = `scaleX(${hp / S.hpMax})`; $('nyawaT').textContent = hp + ' / ' + S.hpMax; $('xp').style.transform = `scaleX(${S.xp / butuh()})`; $('lv').textContent = 'Lv ' + S.lv;
  const total = KEMAH.reduce((a, k) => a + k.nilai.length, 0);
  $('misiJ').textContent = S.tahap === 'peti' ? 'Pelita ' + Math.ceil(S.pelita) + ' detik' : 'Misi';
  $('misiT').textContent = S.tahap === 'kemah' ? `Jinakkan robot: ${S.jinak} dari ${total}` : S.tahap === 'bos' ? (S.jk && S.x > 97 ? 'Berdiri di dalam jangkauan, lalu buat Raja Salah jadi 0' : 'Buat bilangan Raja Salah jadi 0 di Pelataran Titian') : S.tahap === 'peti' ? 'Cari Peti Purba di bilangan ' + S.petunjuk : 'Selesai';
  document.body.classList.toggle('raja', !!S.jk && S.x > 97); if (S.angin) { $('bos').hidden = false; $('bosN').textContent = `${tulis(S.angin.a)} + ${kurung(S.angin.b)} = ?`; } else if (S.bos) $('bosN').textContent = S.jk && S.x > 97 ? S.jk.judul.replace(', ', '\n') : 'Raja Salah';
  if (S.bos) { $('bosBar').style.transform = `scaleX(${Math.min(1, Math.abs(S.bos.v) / 30)})`; const n = S.jk ? diGaris(S) : null; $('bosT').textContent = 'Bilangannya ' + tulis(S.bos.v) + (n === null ? '' : ', kamu di ' + tulis(n)); }
}
const butuh = () => 40 + S.lv * 30, luas = () => (2.7 + (S.lv - 1) * .2) * (S.efek.jaring > 0 ? 1.6 : 1);

// ---------- babak speed boat ----------
// nyawa pulih sedikit setiap jawaban benar. tidak muncul kalau nyawa sudah penuh
function pulih(n) { const d = Math.round(Math.min(n, S.hpMax - S.hp)); if (d < 1) return; S.hp = Math.min(S.hpMax, S.hp + d); pop(`+${d} HP`, S.x, 4, S.z, 'hp'); label('hp'); hud(); }
const HUDWFC = ['jurus', 'aksi', 'kombo', 'popup'];
function keluarBoat() { babak = 'wfc'; alun && kend === alun && alun.selesai(); jalur && jalur.selesai(); sekolah && sekolah.selesai(); document.body.classList.remove('sungai', 'darat'); adegan.add(humus.akar); HUDWFC.forEach((i) => ($(i).style.display = '')); $('energi').parentElement.style.display = ''; lingkar.visible = false; }
const siapAlun = () => (alun ||= buatAlun({ R, $, bunyi, kabar, kartu, tutup, bicara, lencana, papan: papanAngka, pop, awan: pulau.awan, kam: KAM, JURUS })), siapBoat = () => (boat ||= buatBoat({ R, $, bunyi, kabar, pop, papan: (v) => papanAngka(v, false), awan: pulau.awan })), siapJalan = () => (jalur ||= buatJalan({ R, $, bunyi, kabar, pop, awan: pulau.awan })), siapSekolah = () => (sekolah ||= buatSekolah({ R, $, bunyi, kabar, kartu, tutup, bicara, lencana, awan: pulau.awan, kam: KAM }));
// babak berikutnya disiapkan selagi layar hasil terbuka, supaya tidak patah saat dibuka
const dulukan = (f, ada) => setTimeout(async () => { if (main || ada()) return; const k = f(); k.malam(hari); await hangatkan(k.adegan, k.kamera); }, 900);
function mulaiAlun() {
  jalur && jalur.selesai(); sekolah && sekolah.selesai(); kend = siapAlun(); babak = 'boat'; dekat = true; document.body.classList.add('sungai', 'darat'); S.booster = []; S.efek = {}; S.angin = S.bos = null; gambarBooster(); $('dialog').hidden = true; $('toko').hidden = true; HUDWFC.forEach((i) => ($(i).style.display = i === 'aksi' || i === 'popup' ? '' : 'none')); $('energi').parentElement.style.display = 'none'; $('tamat').hidden = true; $('awal').hidden = true; main = true; hudEnergi(); alun.malam(hari); kosongkanLabel(); alun.mulai(humus, !sudahLatihan());
  bicara([['Ibu', 'Hati-hati berangkat sekolah ya, Nak. Ini uang jajanmu, Rp10.000.'], ['Ibu', 'Pak Amat sudah menunggumu di tugu alun-alun. Ikuti saja jalur kuning itu.']], () => { if (alun.B.latih) return alun.mulaiLatih(); kabar('Ikuti jalur kuning', 'Ambil 5 koin sampai ke tugu'); label('layar'); });
}
function tibaAlun() {
  const B = alun.B, waktu = B.t - B.tLatih; S.uang += B.koin; hudEnergi(); let rek = 0; try { rek = +localStorage.getItem('penjaga-angka-alun') || 0; } catch { } const baru = !rek || waktu < rek; if (baru) { rek = waktu; try { localStorage.setItem('penjaga-angka-alun', rek); } catch { } }
  setTimeout(() => { if (kend !== alun || babak !== 'boat') return; main = false; layarTamat('Alun-alun beres!', 'Humus sudah paham garis bilangan. Bang Ojek mengantarnya ke titian WFC.', [['Waktu', jam(waktu) + (baru ? ', rekor baru!' : '')], ['Rekor waktumu', jam(rek)], ['Jawaban tepat', B.benar], ['Jawaban keliru', B.salah], ['Uang jajan', rp(S.uang)]], 'alun', SKOR.alun(B.salah, waktu)); $('kapal').textContent = 'Lanjut ke WFC'; lanjut = mulaiWfc; }, 900);
}
// masuk WFC dengan uang jajan yang sudah dikumpulkan
function mulaiWfc() { const u = S.uang; mulai(); S.uang = u; hudEnergi(); $('awal').hidden = true; main = true; bukaJalan(); }
// pembuka: Humus memandang jalan ruko, lalu kamera berputar ke titian sesudah Kakek Nakhoda selesai bicara
function bukaJalan() { pembuka = 1; dekat = true; yaw = 0; miring = 1; mundur = 1; humus.akar.rotation.y = 0; yDasar = 0; lihat.set(S.x, 1.1, S.z); kamera.position.set(S.x - 1.2, 3.6, S.z - 10); }
function mulaiBoat() {
  alun && kend === alun && alun.selesai(); jalur && jalur.selesai(); sekolah && sekolah.selesai(); document.body.classList.remove('darat'); kend = siapBoat(); babak = 'boat'; document.body.classList.add('sungai'); S.booster = []; S.efek = {}; S.angin = S.bos = null; $('dialog').hidden = true; $('toko').hidden = true; HUDWFC.forEach((i) => ($(i).style.display = i === 'popup' ? '' : 'none')); $('energi').parentElement.style.display = 'none'; $('tamat').hidden = true; $('awal').hidden = true; main = true; hudEnergi(); boat.malam(hari); kosongkanLabel(); boat.mulai(humus, S.uang); humus.ekspresi && humus.ekspresi(0, .1);
  bicara([['Bang Jali', 'Pegang yang kuat, Humus! Kita menyusuri Sungai Pengabuan ke dermaga Teluk Nilau.'], ['Bang Jali', 'Sungainya ramai hari ini, dan ada enam gerbang pelampung di depan.']], () => { kabar('Berangkat!', 'Geser joystick ke kiri dan kanan'); label('gerbang', 'rintangan'); });
}
function tibaBoat() {
  const B = boat.B, waktu = B.t; S.uang += B.koin; hudEnergi(); kabar('Sampai di Teluk Nilau!'); let rek = 0; try { rek = +localStorage.getItem('penjaga-angka-boat') || 0; } catch { } const baru = !rek || B.t < rek; if (baru) { rek = B.t; try { localStorage.setItem('penjaga-angka-boat', rek); } catch { } }
  setTimeout(() => { main = false; layarTamat('Sampai di Teluk Nilau!', 'Humus turun dari speed boat. Pak Guru sudah menunggu dengan motornya di ujung dermaga.', [['Waktu', jam(waktu) + (baru ? ', rekor baru!' : '')], ['Rekor waktumu', jam(rek)], ['Gerbang benar', B.benar], ['Gerbang salah', B.salah], ['Uang jajan', rp(S.uang)]], 'sungai', SKOR.pilihan(B.benar, B.salah, waktu)); $('kapal').textContent = 'Lanjut ke sekolah'; lanjut = mulaiJalan; siapkanLagu(); dulukan(siapJalan, () => jalur); }, 5200);
}
function mulaiJalan() {
  siapkanLagu(); sekolah && sekolah.selesai(); kend = siapJalan(); babak = 'boat'; document.body.classList.add('sungai', 'darat'); S.booster = []; S.efek = {}; S.angin = S.bos = null; $('dialog').hidden = true; $('toko').hidden = true; HUDWFC.forEach((i) => ($(i).style.display = i === 'popup' ? '' : 'none')); $('energi').parentElement.style.display = 'none'; $('tamat').hidden = true; $('awal').hidden = true; main = true; hudEnergi(); jalur.malam(hari); kosongkanLabel(); jalur.mulai(humus);
  bicara([['Pak Guru', 'Ayo naik, Humus! Bapak antar ke sekolah. Pakai helmnya dulu, ya.'], ['Pak Guru', 'Habis hujan, jalannya penuh genangan. Kita cari yang paling dangkal, ya!']], () => { kabar('Berangkat!', 'Geser joystick ke kiri dan kanan'); label('genangan', 'jalan'); });
}
function tibaJalan() {
  const B = jalur.B, waktu = B.t; S.uang += B.koin; hudEnergi(); kabar('Sampai di sekolah!'); let rek = 0; try { rek = +localStorage.getItem('penjaga-angka-jalan') || 0; } catch { } const baru = !rek || waktu < rek; if (baru) { rek = waktu; try { localStorage.setItem('penjaga-angka-jalan', rek); } catch { } }
  setTimeout(() => { if (kend !== jalur || babak !== 'boat') return; main = false; layarTamat('Sampai di sekolah!', 'Sepatu sedikit berlumpur, tapi Humus tiba dengan selamat. Terima kasih, Pak Guru!', [['Waktu', jam(waktu) + (baru ? ', rekor baru!' : '')], ['Rekor waktumu', jam(rek)], ['Pilihan tepat', B.benar], ['Terbenam lumpur', B.salah], ['Uang jajan', rp(S.uang)]], 'jalan', SKOR.pilihan(B.benar, B.salah, waktu)); $('kapal').textContent = 'Masuk ke sekolah'; lanjut = mulaiSekolah; dulukan(siapSekolah, () => sekolah); }, 5600);
}
function mulaiSekolah() {
  jalur && jalur.selesai(); kend = siapSekolah(); babak = 'boat'; dekat = true; document.body.classList.add('sungai', 'darat'); S.booster = []; S.efek = {}; S.angin = S.bos = null; gambarBooster(); $('dialog').hidden = true; $('toko').hidden = true; HUDWFC.forEach((i) => ($(i).style.display = i === 'aksi' || i === 'popup' ? '' : 'none')); $('energi').parentElement.style.display = 'none'; $('tamat').hidden = true; $('awal').hidden = true; main = true; hudEnergi(); sekolah.malam(hari); kosongkanLabel(); sekolah.mulai(humus);
  bicara([['Pak Guru', 'Kita sampai, Humus! Tiga temanmu butuh bantuan sebelum bel berbunyi.'], ['Pak Guru', 'Kelasmu 7, 8, atau 9? Nanti jawaban mereka yang menunjukkannya. Kalau bingung, tanya Bapak.']], () => { kabar('Cari 3 temanmu', 'Lihat tanda seru di peta'); label('seru', 'bel'); });
}
function tibaSekolah() {
  const B = sekolah.B, waktu = B.t, tepat = B.sisa > 0; S.uang += B.koin; hudEnergi(); let rek = 0; try { rek = +localStorage.getItem('penjaga-angka-sekolah') || 0; } catch { } const baru = !rek || waktu < rek; if (baru) { rek = waktu; try { localStorage.setItem('penjaga-angka-sekolah', rek); } catch { } }
  setTimeout(() => { if (kend !== sekolah || babak !== 'boat') return; main = false; layarTamat(tepat ? 'Humus tepat waktu!' : 'Humus sampai di kelas!', tepat ? 'Dari WFC, sungai, dan jalan berlumpur, Humus akhirnya duduk di kelas sebelum bel. Hebat!' : 'Bel sudah berbunyi, tapi Humus tetap sampai. Besok berangkat lebih pagi, ya!', [['Waktu', jam(waktu) + (baru ? ', rekor baru!' : '')], ['Rekor waktumu', jam(rek)], ['Kelas Humus', B.kelas], ['Jawaban keliru', B.salah], ['Uang jajan', rp(S.uang)]], 'sekolah', SKOR.sekolah(tepat, B.salah, waktu)); $('kapal').textContent = 'Ulang di sekolah'; lanjut = mulaiSekolah; }, 3000);
}
const KAM = { get yaw() { return yaw; }, set yaw(v) { yaw = v; }, get miring() { return miring; }, set miring(v) { miring = v; }, get diam() { return diam; }, set diam(v) { diam = v; } };
let lanjut = null;
const jam = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
function layarTamat(judul, teks, isi, k, n) { const p = catat(k, n); isi = [['Skor babak ini', p + ' poin'], ...isi]; $('tJudul').textContent = judul; $('tTeks').textContent = teks; $('laguC').hidden = k !== 'jalan' && k !== 'sekolah'; $('tIsi').replaceChildren(...isi.flatMap(([a, b]) => { const t = document.createElement('dt'), d = document.createElement('dd'); t.textContent = a; d.textContent = b; return [t, d]; })); $('tamat').hidden = false; }

// tombol jurus
JURUS.forEach((j, i) => { const b = document.createElement('button'); b.className = j.n > 0 ? 'p' : 'n'; b.textContent = tanda(j.n); b.setAttribute('aria-label', 'Tembak gelembung ' + (j.n > 0 ? 'positif ' : 'negatif ') + Math.abs(j.n)); const s = document.createElement('s'); b.append(s); j.s = s; b.addEventListener('pointerdown', (e) => { e.preventDefault(); jurus(i); }); b.addEventListener('click', (e) => { if (!e.detail) jurus(i); }); $('jurus').append(b); });

// ---------- jurus dan reaksi tanda ----------
const hidup = () => monster.filter((m) => !m.jinak);
const terdekat = (r = 1e9) => hidup().reduce((a, m) => { const d = jarak(m, S); return d < r && (!a || d < jarak(a, S)) ? m : a; }, null);
function jurus(i) {
  if (babak === 'boat') { if (jalan() && !naskah.length && kend.jurus) kend.jurus(i); return; }
  if (!jalan() || naskah.length || S.jurus[i] > 0) return;
  if (S.energi <= 0 && S.tahap !== 'peti') return kabar('Humus lapar!', pesanLapar());
  const t = S.jk ? S.bos : pilih.m && !pilih.m.jinak ? pilih.m : terdekat(JANGKAUAN + 3);
  if (!t) return kabar('Belum ada robot di dekatmu');
  pilih.m = t; if (t.bos) { if (!bolehSerang()) return; } else if (jarak(t, S) > JANGKAUAN) { S.antre = i; S.ke = null; return; }
  S.antre = null; S.jurus[i] = JURUS[i].jeda; S.terakhir = i; S.tembakan++; S.energi = Math.max(0, S.energi - .5); S.arah = Math.atan2(t.x - S.x, t.z - S.z); S.ayun = 1; S.hadap = .35;
  const n = JURUS[i].n, b = new T.Mesh(new T.SphereGeometry(.24 + Math.abs(n) * .05, 14, 10), new T.MeshBasicMaterial({ color: n > 0 ? 0xffc93c : 0x8fd0ff, transparent: true, opacity: .92 }));
  b.position.set(S.x + Math.sin(S.arah) * 1.1 - Math.cos(S.arah) * .3, 1.65 + tinggi(S.x, S.z), S.z + Math.cos(S.arah) * 1.1 + Math.sin(S.arah) * .3); adegan.add(b); peluru.push({ b, n, t, asal: b.position.clone(), p: 0 }); fx('gelembung', { v: .5, r: n > 0 ? 1.15 : .9 }); bunyi(n > 0 ? 420 : 300, .14, 'sine', n > 0 ? 780 : 170);
}
// ---------- jangkauan Raja Salah: hanya kena dari bilangan yang termasuk ----------
function gantiJangkauan(tingkat) { S.jk = jangkauanBaru(tingkat, S.jk); const { a, b } = S.jk; garisRaja.g.visible = true; garisRaja.tandai(Array.from({ length: b - a + 1 }, (_, i) => a + i)); hud(); }
function bolehSerang() {
  const g = S.jk, n = diGaris(S); if (S.x < 97) { kabar('Raja Salah masih jauh', 'Seberangi jembatan merah ke timur'); return false; } if (n === null) { kabar('Naik ke garis bilangan', 'Raja Salah hanya kena dari sana'); return false; }
  if (g.sah(n)) { if (!g.kena) { g.kena = true; if (!g.q.diajar) { benar(g.q); pulih(8); pop('Masuk jangkauan!', S.x, 4.6, S.z, 'nol'); } } return true; }
  bunyi(160, .25, 'sawtooth', 90, .06); if (g.lalu === n) { kabar(tulis(n) + ' belum tepat', g.q.bantu); return false; } g.lalu = n;   // bilangan yang sama tidak dihitung dua kali
  const k = salah(g.q, (t) => { if (S.jk !== g) return; g.lalu = null; if (t === 3) { garisRaja.tandai(g.L, true); kabar('Sudah dipelajari', 'Berdiri di petak hijau, lalu serang'); } }); if (k === 1) kabar(tulis(n) + ' belum tepat', g.q.bantu); return false;
}
// makin dekat ke nol, jangkauannya pindah dan syaratnya bertambah
function majuJangkauan() { if (!S.bos || !S.jk) return; const v = Math.abs(S.bos.v), t = v > 16 ? 0 : v > 8 ? 1 : 2; if (t > S.jk.tingkat) { gantiJangkauan(S.jk.tingkat + 1); kabar('Jangkauannya pindah!', S.jk.judul); } }
function letus(p) {
  const { x, z } = p.t, r = luas(), awalV = p.t.v, jinakV = p.t.jinak; let nol = 0; percikan(x, z, p.n > 0 ? 0xffc93c : 0x8fd0ff, 14); salahSatu('ciprat', 2, { v: .3, r: 1.25 }); bunyi(200, .16, 'triangle', 520);
  for (const m of hidup()) if (Math.hypot(m.x - x, m.z - z) <= r + (m.bos ? 1 : .35)) {
    const lama = m.v; m.v += p.n; m.goyang = 1; m.marah = 6; m.s.material = papanAngka(m.v, !m.v); m.r.rupa(m.v, !m.v);
    pop(`${tulis(lama)} + ${kurung(p.n)} = ${tulis(m.v)}`, m.x, m.k * 3.3, m.z, m.v ? '' : 'nol'); if (!m.v) { nol++; jinakkan(m); }
  }
  if (nol) { S.riang = 1.4; S.kombo += nol; S.komboT = 5; S.komboMax = Math.max(S.komboMax, S.kombo); if (S.kombo > 1) { const k = $('kombo'); k.textContent = S.kombo; const s = document.createElement('small'); s.textContent = 'KOMBO'; k.append(s); k.style.opacity = 1; } const lv = S.lv; tambahXp(nol * 12 + (nol > 1 ? nol * 8 : 0)); if (S.lv === lv) pulih(nol * 6); if (nol > 1) kabar(nol + ' robot jinak sekaligus!'); }
  hud(); if (!jinakV && (!nol || !p.t.v)) nilaiRobot(p.t, awalV, performance.now() / 1000, kabar); if (p.t.bos) majuJangkauan();
}
function jinakkan(m) {
  m.jinak = .001; percikan(m.x, m.z, 0x8ff0bd, 22); fx('robot1', { v: .4, r: 1.25, tunda: .3 }); [523, 659, 784].forEach((f, i) => setTimeout(() => bunyi(f, .2, 'triangle'), i * 80)); if (pilih.m === m) pilih.m = null;
  if (m.bos) return kalahBos(); S.jinak++; if (hidup().length && !S.beres[m.kemah] && !hidup().some((o) => o.kemah === m.kemah)) { S.beres[m.kemah] = true; if (S.nAngin < ANGIN.length) setTimeout(mulaiAngin, 1500); }
  if (S.tahap === 'kemah' && !hidup().length) { S.tahap = 'bos'; S.angin = null; $('bos').hidden = true; setTimeout(() => bicara([['Kakek Nakhoda', 'Hebat! Tapi lihat, Raja Salah bangun di ujung timur, di pelataran titian.']], () => { label('raja'); S.bos = muncul(NILAI_BOS, ARENA.x, ARENA.z, true); gantiJangkauan(0); $('bos').hidden = false; kabar('Raja Salah muncul!', 'Seberangi jembatan merah ke timur'); hud(); }), 1300); }
}
function mulaiAngin() {
  if (S.tahap !== 'kemah' || S.angin) return; const [a, b] = ANGIN[S.nAngin++]; S.angin = { a, b, t: 0, n: null, q: qJumlah(a, b) };
  bicara([['Kakek Nakhoda', `Angin sungai datang! Bayangkan kamu di ${tulis(a)}, lalu angin mendorongmu ${tanda(b)} langkah.`]], () => { label('angin', 'garis'); kabar('Angin kencang!', `${tulis(a)} + ${kurung(b)} = ?`); hud(); });
}
// dinilai hanya sesudah Humus bergerak, jadi tidak terhitung dua kali saat diam membaca petunjuk
function cekAngin(dt) {
  const g = S.angin, n = Math.round(S.x / SKALA); if (S.laju > .4) g.gerak = 1; const di = g.gerak && Math.abs(S.z) < 4.2 && Math.abs(n) <= 20 && S.laju < .15; if (!di || n !== g.n) { g.n = di ? n : null; g.t = 0; } else g.t += dt;
  $('bosBar').style.transform = `scaleX(${Math.min(1, g.t / 1.4)})`; $('bosT').textContent = di ? 'Kamu di ' + tulis(n) + ', diam sebentar' : 'Lari ke jawabannya, lalu diam';
  if (g.t < 1.4) return; g.t = 0;
  if (n === g.a + g.b) { benar(g.q); S.angin = null; $('bos').hidden = true; humus.ekspresi ? humus.ekspresi(5, 1.3) : (S.riang = 1.3); percikan(S.x, S.z, 0xffc93c, 26); pop(`${tulis(g.a)} + ${kurung(g.b)} = ${tulis(n)}`, S.x, 3.4, S.z, 'nol'); [523, 659, 784].forEach((f, i) => setTimeout(() => bunyi(f, .2, 'triangle'), i * 80)); const lv = S.lv; tambahXp(30); if (S.lv === lv) pulih(12); kabar('Tepat!', 'Angin reda, lanjutkan perjalanan'); hud(); }
  else { g.n = null; g.gerak = 0; bunyi(160, .25, 'sawtooth', 90, .06); const k = salah(g.q, (n) => { if (n < 3) return; S.angin = null; $('bos').hidden = true; kabar('Sudah dipelajari', 'Angin reda, lanjutkan perjalanan'); hud(); }); if (k === 1) kabar(tulis(n) + ' belum tepat', g.q.bantu); }
}
function kalahBos() {
  $('bos').hidden = true; bahaya.visible = false; garisRaja.g.visible = false; S.bos = S.jk = null; { const d = Math.round(S.hpMax - S.hp); S.hp = S.hpMax; if (d > 0) pop(`+${d} HP`, S.x, 4, S.z, 'hp'); } tambahXp(80); kabar('Raja Salah jinak!');
  setTimeout(() => bicara([['Raja Salah', 'Ah, akhirnya bilanganku nol. Tenang sekali rasanya. Ambillah Pelita ini.'], ['Kakek Nakhoda', 'Lampu titian padam! Peti Purba tersembunyi di titian ini. Cepat, sebelum pelita habis!']], () => {
    const [a, b] = PETI[Math.floor(Math.random() * PETI.length)]; S.petiS = [a, b]; S.petunjuk = `${tulis(a)} + ${kurung(b)}`; peti.position.set((a + b) * SKALA, 0, -1.4); peti.visible = true; S.tahap = 'peti'; S.pelita = WAKTU_PELITA; hud(); label('peti'); kabar('Cari Peti Purba!', 'Letaknya di ' + S.petunjuk);
  }), 1600);
}
function tamat(dapat) {
  S.tahap = 'tamat'; main = false; if (dapat) { fx('tepuk', { v: .45, tunda: .3 }); S.skor += 200; { const [a, b] = S.petiS; benar(qJumlah(a, b)); } percikan(peti.position.x, peti.position.z, 0xffc93c, 40); [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => bunyi(f, .3, 'triangle'), i * 110)); }
  let rek = 0; try { rek = +localStorage.getItem('penjaga-angka-rekor') || 0; } catch { } const baru = !rek || S.t < rek; if (baru) { rek = S.t; try { localStorage.setItem('penjaga-angka-rekor', rek); } catch { } }
  const isi = [['Waktu', jam(S.t) + (baru ? ', rekor baru!' : '')], ['Rekor waktumu', jam(rek)], ['Gelembung ditembakkan', S.tembakan], ['Kombo terbaik', S.komboMax], ['Uang tersisa', rp(S.uang)], ['Orang ditolong', S.ditolong], ['Tingkat', 'Lv ' + S.lv], ['Peti Purba', dapat ? 'Ditemukan' : 'Belum ketemu']];
  setTimeout(() => { layarTamat(dapat ? 'Peti Purba ketemu!' : 'Titian WFC aman!', 'Speed boat Bang Jali sudah menunggu untuk mengantarmu ke dermaga Teluk Nilau.', isi, 'wfc', SKOR.wfc(S.jinak, dapat, S.ditolong, S.komboMax, S.t)); $('kapal').textContent = 'Naik speed boat'; lanjut = mulaiBoat; dulukan(siapBoat, () => boat); }, 1300);
}
function tambahXp(n) { S.xp += n; if (S.xp >= butuh()) { S.xp -= butuh(); S.lv++; S.hpMax += 15; S.hp = S.hpMax; percikan(S.x, S.z, 0x29c2d3, 30); pop('Naik tingkat!', S.x, 1, S.z, 'besar'); bunyi(392, .4, 'triangle', 1175); } hud(); }
function luka(n) { if (S.kebal > 0 || S.efek.payung > 0 || S.tahap === 'peti') return; S.hp -= n; S.kebal = .8; S.aman = 0; debu.hembus(S.x, tinggi(S.x, S.z) + .5, S.z, 9, { warna: 0xd9cfba, sebar: 2.4, naik: 1.2, u: .3, a: .5 }); pop('\u2212' + n, S.x, 3, S.z, 'luka'); fx('tabrak', { v: .35, r: 1.2 }); bunyi(150, .18, 'sawtooth', 70, .07); if (S.hp <= 0) { S.x = AWAL.x; S.z = AWAL.z; S.hp = S.hpMax; S.kebal = 3; S.ke = S.antre = null; kabar('Humus pingsan', 'Bangun lagi di dermaga, ayo coba lagi!'); } hud(); }
const titik = new T.IcosahedronGeometry(.13, 0), bTitik = {};
function percikan(x, z, c, n) { for (let i = 0; i < n; i++) { const m = new T.Mesh(titik, bTitik[c] ||= new T.MeshBasicMaterial({ color: c })); m.position.set(x, 1.2 + tinggi(x, z), z); adegan.add(m); const a = sela(0, 6.28), v = sela(2, 6); percik.push({ m, vx: Math.cos(a) * v, vy: sela(2, 6), vz: Math.sin(a) * v, t: sela(.4, .8) }); } }

// ---------- siang, sore, malam, pelita ----------
const TUJU = [['Siang', 0], ['Sore', SORE], ['Malam', 1]], LAJU_HARI = 1 / 17;   // dari siang sampai malam sekitar 17 detik
function cahaya() {
  const h = hari, g = padam; aturCahaya(R, h, { adegan, langit, surya, awan: pulau.awan, padam: g }); adegan.fog.near = 55 - 46 * g; adegan.fog.far = 235 - 207 * g;
  pelita.intensity = 9 * mulus(.55, .85, h) * (1 - g) + 34 * g; const c = warnaHari(pulau.laut.material.color, h, 0x86704f, 0x544d49); if (g) c.lerp(AIR_PADAM, g); nyalakan(h * (1 - g));
}
const AIR_PADAM = new T.Color(0x15120f);
const terapkanHari = () => { malam = hari > .6; babak === 'boat' ? kend.malam(hari) : cahaya(); };
// dipanggil tiap gambar: jam hari bergeser pelan ke tujuannya, lampu titian padam pelan saat mencari Peti Purba
function tikHari(dt) {
  const t = S.tahap === 'peti' && babak !== 'boat' ? 1 : 0, h = beku ? hari : TUJU[keHari][1]; if (hari === h && padam === t) return;
  hari += Math.sign(h - hari) * Math.min(Math.abs(h - hari), dt * LAJU_HARI); padam += Math.sign(t - padam) * Math.min(Math.abs(t - padam), dt / 1.8); terapkanHari();
}
// mode foto: letak dan jarak kamera menurut babaknya
siapFoto(bunyi);
$('fotoB').onclick = () => {
  if (!jalan() || naskah.length) return; Object.keys(tekan).forEach((k) => delete tekan[k]); stik.x = stik.y = 0; stik.id = null; $('tuas').style.transform = ''; const p = new T.Vector3(); let arah, j = [5.2, 2.2, 14], dasar = 0;
  if (babak === 'boat' && !kend.jalanKaki) { const k = kend.kapal.position, b = kend === boat; p.set(k.x, k.y + (b ? 2 : 1.7), k.z); arah = kend.B.arah; j = b ? [15, 7, 30] : [6.5, 3, 16]; dasar = k.y; }
  else { const h = humus.akar.position; p.set(h.x, h.y + 1.35, h.z); arah = humus.akar.rotation.y; dasar = h.y; }
  bukaFoto(R, { pusat: p, arah, j, dasar }, () => { if (!dekat) return; diam = .6; });
};
const tulisMode = () => ($('mode').textContent = TUJU[(keHari + 1) % 3][0]);
$('mode').onclick = () => { keHari = (keHari + 1) % 3; tulisMode(); kabar(['Hari kembali siang', 'Hari mulai sore', 'Hari mulai gelap'][keHari]); $('mode').blur(); };
addEventListener('click', (e) => { if (e.target.closest && e.target.closest('button') && !e.target.closest('#jurus')) fx('klik', { v: .35 }); }, true);
const tulisBisu = () => { aturBisu(bisu); $('suara').textContent = bisu ? 'Suara' : 'Bisu'; $('opS').setAttribute('aria-checked', !bisu); }, gantiBisu = (v) => { bisu = v; tulisBisu(); try { localStorage.setItem('penjaga-angka-bisu', v ? '1' : '0'); } catch { } }; try { bisu = localStorage.getItem('penjaga-angka-bisu') === '1'; } catch { } tulisBisu(); siapPemutar();
$('suara').onclick = () => { gantiBisu(!bisu); $('suara').blur(); };
$('kam').onclick = () => { if (babak === 'boat') { kabar(kend.pandangan() ? 'Kamera atas' : 'Kamera belakang'); return $('kam').blur(); } dekat = !dekat; yaw = S.arah; miring = 1; yawAtas = Math.PI; kabar(dekat ? 'Kamera belakang' : 'Kamera atas'); $('kam').blur(); };

// ---------- kendali ----------
const tekan = {}, stik = { x: 0, y: 0, id: null };
const gerakStik = (e) => { const b = $('stik').getBoundingClientRect(), r = b.width / 2; let x = (e.clientX - b.left - r) / r, y = (e.clientY - b.top - r) / r; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stik.x = l < .14 ? 0 : x; stik.y = l < .14 ? 0 : y; $('tuas').style.transform = `translate(${x * r * .62}px,${y * r * .62}px)`; };
$('stik').addEventListener('pointerdown', (e) => { stik.id = e.pointerId; try { $('stik').setPointerCapture(e.pointerId); } catch { } gerakStik(e); });
$('stik').addEventListener('pointermove', (e) => e.pointerId === stik.id && gerakStik(e));
const lepas = (e) => { if (e.pointerId !== stik.id) return; stik.id = null; stik.x = stik.y = 0; $('tuas').style.transform = ''; }; ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => $('stik').addEventListener(n, lepas));
addEventListener('keydown', (e) => { if (!main) return; const k = e.key.toLowerCase(); if (!jalan()) return; if (babak === 'boat') { if (k === 'e' && !e.repeat) $('aksiB').click(); if (k >= '1' && k <= '6' && !e.repeat) jurus(+k - 1); if (/^(arrow|[wasd ]$)/.test(k)) e.preventDefault(); tekan[k] = 1; return; } if (k === 'e' && !e.repeat) $('aksiB').click(); if (/^(arrow|[wasd ]$)/.test(k)) e.preventDefault(); tekan[k] = 1; if (k >= '1' && k <= '6' && !e.repeat) jurus(+k - 1); if (k === ' ' && !e.repeat) jurus(S.terakhir); });
addEventListener('keyup', (e) => delete tekan[e.key.toLowerCase()]); addEventListener('blur', () => Object.keys(tekan).forEach((k) => delete tekan[k]));
const sinar = new T.Raycaster(), lantai = new T.Plane(new T.Vector3(0, 1, 0), 0);
function ketuk(e) {
  if (babak === 'boat') return;
  if (!jalan()) return; let m0 = null, d0 = 62;
  for (const m of hidup()) { v3.set(m.x, m.k * 1.5 + tinggi(m.x, m.z), m.z).project(kamera); const d = Math.hypot((v3.x + 1) / 2 * innerWidth - e.clientX, (1 - v3.y) / 2 * innerHeight - e.clientY); if (d < d0 * (m.bos ? 1.6 : 1)) { d0 = d; m0 = m; } }
  if (m0) { pilih.m = m0; bunyi(600, .06); return; }
  sinar.setFromCamera(new T.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), kamera); lantai.constant = -tinggi(S.x, S.z); const p = sinar.ray.intersectPlane(lantai, v3); if (p) { S.ke = { x: p.x, z: p.z, t: 0 }; S.antre = null; tujuan.position.set(p.x, .13 + tinggi(p.x, p.z), p.z); }
}
// geser layar = putar kamera, ketuk = pilih sasaran atau tujuan
const geser = { id: null };
$('layar').addEventListener('pointerdown', (e) => { if (geser.id !== null) return; Object.assign(geser, { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, putar: false }); try { $('layar').setPointerCapture(e.pointerId); } catch { } });
$('layar').addEventListener('pointermove', (e) => { if (e.pointerId !== geser.id) return; if (Math.hypot(e.clientX - geser.x0, e.clientY - geser.y0) > 12) geser.putar = true; if (geser.putar) { const d = (e.clientX - geser.x) * .0075; if (dekat) { yaw -= d; diam = 2.5; } else yawAtas -= d; miring = Math.min(1.9, Math.max(.45, miring + (e.clientY - geser.y) * .006)); } geser.x = e.clientX; geser.y = e.clientY; });
$('layar').addEventListener('pointerup', (e) => { if (e.pointerId !== geser.id) return; geser.id = null; if (!geser.putar) ketuk(e); }); $('layar').addEventListener('pointercancel', () => { geser.id = null; });
$('layar').addEventListener('contextmenu', (e) => e.preventDefault());
let zum = 1; $('layar').addEventListener('wheel', (e) => { zum = Math.min(1.5, Math.max(.65, zum + Math.sign(e.deltaY) * .08)); }, { passive: true });

// ---------- gerak ----------
function tabrak(o, r) { for (const h of pulau.halang) { const dx = o.x - h.x, dz = o.z - h.z, d = Math.hypot(dx, dz), m = h.r + r; if (d < m) { const q = d || .01; o.x = h.x + dx / q * m; o.z = h.z + dz / q * m; } } diLantai(o, r); }
const putar = (a, b, t) => a + (((b - a + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI) * t;
let pembuka = 0, yaw = Math.PI, yawAtas = Math.PI, diam = 0, miring = 1, langkah = 0;
function pemain(dt) {
  let x = stik.x + ((tekan.d || tekan.arrowright ? 1 : 0) - (tekan.a || tekan.arrowleft ? 1 : 0)), z = stik.y + ((tekan.s || tekan.arrowdown ? 1 : 0) - (tekan.w || tekan.arrowup ? 1 : 0)); const l = Math.hypot(x, z);
  if (l > .1) { S.ke = S.antre = null; if (l > 1) { x /= l; z /= l; } { const a = (dekat ? yaw : yawAtas) + Math.PI, c = Math.cos(a), s = Math.sin(a); [x, z] = [x * c + z * s, -x * s + z * c]; } }
  else { x = z = 0; let k = S.ke; if (S.antre !== null && pilih.m) { if (jarak(pilih.m, S) < JANGKAUAN - .5) { const i = S.antre; S.antre = null; jurus(i); } else k = pilih.m; } if (k) { const d = Math.hypot(k.x - S.x, k.z - S.z); if (k === S.ke && (k.t += dt) > 7 || d < .3) S.ke = null; else { x = (k.x - S.x) / d; z = (k.z - S.z) / d; } } }
  S.laju += (Math.hypot(x, z) - S.laju) * Math.min(1, dt * 12); const lari = LARI * (S.efek.kilat > 0 ? 1.5 : 1) * (S.energi <= 0 && S.tahap !== 'peti' ? .5 : 1); S.x += x * lari * dt; S.z += z * lari * dt; tabrak(S, .5); S.hadap = Math.max(0, (S.hadap || 0) - dt); if (Math.hypot(x, z) > .1 && !S.hadap) S.arah = Math.atan2(x, z);
  const h = humus.akar; langkah += dt * 11.5 * S.laju; S.ayun = Math.max(0, S.ayun - dt * 1.6); S.riang = Math.max(0, (S.riang || 0) - dt);
  kaki(langkah, S.laju); debu.lari(S.x, tinggi(S.x, S.z), S.z, S.arah || 0, langkah, S.laju, 0xc9c0ae); humus.gerak(dt, { laju: S.laju, langkah, bidik: Math.min(1, S.ayun * 2.2), t: S.t, luka: S.kebal > .25 && S.kebal <= .8, riang: S.riang > 0 });
  h.position.set(S.x, tinggi(S.x, S.z), S.z); h.rotation.y = putar(h.rotation.y, S.arah, Math.min(1, dt * 13)); h.visible = !(S.kebal > 0 && Math.floor(S.kebal * 14) % 2);
  S.kebal -= dt; S.aman += dt; if (S.aman > 4 && S.hp < S.hpMax * .6) { S.hp = Math.min(S.hpMax * .6, S.hp + dt * 7); hud(); }   // pulih sendiri hanya sampai 60 persen, sisanya dari jawaban benar
  S.jurus.forEach((c, i) => { S.jurus[i] = Math.max(0, c - dt); JURUS[i].s.style.transform = `scaleY(${S.jurus[i] / JURUS[i].jeda})`; });
}
function gerakMonster(m, dt) {
  const o = m.r.mesh; m.goyang = Math.max(0, m.goyang - dt * 3);
  if (m.jinak) { const d = jarak(m, S), riang = m.jinak < 1.9; m.jinak += dt; o.position.y = tinggi(m.x, m.z) + (riang ? Math.abs(Math.sin(m.jinak * 6.6)) * .7 : 0); if (riang) o.rotation.y += dt * 3.3; else if (d < 14) o.rotation.y = putar(o.rotation.y, Math.atan2(S.x - m.x, S.z - m.z), Math.min(1, dt * 5)); o.scale.setScalar(m.k); m.s.visible = riang; m.s.position.y = m.k * 2.8 + o.position.y; o.visible = d < 60; if (o.visible) m.r.gerak(dt, { laju: 0, marah: 0, jinak: m.jinak, sapa: d < 9, dekat: d < 11 }); return; }
  const d = jarak(m, S), rumah = Math.hypot(m.x - m.ax, m.z - m.az); m.marah = Math.max(0, (m.marah || 0) - dt); let v = 0;
  if (m.bos && S.x > 97) { m.tx = GARIS.x + 7.2; m.tz = Math.max(GARIS.z - 9, Math.min(GARIS.z + 9, S.z)); v = 2.2; }   // berjaga di seberang garis, mengikuti Humus
  else if (S.tahap !== 'peti' && !S.angin && (d < (m.bos ? 11 : 5.5) || m.marah) && rumah < 10) { m.tx = S.x; m.tz = S.z; v = m.bos ? 1.7 : 2.3; } else if (rumah > 9.5) { m.tx = m.ax; m.tz = m.az; v = 3; m.marah = 0; } else { m.jeda -= dt; if (m.jeda < 0) { m.jeda = sela(2, 5); const a = sela(0, 6.28), r = m.bos ? 3 : sela(.3, 1.1); m.tx = m.ax + Math.cos(a) * r; m.tz = m.az + Math.sin(a) * r; } v = 1; }
  const dx = m.tx - m.x, dz = m.tz - m.z, l = Math.hypot(dx, dz), dekatnya = m.bos ? 2.7 : 1.75; if (l > (m.tx === S.x ? dekatnya : .2)) { m.x += dx / l * v * dt; m.z += dz / l * v * dt; m.arah = Math.atan2(dx, dz); } if (m.bos && d < 24) m.arah = Math.atan2(S.x - m.x, S.z - m.z);
  for (const n of monster) if (n !== m && !n.jinak) { const a = m.x - n.x, b = m.z - n.z, q = Math.hypot(a, b) || .01, r = (m.k + n.k) * .95; if (q < r) { m.x += a / q * (r - q) * .5; m.z += b / q * (r - q) * .5; } }
  tabrak(m, m.k * .8); m.gigit -= dt; if (d < dekatnya + .35 && m.gigit < 0) { m.gigit = 1.3; luka(m.bos ? 14 : 7); }
  if (m.bos) { m.raung -= dt; if (m.raung < 0 && d < 13) { m.raung = 9; fx('robot0', { v: .7, r: .45 }); fx('robot1', { v: .6, r: .38, tunda: .25 }); const a = m.v; m.v -= 3; m.goyang = 1; if (!m.v) { m.v = -3; } m.s.material = papanAngka(m.v, false); m.r.rupa(m.v); pop(`Auman! ${tulis(a)} + (\u22123) = ${tulis(m.v)}`, m.x, 7, m.z, 'besar'); bunyi(120, .5, 'sawtooth', 50, .1); hud(); }
    m.slam -= dt; if (m.slam < 0 && d < 12 && !bahaya.visible) { bahaya.position.set(S.x, .14, S.z); bahaya.visible = true; label('merah'); m.slam = 4.5; m.jatuh = 1.25; } if (bahaya.visible) { m.jatuh -= dt; bahaya.material.opacity = .25 + .3 * (1 - m.jatuh / 1.25); if (m.jatuh <= 0) { bahaya.visible = false; percikan(bahaya.position.x, bahaya.position.z, 0xff6b5a, 22); bunyi(90, .3, 'square', 40, .08); if (Math.hypot(S.x - bahaya.position.x, S.z - bahaya.position.z) < 2.6) luka(22); } } }
  m.fase += dt * (v > 1 ? 9 : 4); const ty = tinggi(m.x, m.z); o.position.set(m.x, ty + Math.abs(Math.sin(m.fase)) * .05 * m.k, m.z); o.rotation.y = putar(o.rotation.y, m.arah, Math.min(1, dt * 6)); const g = Math.sin(m.goyang * 18) * .14 * m.goyang; o.scale.set(m.k * (1 + g), m.k * (1 - g), m.k * (1 + g)); m.s.position.set(m.x, ty + m.k * 2.75 + .45, m.z);
  o.visible = d < 70; if (o.visible) m.r.gerak(dt, { laju: l > (m.tx === S.x ? dekatnya : .2) ? Math.min(1, v / 2) : 0, marah: d < dekatnya + 1.2 && S.tahap !== 'peti' && !S.angin ? 1 : 0, pusing: m.goyang > 0, raung: m.bos && m.raung > 7.6, tunjuk: m.bos && bahaya.visible, dekat: d < (m.bos ? 26 : 13) });
}

// ---------- energi, jajan, dan menolong orang ----------
const rp = (n) => (n < 0 ? '\u2212' : '') + 'Rp' + Math.abs(n).toLocaleString('id-ID'), acakI = (a, b) => Math.floor(sela(a, b + 1)), kocok = (a) => a.map((v) => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const jalan = () => main && $('dialog').hidden && $('toko').hidden && $('bantuL').hidden && ($('aturL').hidden || $('aturL').classList.contains('ringkas')) && !foto.aktif;   // pengaturan ringkas tidak menjeda permainan
const pesanLapar = () => S.uang < JAJAN[0].harga ? 'Uangmu habis. Tolong orang bertanda seru dulu' : 'Jajan dulu di gerobak terdekat';
function hudEnergi() { const e = Math.ceil(S.energi); $('energi').style.transform = `scaleX(${S.energi / 100})`; $('energi').classList.toggle('tipis', e <= 30); $('energiT').textContent = 'Energi ' + e; $('uang').textContent = rp(S.uang); }
function lencana(t, latar, w = 112) { const c = document.createElement('canvas'); c.width = w; c.height = 112; const x = c.getContext('2d'); x.fillStyle = '#012858'; x.beginPath(); x.roundRect(4, 4, w - 8, 104, 50); x.fill(); x.fillStyle = latar; x.beginPath(); x.roundRect(13, 13, w - 26, 86, 42); x.fill(); x.fillStyle = '#012858'; x.font = "800 62px 'Baloo 2',system-ui"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, w / 2, 63); const p = new T.CanvasTexture(c); p.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ toneMapped: false, map: p, transparent: true, fog: false })); s.scale.set(.95 * w / 112, .95, 1); return s; }
const orang = (o, x, z, a) => { const m = buatOrang(o); m.position.set(x, tinggi(x, z), z); m.rotation.y = a; adegan.add(m); return m; };
let pedagang, warga, jeruk = [], kecil, rani;
function pasangWarga() {
  const rupa = [{ baju: 0xc2477f, rok: 1, bawah: 0x5b3a6e, kerudung: 0xe58fb4, celemek: 0xfff3d6 }, { celemek: 0x2f7f4f, klip: 'talk' }];
  pedagang = GEROBAK.map((g, i) => { const m = orang(rupa[i % 2], g.px, g.pz, g.a), s = lencana(DAGANG[g.jenis].papan, '#ffd257', g.jenis === 'es' ? 230 : g.jenis === 'nasi' ? 390 : 330); s.position.set(g.x, tinggi(g.x, g.z) + 4.1, g.z); adegan.add(s); pulau.halang.push({ x: g.px, z: g.pz, r: .45 }); return { ...g, m, s }; });
  const W = (nama, x, z, a, rupa, isi) => { const m = orang(rupa, x, z, a), s = lencana('!', '#8ff0bd'); s.position.set(x, tinggi(x, z) + 3.9, z); adegan.add(s); pulau.halang.push({ x, z, r: .45 }); return { nama, x, z, m, s, ...isi }; };
  warga = [
    W('Bu Minah', -44.9, 14, 1.57, { baju: 0x7a55b5, rok: 1, bawah: 0x3d2f66, kerudung: 0xc9b3ee }, { jenis: 'jeruk', upah: 3000, hadiah: 'kilat' }),
    W('Pak Nelayan', 6, 3.1, Math.PI, { baju: 0xd97b3a, topi: 0xe2c27c, bawah: 0x4a5a49 }, { jenis: 'soal', upah: 2000, hadiah: 'jaring', soal() { const a = -acakI(2, 9), b = acakI(1, 12); return { a, b, t: `Tadi pagi air sungai ada di ${tulis(a)} meter dari tanda nol dermaga. Sekarang air pasang dan naik ${b} meter. Di angka berapa airnya sekarang?` }; } }),
    W('Bu Rani', 101.8, -7, -1.57, { baju: 0x2f8f86, rok: 1, bawah: 0x24505a, kerudung: 0x8fd6cc }, { jenis: 'jemput' }),
    W('Bang Jali', 122.6, 14.5, Math.PI, { baju: 0x2f6fb8, topi: 0x24405f, bawah: 0x6b5a43 }, { jenis: 'soal', upah: 2000, hadiah: 'jaring', soal() { const a = -acakI(2, 9), b = acakI(1, 12); return { a, b, t: `Speed boat saya kemarin rugi ${-a} ribu, jadi catatannya ${tulis(a)}. Hari ini untung ${b} ribu. Jadi berapa catatannya sekarang?` }; } })];
  kecil = orang({ baju: 0xf2c53d, rok: 1, bawah: 0xd9483f, kulit: 0xd9a074, s: .72 }, 41.5, -2.9, 0); rani = { nama: 'Rani', x: 41.5, z: -2.9, m: kecil, s: lencana('!', '#8ff0bd'), jenis: 'antar', upah: 4000, hadiah: 'payung' }; adegan.add(rani.s); warga.push(rani);
  jeruk = Array.from({ length: 4 }, () => { const m = buatJeruk(); m.visible = false; adegan.add(m); return m; });
}
function aturWarga() { if (!warga) pasangWarga(); warga.forEach((w) => { w.aktif = false; w.jeda = 0; }); rani.kembali = 0; jeruk.forEach((j) => (j.visible = false)); rani.x = 41.5; rani.z = -2.9; $('toko').hidden = true; $('aksiB').hidden = true; dekatnya = null; gambarBooster(); }
let dekatnya = null, tEnergi = 0;
function hidupWarga(dt) {
  const gelap = S.tahap === 'peti';
  if (!gelap) { const e = S.energi; S.energi = Math.max(0, S.energi - dt * 100 / HABIS * (S.laju > .2 ? 1 : .5)); if (e > 30 && S.energi <= 30) { kabar('Energi menipis', pesanLapar()); bunyi(300, .25, 'triangle', 200); } if (e > 0 && S.energi <= 0) { kabar('Energi habis!', pesanLapar()); bunyi(240, .4, 'triangle', 110); } }
  if ((tEnergi += dt) > .25) { tEnergi = 0; hudEnergi(); gambarBooster(); }
  for (const k in S.efek) if (S.efek[k] > 0) S.efek[k] -= dt;
  kubah.visible = S.efek.payung > 0; kubah.position.set(S.x, tinggi(S.x, S.z) + 1.5, S.z); if (S.efek.kilat > 0 && S.laju > .5 && Math.random() < dt * 14) percikan(S.x, S.z, 0xffc93c, 1);
  pedagang.forEach((p) => { p.s.visible = !gelap; p.m.rotation.y = putar(p.m.rotation.y, jarak(p, S) < 6 ? Math.atan2(S.x - p.px, S.z - p.pz) : p.a, Math.min(1, dt * 5)); });
  warga.forEach((w) => { w.jeda = Math.max(0, w.jeda - dt); w.s.visible = !gelap && !w.jeda && (w.jenis === 'jemput' ? rani.aktif : w === rani ? !rani.aktif : true); if (jarak(w, S) < 6) w.m.rotation.y = putar(w.m.rotation.y, Math.atan2(S.x - w.x, S.z - w.z), Math.min(1, dt * 5)); if (w !== rani) w.m.position.y = tinggi(w.x, w.z) + Math.abs(Math.sin(S.t * 2.2 + w.x)) * .04; });
  if (rani.kembali && !rani.jeda && jarak(rani, S) > 25) { rani.kembali = 0; rani.x = 41.5; rani.z = -2.9; } if (rani.kembali) rani.s.visible = false;
  const d = jarak(rani, S), v = rani.aktif && d > 1.9 ? Math.min(8.5, (d - 1.7) * 4) : 0; if (v) { rani.x += (S.x - rani.x) / d * v * dt; rani.z += (S.z - rani.z) / d * v * dt; }
  rani.m.position.set(rani.x, tinggi(rani.x, rani.z) + (v ? Math.abs(Math.sin(S.t * 11)) * .16 : 0), rani.z); rani.s.position.set(rani.x, rani.m.position.y + 3, rani.z);
  if (warga[0].aktif) for (const j of jeruk) if (j.visible) { j.rotation.y += dt * 2; if (Math.hypot(j.position.x - S.x, j.position.z - S.z) < 1.3) { j.visible = false; percikan(j.position.x, j.position.z, 0xf58a1f, 10); bunyi(660, .12, 'triangle', 880); const sisa = jeruk.filter((q) => q.visible).length; kabar(sisa ? `${sisa} jeruk lagi` : 'Semua terkumpul!', sisa ? '' : 'Antarkan ke Bu Minah'); } }
  // tombol aksi muncul kalau dekat gerobak atau orang
  let n = null, t = ''; if (!gelap) { const p = pedagang.find((p) => Math.hypot(p.x - S.x, p.z - S.z) < 3.7); if (p) { n = p; t = 'Jajan'; } else { const w = warga.find((w) => w.s.visible && jarak(w, S) < 3.1); if (w) { n = w; t = (w.aktif || w.jenis === 'jemput' ? 'Temui ' : 'Tolong ') + w.nama; } } if (p) label('jajan'); else if (warga.some((w) => w.s.visible && jarak(w, S) < 9)) label('seru'); }
  if (n !== dekatnya || (n && $('aksiB').textContent !== t)) { dekatnya = n; $('aksiB').hidden = !n; $('aksiB').textContent = t; }
}
$('aksiB').addEventListener('pointerdown', (e) => e.preventDefault());
$('aksiB').onclick = () => { if (babak === 'boat') { if (jalan() && kend.aksi) kend.aksi(); return; } if (!jalan() || !dekatnya) return; S.ke = S.antre = null; bunyi(520, .08); dekatnya.px !== undefined ? bukaToko(DAGANG[dekatnya.jenis].isi.map((id) => JAJAN.find((j) => j.id === id))) : bantu(dekatnya); };
const el = (t, isi, kelas) => { const e = document.createElement(t); if (isi !== undefined) e.textContent = isi; if (kelas) e.className = kelas; return e; };
function kartu(judul, teks, tombol, isi = []) { $('kJudul').textContent = judul; $('kTeks').textContent = teks; $('kIsi').replaceChildren(...isi); $('kTombol').replaceChildren(...tombol.map(([t, f, k]) => { const b = el('button', t, k || 'cta'); b.onclick = () => f(b); return b; })); $('toko').hidden = false; }
const tutup = () => { $('toko').hidden = true; hudEnergi(); };
const GAMBAR = { gorengan: '<path d="M8 40c-4-12 6-26 20-27 16-1 28 9 27 21-1 13-14 18-26 17-10 0-18-3-21-11z" fill="#d98a2b" stroke="#012858" stroke-width="3"/><path d="M18 27l6 5M31 21l5 6M41 33l5-4M27 42l7-3" stroke="#8a4d12" stroke-width="3" stroke-linecap="round"/>', sosis: '<path d="M32 60V46" stroke="#c79a5b" stroke-width="5" stroke-linecap="round"/><rect x="21" y="5" width="22" height="46" rx="11" fill="#d2452f" stroke="#012858" stroke-width="3"/><path d="M27 15l10 5-10 5 10 5-10 5 10 5" fill="none" stroke="#ffd257" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>', nasi: '<path d="M3 46l12-9h34l12 9-9 11H12z" fill="#3f9a4a" stroke="#012858" stroke-width="3" stroke-linejoin="round"/><path d="M13 45c0-15 8-26 19-26s19 11 19 26z" fill="#fff7e2" stroke="#012858" stroke-width="3"/><ellipse cx="41" cy="40" rx="10" ry="8" fill="#fff" stroke="#012858" stroke-width="2.5"/><circle cx="41" cy="40" r="4.4" fill="#ffb52e"/><circle cx="24" cy="38" r="5" fill="#c9342a"/>', es: '<path d="M38 4l-5 16" stroke="#e5484d" stroke-width="4" stroke-linecap="round"/><path d="M16 18h32l-4 42H20z" fill="#c9742a" stroke="#012858" stroke-width="3" stroke-linejoin="round"/><rect x="13" y="14" width="38" height="8" rx="3" fill="#fff" stroke="#012858" stroke-width="3"/><path d="M24 30h9v9h-9zM32 42h8v8h-8z" fill="#ffe3b8"/>' };
function bukaToko(menu) {
  const n = menu.map(() => 0), total = () => menu.reduce((a, j, i) => a + j.harga * n[i], 0), kabarT = el('p', '', 'ringkas');
  const baris = menu.map((j, i) => { const r = el('div', undefined, 'jajan'), g = el('span', undefined, 'gbr'); g.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true">${GAMBAR[j.id]}</svg>`; const k = el('span', undefined, 'ket'); k.append(el('b', j.nama), el('small', `${rp(j.harga)} · energi +${j.energi}`)); const a = el('button', '\u2212', 'atur'), c = el('b', '0', 'jml'), b = el('button', '+', 'atur'); a.setAttribute('aria-label', 'Kurangi ' + j.nama); b.setAttribute('aria-label', 'Tambah ' + j.nama); const ubah = (d) => { n[i] = Math.max(0, Math.min(5, n[i] + d)); c.textContent = n[i]; segar(); }; a.onclick = () => ubah(-1); b.onclick = () => ubah(1); r.append(g, k, a, c, b); return r; });
  const segar = () => { const t = total(), e = menu.reduce((a, j, i) => a + j.energi * n[i], 0); kabarT.textContent = !t ? `Energimu sekarang ${Math.ceil(S.energi)}.` : t > S.uang ? `Uangmu tidak cukup: ${rp(S.uang)} \u2212 ${rp(t)} = ${rp(S.uang - t)}` : `Energimu akan jadi ${Math.min(100, Math.ceil(S.energi) + e)}.`; kabarT.classList.toggle('kurang', t > S.uang); $('kTombol').firstChild.disabled = !t || t > S.uang; };
  kartu('Mau jajan apa, Nak?', S.uang < Math.min(...menu.map((j) => j.harga)) ? 'Uangmu kurang. Tolong orang yang bertanda seru, nanti kamu dapat upah.' : `Uangmu ${rp(S.uang)}.`, [['Bayar', () => bayar(menu, n, total())], ['Tutup', tutup, 'cta pucat']], [...baris, kabarT]); segar();
}
function bayar(menu, n, t) {
  const sisa = S.uang - t, calon = [...new Set([t, sisa + 1000, sisa - 1000, sisa + 2000, sisa + 3000])].filter((v) => v !== sisa && v >= 0), rinci = menu.map((j, i) => (n[i] ? `${n[i]} ${j.nama.toLowerCase()}` : '')).filter(Boolean).join(' + ');
  const q = { jenis: 'kurang', judul: `${rp(S.uang)} \u2212 ${rp(t)} = ?`, a: S.uang / 1000, loncat: [{ n: t / 1000, s: -1 }], h: sisa, tulisA: (v) => rp(v * 1000), tulisH: rp, bantu: 'Hitung belanjanya dulu: ' + menu.map((j, i) => (n[i] ? `${n[i]} \u00d7 ${rp(j.harga)}` : '')).filter(Boolean).join(' + ') + ` = ${rp(t)}`, ikuti: `Satu langkah artinya Rp1.000. Mulai dari ${rp(S.uang)}, lalu mundur ${t / 1000} langkah.`, jelas: `${rp(S.uang)} dikurangi ${rp(t)}, sisanya ${rp(sisa)}.` };
  kartuSoal(kartu, { judul: 'Berapa sisa uangmu?', teks: `Kamu membeli ${rinci}. Uangmu ${rp(S.uang)}.`, pilihan: [sisa, ...calon.slice(0, 2)], q, tulisan: rp, keliru: () => bunyi(160, .25, 'sawtooth', 90, .06), usai() {
    fx('koin', { v: .5 }); S.uang = sisa; S.energi = Math.min(100, S.energi + menu.reduce((a, j, i) => a + j.energi * n[i], 0)); S.riang = 1.4; tutup(); percikan(S.x, S.z, 0xffc93c, 18); [523, 659, 784].forEach((f, i) => setTimeout(() => bunyi(f, .18, 'triangle'), i * 80)); kabar('Kenyang!', 'Sisa uang ' + rp(sisa)); tambahXp(5);
  } });
}
function bantu(w) {
  if (w.jenis === 'jeruk') {
    if (w.aktif) { const s = jeruk.filter((j) => j.visible).length; if (s) return bicara([[w.nama, `Masih kurang ${s} jeruk lagi, Nak.`]]); w.aktif = false; return upah(w, 'Terima kasih, jeruk Ibu lengkap lagi!'); }
    return bicara([[w.nama, 'Aduh, jeruk Ibu jatuh berserakan di titian! Tolong kumpulkan 4 tumpuk jeruk, Nak.']], () => { w.aktif = true; jeruk.forEach((j, i) => { j.position.set(sela(-44, -40), 0, 3 + i * 5.5 + sela(0, 3)); j.visible = true; }); kabar('Kumpulkan 4 jeruk', 'Lalu kembali ke Bu Minah'); });
  }
  if (w === rani) return bicara([['Rani', 'Kak, aku takut menyeberang jembatan sendirian. Ibuku menunggu di pelataran seberang. Temani aku, ya?']], () => { rani.aktif = true; kabar('Antar Rani', 'Seberangi jembatan merah ke ibunya'); });
  if (w.jenis === 'jemput') { if (jarak(rani, w) > 7) return bicara([[w.nama, 'Rani mana, Nak? Tolong tunggu dia menyusul.']]); rani.aktif = false; rani.x = w.x + .2; rani.z = w.z + 1.6; return upah(rani, 'Terima kasih sudah menemani Rani menyeberang!', w.nama); }
  const q = w.soal(), h = q.a + q.b, calon = [...new Set([-h, q.a - q.b, -q.a + q.b, h + 1, h - 1])].filter((v) => v !== h).slice(0, 2);
  kartuSoal(kartu, { judul: w.nama + ' minta tolong', teks: q.t, pilihan: [h, ...calon], q: qJumlah(q.a, q.b), keliru: () => bunyi(160, .25, 'sawtooth', 90, .06), usai: (belajar) => upah(w, `${belajar ? 'Jadi' : 'Benar,'} ${tulis(q.a)} + ${q.b} = ${tulis(h)}. Terima kasih!`, w.nama, belajar) });
}
function upah(w, teks, nama = w.nama, belajar = false) {
  const h = BOOSTER[w.hadiah], beres = (a, b) => { S.ditolong++; w.jeda = 20; if (w === rani) rani.kembali = 1; tutup(); S.riang = 1.4; percikan(S.x, S.z, 0x8ff0bd, 24); [523, 659, 784].forEach((f, i) => setTimeout(() => bunyi(f, .18, 'triangle'), i * 80)); const lv = S.lv; tambahXp(15); if (S.lv === lv && !belajar) pulih(12); kabar(a, b); gambarBooster(); };
  kartu(nama + ' berterima kasih', teks + ' Pilih hadiahmu:', [['Uang ' + rp(w.upah), () => { S.uang += w.upah; beres('+' + rp(w.upah), 'Uangmu sekarang ' + rp(S.uang)); }], [`${h.nama}: ${h.guna} ${h.t} detik`, () => { S.booster.push(w.hadiah); label('booster'); beres(h.nama, 'Ketuk tombolnya saat kamu butuh'); }, 'cta hijau']]);
}
let sidikB = '';
function gambarBooster() {
  const aktif = Object.keys(S.efek).filter((k) => S.efek[k] > 0), sidik = S.booster.join() + '|' + aktif.map((k) => k + Math.ceil(S.efek[k])).join(); if (sidik === sidikB) return; sidikB = sidik;
  $('booster').replaceChildren(...aktif.map((k) => el('span', `${BOOSTER[k].nama} ${Math.ceil(S.efek[k])}`)), ...Object.keys(BOOSTER).filter((k) => S.booster.includes(k)).map((k) => { const j = S.booster.filter((b) => b === k).length, b = el('button', 'Pakai ' + BOOSTER[k].nama + (j > 1 ? ' \u00d7' + j : '')); b.onclick = () => { if (!jalan()) return; S.booster.splice(S.booster.indexOf(k), 1); S.efek[k] = Math.max(0, S.efek[k] || 0) + BOOSTER[k].t; bunyi(500, .3, 'triangle', 1000); kabar(BOOSTER[k].nama + '!', BOOSTER[k].guna); gambarBooster(); }; return b; }));
}
function petaWarga(q) {
  if (S.tahap === 'peti') return; const cap = (o, t, c, jepit) => { let [x, y] = q(o.x, o.z); if (jepit) { x = Math.max(17, Math.min(199, x)); y = Math.max(17, Math.min(199, y)); } P.fillStyle = '#012858'; P.beginPath(); P.arc(x, y, 14, 0, 7); P.fill(); P.fillStyle = c; P.beginPath(); P.arc(x, y, 11, 0, 7); P.fill(); P.fillStyle = '#012858'; P.font = "800 19px 'Baloo 2',system-ui"; P.textAlign = 'center'; P.fillText(t, x, y + 7); };
  const urut = (a) => a.reduce((b, o) => (!b || jarak(o, S) < jarak(b, S) ? o : b), null), g = urut(pedagang), ada = warga.filter((w) => w.s.visible), w = urut(ada); pedagang.forEach((p) => cap(p, 'J', '#ffd257', p === g)); ada.forEach((o) => cap(o, '!', '#8ff0bd', o === w || o.jenis === 'jemput')); if (warga[0].aktif) jeruk.filter((j) => j.visible).forEach((j) => cap({ x: j.position.x, z: j.position.z }, '', '#f58a1f'));
}

// ---------- peta kecil ----------
const P = $('peta').getContext('2d');
function gambarPeta() { const k = 3.3, q = (x, z) => [108 + (x - S.x) * k, 108 + (z - S.z) * k], bulat = (x, z, r, c) => { P.fillStyle = c; P.beginPath(); P.arc(...q(x, z), r, 0, 7); P.fill(); };
  P.fillStyle = malam ? '#4a4036' : '#a98d6c'; P.fillRect(0, 0, 216, 216); P.fillStyle = '#7f8a66'; const [, zs] = q(0, 30); P.fillRect(0, zs, 216, 216); [[79, 25, 34, 14, '#35a3d8'], [105, 27, 20, 6, '#4d92c4'], [47, 25, 19, 6, '#b8463f']].forEach(([x, z, w, d, c]) => { const [a, b] = q(x - w / 2, z - d / 2); P.fillStyle = c; P.fillRect(a, b, w * k, d * k); });
  LANTAI.forEach(([a, b, c, d], i) => { const [x, y] = q(a, c); P.fillStyle = i === 2 ? '#f0746c' : i === 3 || i === 7 ? '#d8cdb9' : '#e9ecef'; P.fillRect(x, y, (b - a) * k, (d - c) * k); }); bulat(113, 3, 20, '#3f72bd');
  P.fillStyle = '#012858'; P.font = "800 22px 'Baloo 2',system-ui"; P.textAlign = 'center'; for (let n = -20; n <= 20; n += 5) { const [x, y] = q(n * SKALA, 0); P.fillRect(x - 1, y - 6, 2, 12); P.fillText(tulis(n), x, y - 18); }
  if (S.jk) { for (let n = -GARIS.n; n <= GARIS.n; n++) { const [x, y] = q(GARIS.x, GARIS.z + (n - .5) * GARIS.l); P.fillStyle = S.jk.q.diajar ? (S.jk.sah(n) ? '#35e07a' : '#efe6cf') : n >= S.jk.a && n <= S.jk.b ? '#12d6b4' : '#efe6cf'; P.fillRect(x - 4, y, 8, GARIS.l * k - 1); } }
  petaWarga(q);
  hidup().forEach((m) => bulat(m.x, m.z, m.bos ? 11 : 6, m.v < 0 ? '#2f6fe0' : '#d96a00')); if (S.ke) bulat(S.ke.x, S.ke.z, 4, '#e0393f'); P.save(); P.translate(108, 108); P.rotate(Math.PI - S.arah); P.fillStyle = '#ff5a3c'; P.strokeStyle = '#fff'; P.lineWidth = 3; P.beginPath(); P.moveTo(0, -12); P.lineTo(9, 9); P.lineTo(0, 4); P.lineTo(-9, 9); P.closePath(); P.stroke(); P.fill(); P.restore(); $('koor').textContent = Math.abs(S.z) < 6 && Math.abs(S.x) < 43 ? 'Bilangan ' + tulis(Math.round(S.x / SKALA)) : S.jk && diGaris(S) !== null ? 'Bilangan ' + tulis(diGaris(S)) : S.x > 97 ? 'Pelataran' : S.x > 43 ? 'Jembatan' : 'Gerbang'; }

// ---------- kamera dan putaran utama ----------
let yDasar = 0, mundur = 1;   // mundur = kamera menjauh di garis Raja Salah supaya bilangannya banyak terlihat
const lihat = new T.Vector3(AWAL.x, 1, AWAL.z);
function gerakKamera(dt) {
  const tegak = innerWidth < innerHeight, j = zum * (tegak ? 1.25 : innerHeight < 450 ? 1.14 : 1.05), a = Math.min(1, dt * 6); lihat.lerp(v3.set(S.x, 1.1, S.z), a);
  const ty = tinggi(S.x, S.z); yDasar += (ty - yDasar) * Math.min(1, dt * 8);
  if (pembuka && main && $('dialog').hidden) { pembuka -= dt / 1.3; const t = Math.max(0, pembuka); yaw = Math.PI * (1 - t * t * (3 - 2 * t)); if (S.laju < .2) humus.akar.rotation.y = yaw; if (pembuka <= 0) pembuka = 0; }
  if (dekat) { diam = Math.max(0, diam - dt); const diR = S.jk && Math.abs(S.x - GARIS.x) < 7 && !diam; mundur += ((S.jk && Math.abs(S.x - GARIS.x) < 7 ? (tegak ? 1.22 : 1.14) : 1) - mundur) * Math.min(1, dt * 2); if (diR) yaw = putar(yaw, Math.PI / 2, Math.min(1, dt * 2.2)); else if (S.laju > .2 && !diam && !S.hadap) { const q = ((S.arah - yaw + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; if (Math.abs(q) < 2.4) yaw += q * Math.min(1, dt * 1.5); } const r = 7.6 * j * mundur * (1 + pembuka * (innerHeight < 450 ? 0 : .22)); v3.set(S.x - Math.sin(yaw) * r, yDasar + 1.2 + 3 * j * miring * (1 + (mundur - 1) * 2.4) * (1 - pembuka * .55), S.z - Math.cos(yaw) * r); kamera.position.lerp(v3, Math.min(1, dt * 9)); kamera.lookAt(lihat.x + Math.sin(yaw) * 3, yDasar + 1.9 + pembuka * .95, lihat.z + Math.cos(yaw) * 3); }
  else { v3.set(S.x - Math.sin(yawAtas) * 11.2 * j, yDasar + 13.2 * j * Math.min(1.2, miring), S.z - Math.cos(yawAtas) * 11.2 * j); kamera.position.lerp(v3, a); kamera.lookAt(lihat.x, yDasar + 1, lihat.z); }
  ikutSurya(surya, S.x, yDasar, S.z, SURYA_WFC); pelita.position.set(S.x, 3.2 + yDasar, S.z); pulau.awan.position.set(kamera.position.x, -12, kamera.position.z);
}
function ukur() { R.setPixelRatio(mutu.rasio()); R.setSize(innerWidth, innerHeight, false); kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix(); } addEventListener('resize', ukur);
function langkahkan(dt) {
  S.t += dt; pemain(dt); hidupWarga(dt); monster.forEach((m) => gerakMonster(m, dt)); monster = monster.filter((m) => !m.buang);
  peluru = peluru.filter((p) => { p.p += dt * 3.4; const t = Math.min(1, p.p); p.b.position.set(p.asal.x + (p.t.x - p.asal.x) * t, p.asal.y + (tinggi(p.t.x, p.t.z) + 1.2 - p.asal.y) * t + Math.sin(t * Math.PI) * 1.1, p.asal.z + (p.t.z - p.asal.z) * t); if (t < 1) return true; adegan.remove(p.b); p.b.geometry.dispose(); letus(p); return false; });
  if (S.komboT > 0 && (S.komboT -= dt) <= 0) { S.kombo = 0; $('kombo').style.opacity = 0; }
  const z = [...KEMAH, ARENA, ...TEMPAT].find((k) => Math.hypot(k.x - S.x, k.z - S.z) < 7); if (z && z.nama !== S.zona && S.tahap !== 'peti') { S.zona = z.nama; kabar(z.nama); }
  if (S.angin) cekAngin(dt); if (S.jk) { const n = S.x > 97 ? diGaris(S) ?? 'x' : null; if (n !== S.nR) { S.nR = n; hud(); } if (S.x > 99) label('jangkauan'); garisRaja.denyut(S.t); }
  if (S.tahap === 'peti') { const a = Math.ceil(S.pelita); S.pelita -= dt; if (Math.ceil(S.pelita) !== a) hud(); if (Math.hypot(S.x - peti.position.x, S.z - peti.position.z) < 1.9) tamat(true); else if (S.pelita <= 0) tamat(false); }
}
function sasaran() { const m = pilih.m && !pilih.m.jinak ? pilih.m : S && terdekat(JANGKAUAN + 3), v = !!m && main && !foto.aktif; lingkar.visible = isiLingkar.visible = v; if (v) { if (jarak(m, S) < JANGKAUAN) label('robot', 'gelembung', 'lingkaran'); const r = luas(); const y = tinggi(m.x, m.z); lingkar.position.set(m.x, y + .13, m.z); isiLingkar.position.set(m.x, y + .12, m.z); lingkar.scale.setScalar(r); isiLingkar.scale.setScalar(r); } tujuan.visible = !!S.ke; }
let lalu = 0, hitung = 0;
function putaran(w) {
  const dt = Math.min(.05, (w - lalu) / 1000 || 0); lalu = w; requestAnimationFrame(putaran); if (perluUkur) { perluUkur = false; ukur(); } if (!S) return; waktu.value = performance.now() / 1000; atasiSuara(dt); tikLabel(jalan()); tikHari(dt); if (foto.aktif || !$('bantuL').hidden || !$('toko').hidden || !$('tamat').hidden) tutupRingkas();
  { const m = main && babak === 'boat' && kend === jalur && !!jalur.B && !jalur.B.tamat; laguJalan = m && (laguJalan || jalan()); tikLagu(laguJalan, !$('petunjuk').hidden, !$('bantuL').hidden, m && !!jalur.B.soal && jalur.B.zg - jalur.B.z < 20); }   // lagu hanya di babak motor, mulai sesudah percakapan ditutup
  if (babak === 'boat') {
    const x = Math.max(-1, Math.min(1, stik.x + (tekan.d || tekan.arrowright ? 1 : 0) - (tekan.a || tekan.arrowleft ? 1 : 0))), y = Math.max(-1, Math.min(1, -stik.y + (tekan.w || tekan.arrowup ? 1 : 0) - (tekan.s || tekan.arrowdown ? 1 : 0)));
    if ((jalan() || kend.B.tamat) && kend.langkah(dt, x, y, humus) === 'tiba') (kend === alun ? tibaAlun : kend === boat ? tibaBoat : kend === jalur ? tibaJalan : tibaSekolah)(); kend.gambar(dt || .016, innerWidth, innerHeight); kend.fokus ? pandang.value.copy(kend.fokus) : pandang.value.set(0, 9999, 0); aturBayangan(kend.adegan); foto.aktif ? gambarFoto(kend.adegan, kend.awan) : gambarkan(R, kend.adegan, kend.kamera); if (++hitung % 6 === 0) { kend.peta(P); $('koor').textContent = kend.nama || 'Sungai'; } pantau(w, main, kend === alun ? 'Alun-alun' : kend === boat ? 'Speed boat' : kend === jalur ? 'Jalan ke sekolah' : 'Sekolah'); return;
  }
  if (jalan()) langkahkan(dt);
  percik = percik.filter((p) => { p.t -= dt; p.vy -= 14 * dt; p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt; p.m.scale.setScalar(Math.max(.01, p.t * 1.6)); if (p.t > 0) return true; adegan.remove(p.m); return false; });
  pulau.tik(w / 1000); pejalan(dt, S.z, S.x); if (peti.visible) peti.rotation.y = w / 900; sasaran(); gerakKamera(dt || .016); pandang.value.set(S.x, yDasar + 1.5, S.z); aturBayangan(adegan); debu.maju(dt); foto.aktif ? gambarFoto(adegan, pulau.awan) : gambarkan(R, adegan, kamera); if (++hitung % 6 === 0) gambarPeta();
  pantau(w, main, 'WFC');
}
// keadaan yang menentukan suara, dikirim ke suara.js tiap gambar
let robotT = 4, laguJalan = false;
function atasiSuara(dt) {
  const aktif = jalan() && main !== false, boatkah = babak === 'boat', T_ = !boatkah ? 'wfc' : kend === alun ? 'alun' : kend === boat ? 'sungai' : kend === jalur ? 'jalan' : 'sekolah', b = boatkah ? kend.B : null, k = { tempat: T_, malam, main: boatkah ? jalan() : aktif, gelap: !boatkah && S.tahap === 'peti', senyap: !$('awal').hidden };
  if (T_ === 'wfc') { let d = 99; for (const g of GEROBAK) if (g.jenis === 'gorengan' || g.jenis === 'nasi') d = Math.min(d, Math.hypot(g.x - S.x, g.z - S.z)); k.goreng = Math.max(0, 1 - d / 13) ** 1.5; if (aktif && (robotT -= dt) < 0) { robotT = 2.5 + Math.random() * 4; let m = null, dm = 16; for (const q of monster) { const e = Math.hypot(q.x - S.x, q.z - S.z); if (!q.jinak && e < dm) { dm = e; m = q; } } if (m) fx(Math.random() < .5 ? 'robot0' : 'robot1', { v: .32 * (1 - dm / 18), r: (m.bos ? .5 : .85) + Math.random() * .3, pan: Math.max(-.8, Math.min(.8, ((m.x - S.x) * -Math.cos(yaw) + (m.z - S.z) * Math.sin(yaw)) / 9)) }); } }
  else if (T_ === 'alun') k.goreng = kend.goreng; else if (T_ === 'sungai') { k.kapal = true; k.laju = b.laju; } else if (T_ === 'jalan') Object.assign(k, { motor: true, laju: b.laju, z: b.z }, kend.bunyian());
  tikSuara(dt, k);
}
ukur(); Promise.race([document.fonts ? document.fonts.load("800 76px 'Baloo 2'") : 0, new Promise((r) => setTimeout(r, 2500))]).catch(() => { }).then(async () => {
  mulai(); humus.gerak(1, { laju: 0, langkah: 0, bidik: 0, t: 0 }); humus.akar.position.set(AWAL.x, 0, AWAL.z); kamera.position.set(AWAL.x, 13, AWAL.z + 11); main = false; $('dialog').hidden = true;
  // WFC dan alun-alun disiapkan lengkap di balik layar pemuat: bahan, tekstur, model, bayangan
  const napas = () => new Promise((y) => requestAnimationFrame(() => setTimeout(y, 0))); pulau.siapAir(R); await hangatkan(adegan, kamera);
  $('mulai').textContent = 'Menyiapkan alun-alun…'; await napas(); siapAlun().malam(hari); await napas(); alun.adegan.add(humus.akar); await hangatkan(alun.adegan, alun.kamera); try { potretHumus(R, humus, pandang); } catch (e) { console.warn(e); } adegan.add(humus.akar); cahaya();
  $('mulai').disabled = false; $('mulai').textContent = 'Mulai berpetualang'; $('langsung0').disabled = false;
  siapNama($);
  $('pamer').onclick = () => { bunyi(520, .12); R.shadowMap.autoUpdate = true; buatKartu({ $, R, humus, pandang, buatRobot }); };
  $('dev').onclick = () => { $('devL').hidden = false; const L = Object.entries(kelancaran()); $('devK').replaceChildren(...(L.length ? L : [['Belum ada catatan', null]]).flatMap(([a, v]) => [el('dt', a), el('dd', v ? `${v[0]} bingkai per detik, jeda terpanjang ${(v[1] / 1000).toFixed(2).replace('.', ',')} detik, mutu ${['penuh', 'tinggi', 'sedang', 'hemat', 'paling hemat'][v[2]]}` : 'Mainkan dulu satu babak')])); $('devT').focus(); }; $('devT').onclick = () => { $('devL').hidden = true; $('dev').focus(); }; addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('devL').hidden) $('devT').click(); });
  saatNaik((jenis, t) => setTimeout(() => kabar('Hebat, soalmu naik tingkat!', `${jenis} sekarang tingkat ${t}`), 2400));   // menunggu kabar jawaban tepat selesai tampil
  const siswa = () => { const n = namaPemain(); if (n) pakaiSiswa(n); return n; };
  // sakelar di pengaturan. berlaku langsung, permainan tidak dijeda
  const OPSI = [['opT', tenang, aturTenang], ['opS', () => !bisu, (v) => gantiBisu(!v)], ['opL', lagunyaHidup, aturLagu]], segarOpsi = () => OPSI.forEach(([i, baca]) => $(i).setAttribute('aria-checked', baca()));
  OPSI.forEach(([i, baca, atur]) => ($(i).onclick = (e) => { atur(!baca()); segarOpsi(); if (e.detail) $(i).blur(); }));
  // saat bermain, kartu nama membuka pengaturan ringkas. permainan tetap berjalan, ketuk di luar untuk menutup
  const ringkas = () => $('aturL').classList.contains('ringkas'), bentuk = (v) => { $('aturL').classList.toggle('ringkas', v); $('aturL').classList.toggle('tirai', !v); $('aturL').firstElementChild.setAttribute('aria-modal', !v); };
  const bukaRingkas = (e) => { if (!$('aturL').hidden) return tutupRingkas(); bentuk(true); segarOpsi(); $('aturL').hidden = false; $('atT').onclick = tutupRingkas; e.detail ? $('kartu').blur() : $('opT').focus({ preventScroll: true }); };
  $('kartu').onclick = bukaRingkas; $('kartu').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); bukaRingkas({ detail: 0 }); } };
  addEventListener('pointerdown', (e) => { if (ringkas() && !e.target.closest('#aturL,#stik,#kartu')) tutupRingkas(); }, { passive: true });
  // pengaturan lengkap: sakelar, ulangi petunjuk, ulangi latihan, dan catatan belajar
  const bukaAtur = (asal) => { bentuk(false); segarOpsi(); const n = $('nama').value.replace(/\s+/g, ' ').trim(); if (n) pakaiSiswa(n); $('atN').textContent = n; $('atK').textContent = 'Catatan ini hanya tersimpan di perangkat ini.'; const t = el('table'), r = el('tr'); ['Jenis soal', 'Benar', 'Salah', 'Dipelajari', 'Tingkat'].forEach((v) => r.append(el('th', v))); t.append(r); for (const [a, c, tk] of catatanSoal()) { const b = el('tr'); [a, c.benar, c.salah, c.dipelajari, tk ? tk : '\u2013'].forEach((v) => b.append(el('td', v))); t.append(b); } $('atC').replaceChildren(t); $('aturL').hidden = false; $('atT').onclick = () => { $('aturL').hidden = true; asal.focus(); }; $('atT').focus(); };
  $('atur').onclick = () => bukaAtur($('atur')); $('atur2').onclick = () => bukaAtur($('atur2')); $('atP').onclick = () => { ulangiLabel(); $('atK').textContent = 'Petunjuk kuning akan muncul lagi dari awal.'; }; $('atL').onclick = () => { aturLatihan(0); $('atK').textContent = 'Latihan awal akan muncul lagi di alun-alun.'; }; addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('aturL').hidden) $('atT').click(); });
  $('mulai').onclick = () => { if (!siswa()) return; bunyi(440, .1); mulaiAlun(); }; $('langsung0').onclick = () => { if (!siswa()) return; bunyi(440, .1); mulaiWfc(); }; $('lagi').onclick = () => { ulangSkor(); mulai(); mulaiAlun(); }; $('kapal').onclick = () => { bunyi(440, .1); (lanjut || mulaiBoat)(); }; $('langsung').onclick = () => { if (!siswa()) return; bunyi(440, .1); mulaiBoat(); }; $('langsung2').onclick = () => { if (!siswa()) return; bunyi(440, .1); mulaiJalan(); }; $('langsung3').onclick = () => { if (!siswa()) return; bunyi(440, .1); mulaiSekolah(); }; $('langsung').disabled = $('langsung2').disabled = $('langsung3').disabled = false; requestAnimationFrame(putaran);
});
window.penjaga = { lagu: keadaanLagu, setelHari(h) { hari = h; const k = TUJU.findIndex((t) => t[1] === h); TUJU[keHari = k < 0 ? 0 : k]; beku = k < 0; terapkanHari(); }, get hari() { return hari; }, mulaiAlun, get alun() { return alun; }, get boat() { return boat; }, mulaiBoat, mulaiJalan, get jalur() { return jalur; }, mulaiSekolah, yaw: () => yaw, get sekolah() { return sekolah; }, humus: () => humus, putar(y, m = 1) { yaw = yawAtas = y; miring = m; diam = 99; }, info: R.info, mutu, kamera, get S() { return S; }, get monster() { return monster; }, pilih, jurus, langkahkan, peti, get warga() { return warga; }, get jeruk() { return jeruk; }, get pedagang() { return pedagang; } };
