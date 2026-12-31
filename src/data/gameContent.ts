export type LevelId = 1 | 2 | 3 | 4 | 5;

export interface ArtifactItem {
  id: string;
  level: LevelId;
  name: string;
  era: string;
  summary: string;
  fact: string;
  iconKey:
    | 'meteor'
    | 'pangea_tablet'
    | 'fossil_fern'
    | 'miocene_tooth'
    | 'ice_core'
    | 'mammoth_tusk'
    | 'glacial_boulder'
    | 'coastal_shell'
    | 'lake_stone'
    | 'sunda_map'
    | 'niah_tool'
    | 'river_pebble'
    | 'forest_seed'
    | 'solar_prism'
    | 'time_gear';
}

export interface LevelMeta {
  id: LevelId;
  sceneKey: string;
  title: string;
  subtitle: string;
  standard: string;
  standardTitle: string;
  crystalName: string;
  crystalColor: string;
  crystalHex: number;
  environmentSummary: string;
  missionTitles: string[];
}

export interface DialogueLine {
  speaker: 'Penjelajah Muda' | 'Prof. Dr. Maya' | 'Pemburu Awal' | 'Catatan Sejarah';
  portrait: 'explorer' | 'maya' | 'guardian' | 'human' | 'scroll';
  text: string;
  factHighlight?: string;
}

export const LEVELS: LevelMeta[] = [
  {
    id: 1,
    sceneKey: 'Level1Scene',
    title: 'Level 1: Benua Yang Hilang',
    subtitle: 'Pembentukan Bumi & Pecahan Pangea',
    standard: 'SP 2.1.1',
    standardTitle: 'Menyatakan perubahan dunia',
    crystalName: 'Kristal Evolusi',
    crystalColor: '#38bdf8',
    crystalHex: 0x38bdf8,
    environmentSummary: 'Angkasa lepas, Bumi purba, lautan Panthalassa dan benua bergerak.',
    missionTitles: [
      'Terokai Pembentukan Bumi (4.6 Bilion Tahun)',
      'Temui Benua Pangea dan Lautan Panthalassa',
      'Pisahkan Pangea kepada Laurasia dan Gondwana',
      'Susun Tujuh Benua Akibat Pergerakan Kerak Bumi',
      'Kaji Empat Penanda Aspek Perubahan Dunia di Puncak Penemuan Bumi',
    ],
  },
  {
    id: 2,
    sceneKey: 'Level2Scene',
    title: 'Level 2: Pengembaraan Rentas Masa',
    subtitle: 'Empat Tahap Zaman Air Batu',
    standard: 'SP 2.1.2',
    standardTitle: 'Menerangkan Zaman Air Batu',
    crystalName: 'Kristal Masa',
    crystalColor: '#2dd4bf',
    crystalHex: 0x2dd4bf,
    environmentSummary: 'Empat dunia prasejarah: Miosen, Pliosen, Pleistosen dan Holosen melalui portal masa dua hala.',
    missionTitles: [
      'Jelajahi Zaman Miosen (23–5 Juta Tahun)',
      'Jelajahi Zaman Pliosen (5–2.5 Juta Tahun)',
      'Jelajahi Zaman Pleistosen & Mamot Berbulu',
      'Jelajahi Zaman Holosen & Petempatan Awal',
      'Selesaikan Cabaran Kronologi M-P-P-H',
    ],
  },
  {
    id: 3,
    sceneKey: 'Level3Scene',
    title: 'Level 3: Dunia Mencair',
    subtitle: 'Perubahan Bumi Zaman Air Batu Akhir',
    standard: 'SP 2.1.3',
    standardTitle: 'Menjelaskan perubahan bumi Zaman Air Batu Akhir',
    crystalName: 'Kristal Glasier',
    crystalColor: '#60a5fa',
    crystalHex: 0x60a5fa,
    environmentSummary: 'Lembah glasier dan pantai purba dengan simulasi suhu serta aras laut secara langsung.',
    missionTitles: [
      'Periksa Dinding Glasier Zaman Air Batu Akhir (-6°C)',
      'Kendalikan Mesin Kawalan Suhu Bumi',
      'Perhatikan Pencairan Glasier & Kenaikan Aras Laut',
      'Bandingkan Garis Pantai Purba dan Moden',
      'Susun Rantaian Sebab-Akibat Dunia Mencair',
    ],
  },
  {
    id: 4,
    sceneKey: 'Level4Scene',
    title: 'Level 4: Dunia Beku Prasejarah',
    subtitle: 'Enam Ciri Zaman Air Batu Akhir',
    standard: 'SP 2.1.4',
    standardTitle: 'Menghuraikan ciri-ciri Zaman Air Batu Akhir',
    crystalName: 'Kristal Zaman',
    crystalColor: '#10b981',
    crystalHex: 0x10b981,
    environmentSummary: 'Dataran salji, suhu sejuk, tumbuhan renek, binatang berbulu tebal, gua manusia awal dan laluan pergerakan.',
    missionTitles: [
      'Periksa Fizikal Bumi, Suhu dan Aras Laut',
      'Terokai Binatang Berbulu Tebal dan Tumbuhan Tundra',
      'Temui Kehidupan Manusia Awal dan Laluan Pergerakan',
      'Lengkapkan Konsol Enam Ciri Zaman Air Batu Akhir',
    ],
  },
  {
    id: 5,
    sceneKey: 'Level5Scene',
    title: 'Level 5: Pentas Sunda, Sahul & Mesin Masa',
    subtitle: 'Kesan Perubahan Zaman Air Batu di Asia Tenggara',
    standard: 'SP 2.1.5',
    standardTitle: 'Menjelaskan kesan perubahan Zaman Air Batu di Asia Tenggara',
    crystalName: 'Kristal Nusantara',
    crystalColor: '#f59e0b',
    crystalHex: 0xf59e0b,
    environmentSummary: 'Pentas Sunda, Pentas Sahul, pencairan ais, laluan laut Malaysia, flora, fauna, manusia dan Mesin Masa Purba.',
    missionTitles: [
      'Terokai Pentas Sunda dan Pentas Sahul',
      'Aktifkan Simulasi Pencairan Ais & Peningkatan Aras Laut',
      'Kaji Kesan kepada Malaysia, Laluan Laut, Flora, Fauna & Manusia',
      'Pulihkan Mesin Masa dengan Lima Kristal Evolusi',
    ],
  },
];

