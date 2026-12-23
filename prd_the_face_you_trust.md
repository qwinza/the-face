# Product Requirements Document (PRD)
## THE FACE YOU TRUST — Interactive Web Film

> **Tagline:** *"You know the face. But can you trust it?"*  
> **Tim Pengembang:** Insomniac Society (Tiar Sawla Fitriansyah, Rifqi Firmansyah, Aa Faris Ahmad Shidiq, Nik Intan Elyana)  
> **Mata Kuliah:** Tugas Besar Teknik Multimedia  
> **Versi Dokumen:** 1.0  

---

## 1. Ringkasan Produk
**The Face You Trust** adalah aplikasi web film pendek interaktif bergenre *Psychological Thriller* yang mengangkat isu penipuan digital berbasis **Deepfake AI**. Proyek ini menggabungkan penceritaan sinematik (*live-action*) dengan simulasi pengambilan keputusan berbatas waktu (*timed branching choices*).

Penonton berperan menentukan langkah tokoh utama (**Keenan**, seorang mahasiswa) saat menghadapi panggilan video darurat dari sosok yang menyerupai ibunya. Tujuan utama produk ini adalah menanamkan pesan literasi keamanan digital: **"Verify Before You Trust"**.

### 1.1. Target Pengguna
* **Demografi:** Remaja hingga dewasa muda (usia 15–35 tahun), khususnya mahasiswa.
* **Karakteristik:** Aktif menggunakan layanan panggilan video, media sosial, dan aplikasi perbankan digital (*M-Banking*).
* **Konteks Penggunaan:** Media edukasi literasi digital untuk institusi pendidikan, komunitas, serta masyarakat umum.

---

## 2. Arsitektur Teknis & Integrasi YouTube
Website berfungsi sebagai **Interactive Story Engine** yang memutar klip video *live-action* dari YouTube (status **Unlisted / Tidak Publik**) dan mengatur perpindahan adegan secara dinamis.

### 2.1. Mekanisme Pemutar Video
* **API Wajib:** Menggunakan **YouTube IFrame Player API** (bukan `<iframe>` statis) untuk mengontrol pemutaran secara programatik.
* **Sinkronisasi Waktu:** Memantau waktu pemutaran secara *real-time* (`getCurrentTime()` dan `getDuration()`) untuk memicu *overlay* pilihan tepat pada detik krusial sebelum klip berakhir.
* **Transisi Tanpa Reload:** Menggunakan `player.loadVideoById()` untuk berpindah antar-cabang cerita secara cepat dan mulus.
* **Cinematic Lock:**
  * Menonaktifkan kontrol bawaan YouTube (`controls: 0`, `rel: 0`, `modestbranding: 1`, `disablekb: 1`).
  * Memasang lapisan pelindung (*transparent overlay*) di atas video agar penonton tidak dapat melakukan *scrubbing* (menggeser *timeline*) atau mengklik rekomendasi video keluar.
  * Menyediakan kontrol kustom minimal (Play/Pause, Mute/Volume, Fullscreen).

### 2.2. Manajemen Data Cerita (*Config-Driven*)
Seluruh alur cerita, ID video YouTube, waktu pemicu pilihan, dan target cabang disimpan dalam satu file konfigurasi terpusat (`src/data/storyData.js` atau `storyData.json`) agar tim dapat mengganti ID video dengan mudah setelah proses syuting dan pengunggahan selesai.

---

## 3. Peta Alur Cerita (*Story Node Map*)

```text
[Landing Page]
      │ (Klik "Mulai Film")
      ▼
  [stage_1: The Call] ──(Auto-advance)──► [stage_2: A Voice He Trusts]
                                                  │
                                      [Decision Point 1 - 10s]
                                         ┌────────┴────────┐
                                    (Pilih A)          (Pilih B)
                                         ▼                 ▼
                                    [stage_2a]        [stage_2b]
                                   (Buka M-Bank)    (Selidiki Glitch)
                                         └────────┬────────┘
                                            (Auto-advance)
                                                  ▼
                                 [stage_3: Something Doesn't Add Up]
                                                  │
                                      [Decision Point 2 - 12s]
                                 ┌────────────────┼────────────────┐
                            (Pilih A)         (Pilih B)        (Pilih C)
                                 ▼                ▼                ▼
                           [ending_bad]   [ending_neutral]   [ending_true]
                                 └────────────────┼────────────────┘
                                                  ▼
                                    [Ending & Education Screen]
```

### Detail Setiap Node Cerita

