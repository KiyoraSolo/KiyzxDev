# Kiyzx Web

SPA: **Home · Tools · Chat (lock) · Music · Profil (lock)**  
UI: Liquid Glass × Neo-brutalism, tema terang/gelap.

`index.html` hanya kerangka; logika di `js/`.

## Home
- Kartu **Penyimpanan dihapus**; statistik kini 2×2: Pengunjung total · online · Baterai · IP/Negara

## Music
- Fetch langsung ke `https://api.kiyzx.web.id/api/music`, fallback proxy Vercel `/api/music` (timeout 8 dtk)
- Urutan putar: stream API → (URL gambar/halaman YouTube diabaikan) → timeout 12 dtk → **YouTube player** otomatis
- Video YouTube cadangan tampil sebagai kotak kecil mengambang (bisa ditutup ✕), tetap jalan saat pindah tab
- Video YouTube cadangan: **bisa digeser, diubah ukuran (sampai sangat kecil), tombol – untuk kecilkan/besarkan**; posisi diingat
- Media Session (kontrol di notifikasi/layar kunci) + auto-lanjut kalau dijeda sistem saat di background
- Mini player tetap hidup saat pindah tab; lagu aktif ditandai di daftar

## Tools — Alight Motion Premium
- Terminal **dihapus**
- Flow: email → send-magiclink → **tempel link dari email** → verify-account → apply-premium
- API key **hanya di server** (`api/am/[action].js` + env `AM_API_KEY`)
- Limit default **5x / IP / 24 jam**

### Env Vercel (opsional)
```
AM_API_KEY=<isi key kamu>
AM_API_BASE=https://api.axzyedev.biz.id
AM_LIMIT_PER_IP=5
AM_LIMIT_HOURS=24
MUSIC_API_BASE=https://api.kiyzx.web.id/api/music
```

## Deploy
1. Upload ke GitHub → import Vercel (Framework: Other, tanpa build)
2. Set env di atas (AM key)
3. Assets: taruh `icons.png`, `poto.png`, `banner.mp4` di `assets/`

Lokal: `npx vercel dev`

## Firebase
RTDB rules harus izinkan `stats` + `presence` (visitor counter).