export const ARTIFACTS: ArtifactItem[] = [
  // Level 1 (SP 2.1.1)
  {
    id: 'art_1_meteor',
    level: 1,
    name: 'Serpihan Meteorit Purba',
    era: '4.6 Bilion Tahun Dahulu',
    summary: 'Batuan angkasa daripada era awal pembentukan planet Bumi.',
    fact: 'Bumi dianggarkan terbentuk kira-kira 4.6 bilion tahun dahulu dan mengalami evolusi secara beransur-ansur.',
    iconKey: 'meteor',
  },
  {
    id: 'art_1_pangea',
    level: 1,
    name: 'Loh Batu Pangea',
    era: 'Era Superbenua',
    summary: 'Ukiran purba yang memetakan satu daratan raksasa dikelilingi lautan luas.',
    fact: 'Pangea ialah satu benua besar yang dikelilingi oleh lautan luas bernama Panthalassa.',
    iconKey: 'pangea_tablet',
  },
  {
    id: 'art_1_fern',
    level: 1,
    name: 'Fosil Paku Pakis Glossopteris',
    era: 'Era Pecahan Gondwana',
    summary: 'Fosil tumbuhan sama yang ditemui di Afrika, Amerika Selatan, Antartika dan Australia.',
    fact: 'Fosil ini membuktikan benua-benua selatan dahulu bercantum membentuk Gondwana sebelum dipisahkan oleh pergerakan kerak bumi.',
    iconKey: 'fossil_fern',
  },

  // Level 2 (SP 2.1.2)
  {
    id: 'art_2_miocene',
    level: 2,
    name: 'Gigi Mamalia Padang Rumput',
    era: 'Zaman Miosen (23–5 Juta Tahun)',
    summary: 'Bukti haiwan ragut membiak apabila padang rumput semakin meluas.',
    fact: 'Pada zaman Miosen, iklim bumi beransur-ansur menjadi lebih sejuk dan padang rumput semakin luas.',
    iconKey: 'miocene_tooth',
  },
  {
    id: 'art_2_icecore',
    level: 2,
    name: 'Teras Ais Kutub Pliosen',
    era: 'Zaman Pliosen (5–2.5 Juta Tahun)',
    summary: 'Lapisan ais purba yang membuktikan iklim semakin sejuk dan kering.',
    fact: 'Zaman Air Batu ialah tempoh suhu bumi sangat rendah sehingga litupan ais meliputi kawasan yang luas. Pada zaman Pliosen, litupan ais di kawasan kutub bertambah.',
    iconKey: 'ice_core',
  },
  {
    id: 'art_2_mammoth',
    level: 2,
    name: 'Gading Mamot Berbulu',
    era: 'Zaman Pleistosen (2.5 Juta–10,000 Tahun)',
    summary: 'Gading melengkung milik gergasi berbulu tebal yang hidup ketika zaman glasial.',
    fact: 'Pada zaman Pleistosen, zaman glasial berlaku berulang kali, mamot berbulu hidup dan manusia awal tersebar.',
    iconKey: 'mammoth_tusk',
  },

  // Level 3 (SP 2.1.3)
  {
    id: 'art_3_boulder',
    level: 3,
    name: 'Batu Glasier Terukir',
    era: 'Zaman Air Batu Akhir',
    summary: 'Batu besar yang terhakis oleh pergerakan bongkah ais raksasa.',
    fact: 'Apabila suhu bumi meningkat kira-kira 10,000 tahun dahulu, glasier mula mencair dan mengukir lembah serta tasik.',
    iconKey: 'glacial_boulder',
  },
  {
    id: 'art_3_shell',
    level: 3,
    name: 'Cengkerang Pantai Tenggelam',
    era: 'Peralihan Holosen',
    summary: 'Fosil hidupan laut di kawasan yang dahulunya daratan kering.',
    fact: 'Pencairan glasier menyebabkan aras laut meningkat lalu menenggelamkan tanah rendah dan pentas benua.',
    iconKey: 'coastal_shell',
  },
  {
    id: 'art_3_lake',
    level: 3,
    name: 'Batu Tasik Glasier',
    era: 'Awal Zaman Holosen',
    summary: 'Mineral berkilau yang terbentuk daripada takungan air cair glasier.',
    fact: 'Pencairan air batu dan kenaikan aras laut membentuk pelbagai bentuk muka bumi baharu seperti pulau, selat, teluk dan tasik.',
    iconKey: 'lake_stone',
  },

  // Level 4 (SP 2.1.4 — Enam Ciri Zaman Air Batu Akhir)
  {
    id: 'art_4_sunda',
    level: 4,
    name: 'Fosil Tumbuhan Renek Tundra',
    era: 'Zaman Air Batu Akhir',
    summary: 'Jejak rumput dan tumbuhan renek menjalar yang tahan suhu sangat sejuk.',
    fact: 'Pada Zaman Air Batu Akhir, tumbuhan utama terdiri daripada rumput dan tumbuhan renek yang menjalar di kawasan sejuk.',
    iconKey: 'forest_seed',
  },
  {
    id: 'art_4_niah',
    level: 4,
    name: 'Alat Batu Pemburu Gua',
    era: 'Zaman Air Batu Akhir',
    summary: 'Peralatan batu yang digunakan oleh manusia awal untuk memburu binatang dan mencari makanan.',
    fact: 'Manusia awal hidup secara nomad, berlindung di dalam gua, memburu binatang dan mengumpul makanan.',
    iconKey: 'niah_tool',
  },
  {
    id: 'art_4_river',
    level: 4,
    name: 'Jejak Laluan Jambatan Daratan',
    era: 'Zaman Air Batu Akhir',
    summary: 'Bukti pergerakan manusia dan binatang merentasi daratan yang bersambung ketika paras laut rendah.',
    fact: 'Paras laut yang rendah mendedahkan daratan bersambung yang memudahkan pergerakan manusia dan binatang mencari kawasan lebih panas serta sumber makanan.',
    iconKey: 'river_pebble',
  },

  // Level 5 (SP 2.1.5 — Kesan Perubahan Zaman Air Batu di Asia Tenggara)
  {
    id: 'art_5_seed',
    level: 5,
    name: 'Lakaran Pentas Sunda dan Pentas Sahul',
    era: 'Zaman Air Batu Asia Tenggara',
    summary: 'Lakaran daratan luas yang menyambungkan gugusan Asia Tenggara dengan Australia purba.',
    fact: 'Sebelum ais mencair, Asia Tenggara terdiri daripada daratan Pentas Sunda di barat dan Pentas Sahul di timur yang menyambungkan Australia dan New Guinea.',
    iconKey: 'sunda_map',
  },
  {
    id: 'art_5_prism',
    level: 5,
    name: 'Kompas Laluan Laut Malaysia',
    era: 'Era Pembentukan Selat & Laut',
    summary: 'Simbol laluan pelayaran strategik yang terbentuk selepas pencairan ais menaikkan aras laut.',
    fact: 'Peningkatan aras laut membentuk bentuk muka bumi Malaysia seperti pulau, Selat Melaka dan Laut China Selatan yang menjadi laluan laut serta perdagangan penting.',
    iconKey: 'solar_prism',
  },
  {
    id: 'art_5_gear',
    level: 5,
    name: 'Gear Teras Mesin Masa Nusantara',
    era: 'Zaman Holosen Kini',
    summary: 'Komponen terakhir Mesin Masa Purba yang meraikan warisan flora, fauna dan manusia serumpun.',
    fact: 'Perubahan iklim dan paras laut membentuk kepelbagaian flora dan fauna tropika serta memisahkan manusia kepada kepulauan yang berkongsi ciri fizikal, bahasa dan budaya serumpun.',
    iconKey: 'time_gear',
  },
];

