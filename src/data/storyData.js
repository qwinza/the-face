/**
 * ============================================================================
 * KONFIGURASI ALUR CERITA TERPUSAT — "THE FACE YOU TRUST"
 * ============================================================================
 *
 * CARA MENGGANTI VIDEO YOUTUBE (UNLISTED):
 * 1. Unggah setiap klip adegan ke YouTube dengan visibilitas:
 *    - "Unlisted / Tidak Publik"
 *    - Pastikan opsi "Allow Embedding / Izinkan Penyematan" AKTIF.
 * 2. Ambil 11 karakter YouTube Video ID dari URL video:
 *    - Contoh URL: https://www.youtube.com/watch?v=ABC123xyz00
 *    - Contoh Short URL: https://youtu.be/ABC123xyz00
 *    - Maka nilai `youtubeId` adalah: 'ABC123xyz00'
 * 3. Ganti nilai `youtubeId` pada masing-masing node di bawah ini.
 * 4. Untuk adegan dengan pilihan (`stage_2` dan `stage_3`), pastikan video
 *    memiliki buffer visual minimal ~12 detik di akhir klip, lalu sesuaikan
 *    `choiceTriggerBeforeEnd` (dalam detik sebelum video berakhir).
 *
 * CATATAN PLACEHOLDER:
 * ID video yang terisi saat ini adalah video publik resmi (YouTube Developers
 * & Blender Open Movies) yang mengizinkan embed untuk keperluan pengujian alur.
 * ============================================================================
 */

export const INITIAL_NODE_ID = 'stage_1';
export const RETRY_DECISION_NODE_ID = 'stage_3';

export const ENDING_IDS = ['ending_bad', 'ending_neutral', 'ending_true'];

export const FILM_META = {
  title: 'THE FACE YOU TRUST',
  tagline: 'You know the face. But can you trust it?',
  genre: 'Psychological Thriller • Interactive Short Film',
  synopsis:
    'Di tengah malam saat mengerjakan tugas kuliah, Keenan menerima panggilan video darurat dari sosok yang persis menyerupai ibunya—meminta transfer uang secepatnya. Namun, di balik suara panik dan wajah yang begitu ia kenal, sebuah kejanggalan kecil mulai retak. Setiap keputusanmu dalam hitungan detik akan menentukan apakah Keenan terjebak manipulasi Deepfake AI, atau berhasil mengungkap kebenaran.',
  deepfakeStat: {
    percentage: '550%',
    source: 'Kemkomdigi',
    headline: 'Lonjakan Kasus Penipuan Deepfake',
    detail:
      'Kementerian Komunikasi dan Digital (Kemkomdigi) mencatat lonjakan tajam kasus penipuan berbasis rekayasa wajah dan suara AI (Deepfake) hingga 550%, menyasar korban melalui panggilan video darurat dan manipulasi psikologis.',
  },
  credits: {
    team: 'Insomniac Society',
    course: 'Tugas Besar Teknik Multimedia',
    members: [
      'Tiar Sawla Fitriansyah',
      'Rifqi Firmansyah',
      'Aa Faris Ahmad Shidiq',
      'Nik Intan Elyana',
    ],
  },
};

export const EDUCATION_POINTS = [
  {
    number: '01',
    title: 'Jangan Mudah Percaya Wajah & Suara Digital',
    text: 'Jangan mudah percaya pada wajah dan suara di dunia digital.',
  },
  {
    number: '02',
    title: 'Verifikasi Lintas Saluran',
    text: 'Verifikasi identitas melalui saluran komunikasi lain.',
  },
  {
    number: '03',
    title: 'Tahan Kepanikan & Tekanan Darurat',
    text: 'Jangan terburu-buru mengirim uang karena tekanan atau keadaan darurat.',
  },
  {
    number: '04',
    title: 'Lindungi Data & Tingkatkan Literasi',
    text: 'Jaga informasi pribadi dan tingkatkan literasi digital.',
  },
];

