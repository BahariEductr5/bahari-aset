// SIMPANAN DI PERANGKAT: berkas berat (model, tekstur, suara) disimpan di HP sesudah diunduh sekali, jadi main berikutnya hampir tidak memakai kuota.
// Tiap berkas dikenali dari sidiknya di daftar-berkas.js. Berkas yang berubah saja yang diunduh lagi. Bila simpanan tidak bisa dipakai, game tetap jalan dan mengunduh seperti biasa.
import { DAFTAR } from './daftar-berkas.js';

const AKAR = new URL('../', import.meta.url), isi = new Map(), antre = new Map(), kunci = (p) => p + '|' + DAFTAR[p][0];
export const hitungan = { unduh: 0, simpanan: 0 };   // byte yang diunduh dan byte yang diambil dari simpanan
let wadah;
const buka = () => (wadah ||= Promise.race([new Promise((y) => { try { const r = indexedDB.open('penjaga-angka', 1); r.onupgradeneeded = () => r.result.createObjectStore('berkas'); r.onsuccess = () => y(r.result); r.onerror = r.onblocked = () => y(null); } catch { y(null); } }), new Promise((y) => setTimeout(y, 1500, null))]));
const kerja = async (cara, f) => { const d = await buka(); if (!d) return null; return Promise.race([new Promise((y) => { try { const r = f(d.transaction('berkas', cara).objectStore('berkas')); r.onsuccess = () => y(r.result ?? null); r.onerror = () => y(null); } catch { y(null); } }), new Promise((y) => setTimeout(y, 4000, null))]); };

// isi satu berkas sebagai ArrayBuffer: dari simpanan, atau diunduh lalu disimpan. lapor(byte) dipanggil selama berjalan
export function ambil(p, lapor = () => {}) {
  if (isi.has(p)) return Promise.resolve(isi.get(p)); if (antre.has(p)) return antre.get(p);
  const kerjakan = (async () => {
    const besar = DAFTAR[p][1], lama = await kerja('readonly', (s) => s.get(kunci(p))); if (lama && lama.byteLength === besar) { hitungan.simpanan += besar; lapor(besar); return lama; }
    let b, dapat = 0; for (let coba = 0; ; coba++) try {
      const r = await fetch(new URL(p, AKAR), { cache: 'no-cache' }); if (!r.ok) throw Error(p + ' ' + r.status);
      if (r.body && r.body.getReader) { const g = r.body.getReader(), L = []; let n = 0; for (;;) { const { done, value } = await g.read(); if (done) break; L.push(value); n += value.length; if (n > dapat) { lapor(n - dapat); dapat = n; } } const u = new Uint8Array(n); let o = 0; for (const x of L) { u.set(x, o); o += x.length; } b = u.buffer; } else { b = await r.arrayBuffer(); lapor(b.byteLength); } break;
    } catch (e) { if (coba > 1) throw e; await new Promise((y) => setTimeout(y, 700 * (coba + 1))); }
    hitungan.unduh += b.byteLength; if (b.byteLength === besar) { const s = b.slice(0); kerja('readwrite', (w) => w.put(s, kunci(p))); } return b;
  })(); antre.set(p, kerjakan); kerjakan.finally(() => antre.delete(p)).catch(() => {}); return kerjakan;
}
// unduh beberapa berkas sekaligus dan pegang di memori, supaya modul lain bisa membacanya langsung
export async function siapkan(maju = () => {}, L = Object.keys(DAFTAR).filter((p) => !/^(suara|lagu)\//.test(p))) {
  const total = L.reduce((a, p) => a + DAFTAR[p][1], 0); let n = 0; // bila cara biasa gagal, model dimuat sebagai modul dan gambar dimuat langsung dari alamatnya
  await Promise.all(L.map(async (p) => { try { isi.set(p, await ambil(p, (k) => { n += k; maju(Math.min(1, n / total)); })); } catch (e) { console.warn(e); if (p.endsWith('.js')) isi.set(p, await import(new URL(p, AKAR).href)); } }));
}
// data model: berkas .js yang isinya hanya "export const nama = JSON;" dibaca sebagai teks, tanpa dijalankan
export function data(p) {
  const b = isi.get(p); if (!b) throw Error('belum disiapkan: ' + p); isi.delete(p); if (!(b instanceof ArrayBuffer)) return b; const o = {}, t = new TextDecoder().decode(b);
  for (const m of t.matchAll(/^export (?:const (\w+) =|(default)) (.*);$/gm)) o[m[1] || m[2]] = JSON.parse(m[3]); return o;
}
// alamat gambar dari simpanan, dipakai sekali oleh pemuat tekstur
export function gambar(p) { const b = isi.get(p); isi.delete(p); if (!b) return new URL(p, AKAR).href; const a = URL.createObjectURL(new Blob([b], { type: p.endsWith('.webp') ? 'image/webp' : 'image/jpeg' })); setTimeout(() => URL.revokeObjectURL(a), 60000); return a; }

// sesudah game berjalan: buang simpanan versi lama, lalu lengkapi suara dan lagu yang belum ada selama tidak memakai data seluler hemat
export async function lengkapi() {
  const ada = await kerja('readonly', (s) => s.getAllKeys()); if (!ada) return; const perlu = new Set(Object.keys(DAFTAR).map(kunci)); for (const k of ada) if (!perlu.has(k)) await kerja('readwrite', (s) => s.delete(k));
  const c = navigator.connection; if (c && (c.saveData || c.type === 'cellular')) return; const punya = new Set(ada);
  for (const p of Object.keys(DAFTAR).sort((a, b) => b.startsWith('suara/') - a.startsWith('suara/'))) if (!punya.has(kunci(p)) && /^(suara|lagu)\//.test(p)) { try { await ambil(p); } catch { return; } await new Promise((y) => setTimeout(y, 400)); }
}