export const INTRO_STORY: DialogueLine[] = [
  {
    speaker: 'Prof. Dr. Maya',
    portrait: 'maya',
    text: 'Awas! Kamu baru sahaja mengaktifkan Mesin Masa Purba di makmal sejarah! Tenaga krononya tidak stabil!',
  },
  {
    speaker: 'Penjelajah Muda',
    portrait: 'explorer',
    text: 'Alamak! Lima Kristal Evolusi terpelanting keluar ke dalam pusaran masa! Bagaimanakah saya hendak pulang ke dunia sekarang?',
  },
  {
    speaker: 'Prof. Dr. Maya',
    portrait: 'maya',
    text: 'Jangan risau! Ikuti isyarat kristal di lima zaman sejarah Bumi — daripada pecahan Pangea, empat tahap Zaman Air Batu, ciri dunia beku hingga kesan di Pentas Sunda dan Pentas Sahul.',
    factHighlight: 'Kumpul kesemua 5 Kristal Evolusi (SP 2.1.1 – SP 2.1.5) untuk membaiki Mesin Masa!',
  },
];

// Challenge data for Level 1 (SP 2.1.1)
export const PANGEA_CONTINENTS = [
  { id: 'na', name: 'Amerika Utara', parent: 'Laurasia' as const },
  { id: 'eu', name: 'Eropah', parent: 'Laurasia' as const },
  { id: 'as', name: 'Sebahagian Besar Asia', parent: 'Laurasia' as const },
  { id: 'af', name: 'Afrika', parent: 'Gondwana' as const },
  { id: 'sa', name: 'Amerika Selatan', parent: 'Gondwana' as const },
  { id: 'an', name: 'Antartika', parent: 'Gondwana' as const },
  { id: 'au', name: 'Australia', parent: 'Gondwana' as const },
];

