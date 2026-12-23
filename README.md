# THE FACE YOU TRUST — Interactive Web Film

> *"You know the face. But can you trust it?"*  
> Film pendek interaktif bergenre **Psychological Thriller** tentang penipuan digital berbasis **Deepfake AI**.  
> Dikembangkan oleh **Insomniac Society** (*Tiar Sawla Fitriansyah, Rifqi Firmansyah, Aa Faris Ahmad Shidiq, Nik Intan Elyana*) — Tugas Besar Teknik Multimedia.

---

## Fitur Utama
- **YouTube IFrame Player API Engine (`src/hooks/useYouTubePlayer.js`)**:
  - Memuat YouTube IFrame API secara aman tanpa *race condition*.
  - Kunci sinematik (`controls: 0`, `rel: 0`, `modestbranding: 1`, `disablekb: 1`, `iv_load_policy: 3`, `playsinline: 1`) + *transparent shield overlay* untuk mencegah pause/scrub langsung di iframe YouTube.
  - Polling `getCurrentTime()` & `getDuration()` setiap `250ms` untuk memicu pilihan tepat pada `choiceTriggerBeforeEnd` detik sebelum video berakhir.
  - Perpindahan klip instan menggunakan `loadVideoById()` tanpa reload halaman disertai transisi *glitch* singkat saat `BUFFERING`.
- **Decision HUD bergaya *Black Mirror: Bandersnatch***:
  - Progress bar countdown yang menyusut simetris dari kiri dan kanan ke tengah.
  - Efek suara detak jam (*ticking*) halus menggunakan **Web Audio API** (tanpa file audio eksternal).
  - Fallback otomatis ke `defaultChoiceId` jika waktu habis.
- **Demo Mode (Presentation Tools)**:
  - Toggle **Demo Mode** di pojok kanan atas pemutar untuk menampilkan tombol **Skip to Choice**, **Skip Scene**, dan pemilih lompat node saat presentasi.
- **Persistent Ending Tracker (`localStorage`)**:
  - Melacak koleksi 3 akhir cerita (`Ending Terbuka: X / 3`): *Bad Ending*, *Neutral Ending*, dan *True Ending*.

---

## Cara Menjalankan Proyek

Pastikan **Node.js (v18+)** sudah terpasang, lalu jalankan perintah berikut di direktori proyek:

```bash
# 1. Install dependensi
npm install

# 2. Jalankan server pengembangan (Development)
npm run dev

# 3. Build untuk produksi (Production)
npm run build
npm run preview
```

Buka URL lokal yang ditampilkan Vite (umumnya `http://localhost:5173`) di browser.

---

## Cara Mengganti `youtubeId` di `src/data/storyData.js`

Seluruh alur cerita dan ID video YouTube terpusat di **`src/data/storyData.js`**.

### 1. Syarat Upload Video YouTube
- Atur visibilitas video ke **Unlisted (Tidak Publik)**.
- Pastikan opsi **Allow Embedding (Izinkan Penyematan)** dalam keadaan **aktif**.
- Untuk klip yang memiliki pilihan (`stage_2` dan `stage_3`), sisakan *buffer* visual sekitar **11–13 detik** di akhir klip sebagai ruang munculnya *timer* keputusan.

### 2. Ambil 11 Karakter YouTube Video ID
Dari URL video YouTube Anda:
- `https://www.youtube.com/watch?v=ABC123xyz00` → ID-nya adalah **`ABC123xyz00`**
- `https://youtu.be/ABC123xyz00` → ID-nya adalah **`ABC123xyz00`**

### 3. Perbarui `STORY_NODES` di `src/data/storyData.js`
Ganti properti `youtubeId` pada setiap node:

| Node ID | Adegan | Pengaturan Tambahan |
| :--- | :--- | :--- |
| `stage_1` | Stage 1: The Call | `autoNextNodeId: 'stage_2'` |
| `stage_2` | Stage 2: A Voice He Trusts | `choiceTriggerBeforeEnd: 11`, `decisionTimerSeconds: 10`, `defaultChoiceId: 'stage_2a'` |
| `stage_2a` | Cabang 2A (Buka M-Banking) | `autoNextNodeId: 'stage_3'` |
| `stage_2b` | Cabang 2B (Selidiki Glitch) | `autoNextNodeId: 'stage_3'` |
| `stage_3` | Stage 3: Something Doesn't Add Up | `choiceTriggerBeforeEnd: 13`, `decisionTimerSeconds: 12`, `defaultChoiceId: 'ending_bad'` |
| `ending_bad` | Bad Ending: Manipulated | `isEnding: true` |
| `ending_neutral` | Neutral Ending: Paralyzed by Doubt | `isEnding: true` |
| `ending_true` | True Ending: Verify Before You Trust | `isEnding: true` |

Contoh pengeditan di `src/data/storyData.js`:

```js
stage_1: {
  id: 'stage_1',
  stageLabel: 'STAGE 01',
  title: 'The Call',
  // Ganti dengan 11 karakter YouTube Video ID (Unlisted) Anda:
  youtubeId: 'GANTI_DENGAN_ID_STAGE_1',
  autoNextNodeId: 'stage_2',
  isEnding: false,
},
```

---

## Struktur Direktori

```text
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── data/
    │   └── storyData.js         # Konfigurasi node cerita & YouTube IDs
    ├── hooks/
    │   └── useYouTubePlayer.js  # YouTube IFrame Player API hook
    ├── utils/
    │   ├── storage.js           # Penyimpanan progres ending di localStorage
    │   └── tickAudio.js         # Synthesizer detak jam Web Audio API
    └── components/
        ├── LandingPage.jsx      # Halaman awal, sinopsis, statistik 550%, kredit tim
        ├── CinemaPlayer.jsx     # Pemutar 16:9, shield overlay, kontrol minimal & Demo Mode
        ├── DecisionOverlay.jsx  # HUD pilihan & countdown bar gaya Bandersnatch
        └── EndingScreen.jsx     # Layar "AKHIR CERITA" & 4 Pesan Edukasi
```