| Node ID | Tahap / Judul | Ringkasan Adegan | Interaksi & Pilihan | Target Berikutnya |
| :--- | :--- | :--- | :--- | :--- |
| `stage_1` | **Stage 1: The Call** | Keenan menerima panggilan video darurat dari sosok mirip ibunya, hampir mentransfer uang, lalu terpotong ke *title card*. | Otomatis lanjut saat video selesai. | `stage_2` |
| `stage_2` | **Stage 2: A Voice He Trusts** | Kilas balik 18 menit sebelumnya saat mengerjakan tugas. Panggilan masuk terasa normal hingga kabar darurat muncul disertai kejanggalan gerak bibir (*lip-sync glitch*). | **Decision Point 1** (Timer 10 detik):<br>• **A:** Langsung Buka M-Banking<br>• **B:** Selidiki Kejanggalan Visual | • A → `stage_2a`<br>• B → `stage_2b`<br>• *Timeout* → `stage_2a` |
| `stage_2a` | **Cabang 2A (Panik)** | Keenan panik dan langsung membuka antarmuka aplikasi M-Banking. | Otomatis lanjut saat video selesai. | `stage_3` |
| `stage_2b` | **Cabang 2B (Curiga)** | Keenan memperhatikan *glitch* pada layar dan meminta penelepon mengulang ucapannya. | Otomatis lanjut saat video selesai. | `stage_3` |
| `stage_3` | **Stage 3: Something Doesn't Add Up** | Saat didesak transfer, masuk notifikasi pesan dari Kakak: *"Kakak pulang agak telat ya, mau anterin ibu dulu"*. | **Decision Point 2** (Timer 12 detik):<br>• **A:** Tetap Lanjutkan Transfer<br>• **B:** Akhiri Panggilan<br>• **C:** Hubungi Kakak untuk Verifikasi | • A → `ending_bad`<br>• B → `ending_neutral`<br>• C → `ending_true`<br>• *Timeout* → `ending_bad` |
| `ending_bad` | **Bad Ending: Manipulated** | Dana terkirim, penipu memutus panggilan, kakak mengabari ibu asli tidak pernah meminta uang. | Tampilkan Layar Akhir (*Bad Ending*). | `screen_ending` |
| `ending_neutral` | **Neutral Ending: Paralyzed by Doubt** | Panggilan diputus sepihak tanpa verifikasi. Uang aman, namun muncul pesan ancaman penyalahgunaan rekaman wajah. | Tampilkan Layar Akhir (*Neutral Ending*). | `screen_ending` |
| `ending_true` | **True Ending: Verify Before You Trust** | Keenan menelepon kakak dan berbicara dengan ibu asli. Sistem AI penipu eror saat mendengar suara ibu asli hingga sambungan terputus. | Tampilkan Layar Akhir (*True Ending*). | `screen_ending` |

---

## 4. Kebutuhan Antarmuka & Pengalaman Pengguna (UI/UX)

### 4.1. Gaya Visual
* **Tema:** *Dark Cinematic* (latar belakang `#09090B`, teks putih/abu terang `#F4F4F5`).
* **Warna Aksen:** Merah *thriller* (`#DC2626`) untuk peringatan, *timer*, dan tombol krusial.
* **Efek Visual:** *Vignette* halus di tepi layar dan efek *subtle glitch* saat transisi antar-adegan atau *hover* tombol.

### 4.2. Struktur Halaman
1. **Landing Page (Start Screen):**
   * Judul film **THE FACE YOU TRUST**, tagline, tombol utama **"Mulai Film"** (berfungsi membuka izin *autoplay with sound* browser).
   * Ringkasan sinopsis, fakta singkat lonjakan deepfake (550% menurut data Kemkomdigi), dan kredit tim Insomniac Society.
   * Indikator koleksi akhir cerita: `Ending Terbuka: X / 3` (disimpan di `localStorage`).
2. **Interactive Cinema Player:**
   * Pemutar video 16:9 responsif di tengah layar penuh.
   * **Decision HUD:** *Overlay* gradien gelap di bagian bawah layar dengan *progress bar countdown* yang menyusut dari kedua sisi ke tengah (gaya *Bandersnatch*).
   * **Audio Feedback:** Efek suara detak jam (*ticking*) menggunakan Web Audio API saat *countdown* berjalan.
   * **Mode Presentasi / Dev Tools (Opsional):** Tombol tersembunyi/toggle *"Skip to Choice"* untuk memudahkan demonstrasi semua cabang saat presentasi tugas besar.
3. **Ending & Education Screen (`AKHIR CERITA`):**
   * Badge status akhir (*Bad / Neutral / True Ending*) dan ringkasan konsekuensi.
   * Kotak **Pesan Edukasi**:
     1. Jangan mudah percaya pada wajah dan suara di dunia digital.
     2. Verifikasi identitas melalui saluran komunikasi lain.
     3. Jangan terburu-buru mengirim uang karena tekanan atau keadaan darurat.
     4. Jaga informasi pribadi dan tingkatkan literasi digital.
   * Tombol navigasi: **"Coba Pilihan Lain"** (lompat ke `stage_3`), **"Mulai Lagi"** (kembali ke `stage_1`), dan **"Selesai"** (kembali ke *Landing Page*).

---

## 5. Kebutuhan Non-Fungsional & Checklist Produksi
* **Responsivitas:** Tampil optimal di Desktop/Laptop (presentasi) maupun perangkat Mobile.
* **Loading State:** Animasi transisi sinyal/glitch singkat saat YouTube melakukan *buffering* klip berikutnya.
* **Syarat Upload YouTube:**
  * Visibilitas video diatur ke **Unlisted (Tidak Publik)**.
  * Opsi **Allow Embedding (Izinkan Penyematan)** wajib aktif.
  * Sisakan *buffer* visual ±12 detik di akhir klip `stage_2` dan `stage_3` sebagai ruang munculnya *timer* pilihan.