export const SEVEN_CONTINENT_SLOTS = [
  { id: 'na', name: 'Amerika Utara', x: 20, y: 31 },
  { id: 'sa', name: 'Amerika Selatan', x: 29, y: 66 },
  { id: 'eu', name: 'Eropah', x: 51, y: 27 },
  { id: 'af', name: 'Afrika', x: 52, y: 56 },
  { id: 'as', name: 'Asia', x: 72, y: 33 },
  { id: 'au', name: 'Australia', x: 80, y: 71 },
  { id: 'an', name: 'Antartika', x: 52, y: 88 },
];

export const FOUR_EVOLUTION_ASPECTS = [
  {
    id: 'muka_bumi',
    title: 'Bentuk Muka Bumi',
    clue: 'Gunung-ganang, lembah, pulau, selat dan tujuh benua terbentuk.',
  },
  {
    id: 'iklim',
    title: 'Iklim',
    clue: 'Suhu bumi berubah antara zaman sangat sejuk dan zaman panas.',
  },
  {
    id: 'aras_laut',
    title: 'Aras Laut',
    clue: 'Paras air lautan naik atau turun mengikut pembekuan dan pencairan ais.',
  },
  {
    id: 'hidupan',
    title: 'Hidupan',
    clue: 'Haiwan purba seperti mamot pupus manakala manusia awal berkembang.',
  },
];