export const STORY_NODES = {
  stage_1: {
    id: 'stage_1',
    stageLabel: 'STAGE 01',
    title: 'The Call',
    subtitle: 'Panggilan video darurat di tengah malam',
    description:
      'Keenan menerima panggilan video darurat dari sosok mirip ibunya yang mendesak transfer dana segera.',
    // TODO: Ganti dengan YouTube ID (Unlisted) untuk adegan Stage 1: The Call
    youtubeId: 'M7lc1UVf-VE',
    autoNextNodeId: 'stage_2',
    isEnding: false,
  },

  stage_2: {
    id: 'stage_2',
    stageLabel: 'STAGE 02',
    title: 'A Voice He Trusts',
    subtitle: 'Kejanggalan visual di balik wajah yang dikenal',
    description:
      'Kilas balik 18 menit sebelumnya. Panggilan awalnya terasa normal hingga kabar darurat muncul disertai lip-sync glitch pada wajah penelepon.',
    // TODO: Ganti dengan YouTube ID (Unlisted) untuk adegan Stage 2: A Voice He Trusts
    youtubeId: 'aqz-KE-bpKQ',
    // Memicu overlay pilihan tepat 11 detik sebelum video berakhir (timer 10 detik)
    choiceTriggerBeforeEnd: 11,
    decisionTimerSeconds: 10,
    defaultChoiceId: 'stage_2a',
    decisionPrompt: 'KEJANGGALAN VISUAL TERDETEKSI — APA LANGKAH KEENAN?',
    decisionContext: null,
    choices: [
      {
        id: 'choice_2a',
        key: 'A',
        label: 'Langsung Buka M-Banking',
        hint: 'Ikuti rasa panik dan segera siapkan transfer',
        targetNodeId: 'stage_2a',
        tone: 'danger',
      },
      {
        id: 'choice_2b',
        key: 'B',
        label: 'Selidiki Kejanggalan Visual',
        hint: 'Cermati gerakan bibir yang tampak tidak sinkron',
        targetNodeId: 'stage_2b',
        tone: 'neutral',
      },
    ],
    isEnding: false,
  },

  stage_2a: {
    id: 'stage_2a',
    stageLabel: 'BRANCH 2A',
    title: 'Panic Response',
    subtitle: 'Keenan langsung membuka aplikasi M-Banking',
    description:
      'Didorong kepanikan, Keenan segera membuka aplikasi M-Banking sambil tetap tersambung dengan panggilan video.',
    // TODO: Ganti dengan YouTube ID (Unlisted) untuk adegan Cabang 2A (Buka M-Banking)
    youtubeId: 'YE7VzlLtp-4',
    autoNextNodeId: 'stage_3',
    isEnding: false,
  },

  stage_2b: {
    id: 'stage_2b',
    stageLabel: 'BRANCH 2B',
    title: 'Close Inspection',
    subtitle: 'Keenan mencurigai glitch pada layar',
    description:
      'Keenan mengamati distorsi halus di wajah penelepon dan meminta sosok tersebut mengulang ucapannya.',
    // TODO: Ganti dengan YouTube ID (Unlisted) untuk adegan Cabang 2B (Selidiki Glitch)
    youtubeId: 'eRsGyueVLvQ',
    autoNextNodeId: 'stage_3',
    isEnding: false,
  },

  stage_3: {
    id: 'stage_3',
    stageLabel: 'STAGE 03',
    title: "Something Doesn't Add Up",
    subtitle: 'Notifikasi pesan masuk yang mengubah segalanya',
    description:
      'Saat desakan transfer memuncak, masuk pesan dari Kakak yang bertolak belakang dengan panggilan video di hadapan Keenan.',
    // TODO: Ganti dengan YouTube ID (Unlisted) untuk adegan Stage 3: Something Doesn't Add Up
    youtubeId: 'R6MlUcmOul8',
    // Memicu overlay pilihan tepat 13 detik sebelum video berakhir (timer 12 detik)
    choiceTriggerBeforeEnd: 13,
    decisionTimerSeconds: 12,
    defaultChoiceId: 'ending_bad',
    decisionPrompt: 'SATU KEPUTUSAN TERAKHIR — TENTUKAN AKHIR CERITA',
    decisionContext: {
      sender: 'Kakak',
      timestamp: 'Baru saja',
      message: 'Kakak pulang agak telat ya, mau anterin ibu dulu',
    },
    choices: [
      {
        id: 'choice_3a',
        key: 'A',
        label: 'Tetap Lanjutkan Transfer',
        hint: 'Abaikan pesan kakak dan kirim dana sekarang',
        targetNodeId: 'ending_bad',
        tone: 'danger',
      },
      {
        id: 'choice_3b',
        key: 'B',
        label: 'Akhiri Panggilan',
        hint: 'Putuskan panggilan video sepihak tanpa konfirmasi',
        targetNodeId: 'ending_neutral',
        tone: 'neutral',
      },
      {
        id: 'choice_3c',
        key: 'C',
        label: 'Hubungi Kakak untuk Verifikasi',
        hint: 'Pastikan kondisi ibu lewat saluran komunikasi lain',
        targetNodeId: 'ending_true',
        tone: 'verify',
      },
    ],
    isEnding: false,
  },

  ending_bad: {
    id: 'ending_bad',
    stageLabel: 'ENDING 01 / 03',
    title: 'Bad Ending: Manipulated',
    subtitle: 'Dana terkirim ke penipu Deepfake AI',
    description:
      'Keenan mengabaikan kecurigaannya dan menyelesaikan transfer. Detik berikutnya panggilan langsung terputus—dan pesan dari kakak mengonfirmasi bahwa ibu asli tidak pernah meminta uang.',
    // TODO: Ganti dengan YouTube ID (Unlisted) untuk adegan Bad Ending
    youtubeId: 'UXqq0ZvbOnk',
    isEnding: true,
    endingMeta: {
      type: 'BAD',
      badge: 'BAD ENDING',
      shortName: 'Manipulated',
      title: 'Bad Ending: Manipulated',
      statusLabel: 'DANA TERKIRIM • PENIPUAN BERHASIL',
      consequence:
        'Kepanikan mengalahkan logika. Dana berhasil dikirimkan ke rekening pelaku penipuan Deepfake AI, panggilan seketika diputus, dan Keenan baru menyadari bahwa wajah yang ia percaya di layar hanyalah rekayasa digital.',
    },
  },

  ending_neutral: {
    id: 'ending_neutral',
    stageLabel: 'ENDING 02 / 03',
    title: 'Neutral Ending: Paralyzed by Doubt',
    subtitle: 'Uang selamat, namun ancaman baru muncul',
    description:
      'Keenan langsung memutus panggilan tanpa melakukan verifikasi. Uangnya selamat, tetapi pelaku mengirim pesan ancaman menggunakan rekaman wajah Keenan dari sesi panggilan video tadi.',
    // TODO: Ganti dengan YouTube ID (Unlisted) untuk adegan Neutral Ending
    youtubeId: 'WhWc3b3KhnY',
    isEnding: true,
    endingMeta: {
      type: 'NEUTRAL',
      badge: 'NEUTRAL ENDING',
      shortName: 'Paralyzed by Doubt',
      title: 'Neutral Ending: Paralyzed by Doubt',
      statusLabel: 'DANA AMAN • ANCAMAN REKAMAN WAJAH',
      consequence:
        'Uang Keenan memang berhasil diselamatkan karena panggilan diputus sepihak. Namun tanpa verifikasi dan pelaporan, pelaku tetap menyimpan rekaman wajah Keenan selama panggilan dan mulai mengirimkan pesan ancaman baru.',
    },
  },

  ending_true: {
    id: 'ending_true',
    stageLabel: 'ENDING 03 / 03',
    title: 'True Ending: Verify Before You Trust',
    subtitle: 'Verifikasi berhasil, sistem AI penipu error dan terputus',
    description:
      'Keenan menghubungi kakaknya melalui saluran terpisah dan berbicara langsung dengan ibu aslinya. Saat suara ibu asli terdengar, sistem Deepfake AI penipu mengalami error hingga sambungan terputus.',
    // TODO: Ganti dengan YouTube ID (Unlisted) untuk adegan True Ending
    youtubeId: 'SkVqJ1SGeL0',
    isEnding: true,
    endingMeta: {
      type: 'TRUE',
      badge: 'TRUE ENDING',
      shortName: 'Verify Before You Trust',
      title: 'True Ending: Verify Before You Trust',
      statusLabel: 'VERIFIKASI BERHASIL • SISTEM AI TERPUTUS',
      consequence:
        'Dengan tetap tenang dan memverifikasi lewat saluran komunikasi lain, Keenan berhasil berbicara langsung dengan ibu aslinya. Manipulasi Deepfake AI terbongkar, sistem penipu mengalami error, dan ancaman berhasil digagalkan.',
    },
  },
};

export const NODE_ORDER = [
  'stage_1',
  'stage_2',
  'stage_2a',
  'stage_2b',
  'stage_3',
  'ending_bad',
  'ending_neutral',
  'ending_true',
];