// Challenge data for Level 2 (SP 2.1.2 — M-P-P-H)
export const ICE_AGE_PERIODS = [
  {
    id: 'miosen',
    order: 1,
    letter: 'M',
    name: 'Miosen',
    years: '23–5 juta tahun dahulu',
    traits: 'Iklim beransur-ansur lebih sejuk · Padang rumput semakin luas',
  },
  {
    id: 'pliosen',
    order: 2,
    letter: 'P',
    name: 'Pliosen',
    years: '5–2.5 juta tahun dahulu',
    traits: 'Iklim semakin sejuk dan kering · Litupan ais di kawasan kutub bertambah',
  },
  {
    id: 'pleistosen',
    order: 3,
    letter: 'P',
    name: 'Pleistosen',
    years: '2.5 juta–10,000 tahun dahulu',
    traits: 'Zaman glasial berulang kali · Mamot berbulu hidup · Manusia awal tersebar',
  },
  {
    id: 'holosen',
    order: 4,
    letter: 'H',
    name: 'Holosen',
    years: '10,000 tahun dahulu hingga kini',
    traits: 'Suhu meningkat · Ais mencair · Manusia mula menetap dan bercucuk tanam',
  },
];

// Challenge data for Level 3 (SP 2.1.3)
export const MELTING_CHAIN_STEPS = [
  { id: 's1', order: 1, label: 'Suhu bumi meningkat' },
  { id: 's2', order: 2, label: 'Glasier dan litupan ais mencair' },
  { id: 's3', order: 3, label: 'Aras laut meningkat' },
  { id: 's4', order: 4, label: 'Tanah rendah dan pentas benua tenggelam' },
  { id: 's5', order: 5, label: 'Terbentuk pulau, selat, teluk dan tasik' },
];

// Challenge data for Level 4 (SP 2.1.4 — Enam Ciri Zaman Air Batu Akhir)
export const SIX_ICE_AGE_CHARACTERISTICS = [
  {
    id: 'fizikal_bumi',
    title: 'Fizikal Bumi',
    clue: 'Sebahagian besar permukaan bumi dilitupi salji dan ais tebal serta kawasan daratan lebih luas dan bersambung.',
  },
  {
    id: 'suhu_aras_laut',
    title: 'Suhu dan Aras Laut',
    clue: 'Suhu bumi sangat sejuk sehingga air laut membeku menjadi glasier dan menyebabkan aras laut menjadi rendah.',
  },
  {
    id: 'binatang',
    title: 'Binatang',
    clue: 'Haiwan berbulu tebal seperti mamot berbulu, badak berbulu dan harimau bertaring pedang hidup pada suhu sejuk.',
  },
  {
    id: 'tumbuhan',
    title: 'Tumbuhan',
    clue: 'Tumbuhan utama terdiri daripada rumput dan tumbuhan renek yang menjalar di kawasan sejuk.',
  },
  {
    id: 'kehidupan_manusia',
    title: 'Kehidupan Manusia',
    clue: 'Manusia awal hidup secara nomad, berlindung di dalam gua, memburu binatang dan mengumpul makanan.',
  },
  {
    id: 'pergerakan',
    title: 'Pergerakan',
    clue: 'Manusia dan binatang bergerak merentasi jambatan daratan untuk mencari kawasan lebih panas dan sumber makanan.',
  },
];

// Challenge data for Level 5 (SP 2.1.5 — Kesan Perubahan Zaman Air Batu di Asia Tenggara)
export const SEA_IMPACT_QUESTIONS = [
  {
    id: 'imp1',
    topic: 'Pentas Sunda & Pentas Sahul',
    question: 'Apakah dua daratan luas utama yang wujud di Asia Tenggara dan Australia sebelum pencairan ais menaikkan aras laut?',
    options: [
      'Pentas Sunda (Tanah Melayu, Sumatera, Jawa, Borneo) dan Pentas Sahul (Australia dan New Guinea)',
      'Benua Laurasia dan Lautan Panthalassa sahaja',
      'Dataran Siberia dan Pergunungan Andes',
    ],
    answer: 'Pentas Sunda (Tanah Melayu, Sumatera, Jawa, Borneo) dan Pentas Sahul (Australia dan New Guinea)',
    explanation: 'Paras laut yang rendah mendedahkan Pentas Sunda di barat dan Pentas Sahul di timur sebelum ditenggelami air cair glasier.',
  },
  {
    id: 'imp2',
    topic: 'Bentuk Muka Bumi Malaysia & Laluan Laut',
    question: 'Apakah kesan pencairan ais dan peningkatan aras laut terhadap bentuk muka bumi Malaysia serta laluan perdagangan?',
    options: [
      'Terbentuk pulau-pulau, Selat Melaka dan Laut China Selatan yang menjadi laluan laut serta perdagangan strategik',
      'Semua sungai di Malaysia kering dan tidak dapat dilayari lagi',
      'Tanah Melayu bercantum semula secara kekal dengan benua Antartika',
    ],
    answer: 'Terbentuk pulau-pulau, Selat Melaka dan Laut China Selatan yang menjadi laluan laut serta perdagangan strategik',
    explanation: 'Peningkatan aras laut membentuk selat, teluk, pulau dan laut cetek di sekitar Malaysia yang memudahkan pelayaran dan perdagangan maritim.',
  },
  {
    id: 'imp3',
    topic: 'Flora, Fauna & Kehidupan Manusia',
    question: 'Apakah kesan perubahan Zaman Air Batu di Asia Tenggara terhadap flora, fauna dan kehidupan manusia?',
    options: [
      'Terbentuk hutan hujan tropika yang kaya dengan flora dan fauna, manakala manusia terpisah di kepulauan tetapi mengekalkan bahasa dan budaya serumpun',
      'Semua tumbuhan tropika dan haiwan pupus sepenuhnya di Asia Tenggara',
      'Manusia tidak lagi tinggal di kawasan Asia Tenggara selepas zaman Holosen',
    ],
    answer: 'Terbentuk hutan hujan tropika yang kaya dengan flora dan fauna, manakala manusia terpisah di kepulauan tetapi mengekalkan bahasa dan budaya serumpun',
    explanation: 'Iklim panas dan lembap menyuburkan flora dan fauna tropika, manakala penghijrahan awal di Pentas Sunda melahirkan masyarakat serumpun.',
  },
];
