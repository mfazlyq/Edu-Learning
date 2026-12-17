export interface EbookComparisonExample {
  incorrect: string;
  correct: string;
  explanation: string;
}

export interface EbookConceptBlock {
  title: string;
  summary: string;
  bullets: string[];
  example?: EbookComparisonExample;
}

export interface EbookDrillItem {
  question: string;
  options: string[];
  answerLabel: string;
  analysis: string;
}

export interface EbookVocabItem {
  word: string;
  synonym: string;
  meaningId: string;
  domain: string;
}

export interface EbookIdiomItem {
  idiom: string;
  meaning: string;
  sampleSentence: string;
}

export interface EbookChapter {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  readingMinutes: number;
  isPublicPreview: boolean;
  objectives: string[];
  concepts: EbookConceptBlock[];
  drills?: EbookDrillItem[];
}

export const TOEFL_EBOOK_META = {
  title: "Panduan Strategi & Materi Inti TOEFL ITP® Prediction",
  subtitle:
    "E-Book Eksklusif Peserta — Level 1 Complete Mastery (Listening, Structure & Reading)",
  edition: "Edisi 2026 · Kurikulum 140 Soal (130 Menit)",
  publisher: "PT. Digilearn Technology Indonesia",
  trademarkNote:
    "Materi ini disusun secara orisinal oleh PT. Digilearn Technology Indonesia sebagai panduan belajar persiapan simulasi English Proficiency / TOEFL ITP® Prediction Test. TOEFL® dan TOEFL ITP® adalah merek dagang terdaftar milik ETS®.",
};

export const TOEFL_EBOOK_CHAPTERS: EbookChapter[] = [
  {
    id: "bab-1-peta-ujian",
    number: "Bab 01",
    title: "Peta Ujian Level 1, Manajemen Waktu & Strategi 2x Kesempatan",
    subtitle:
      "Memahami anatomi 140 soal, sistem konversi skor 310–677, dan cara mendongkrak nilai di kesempatan kedua.",
    readingMinutes: 8,
    isPublicPreview: true,
    objectives: [
      "Menguasai proporsi 3 seksi utama: Listening (50), Structure & Written Expression (40), dan Reading (50).",
      "Mengatur ritme waktu 130 menit (2 jam 10 menit) agar tidak kehabisan waktu di bacaan terakhir.",
      "Menggunakan hasil Tes ke-1 untuk memetakan seksi terlemah menuju skor puncak di Tes ke-2.",
    ],
    concepts: [
      {
        title: "Struktur 3 Seksi Lengkap (140 Soal · Total Skor 310–677)",
        summary:
          "Berbeda dari tes berbasis esai, TOEFL ITP® Prediction Level 1 menguji ketepatan memahami bahasa Inggris akademik secara cepat melalui 3 seksi berurutan:",
        bullets: [
          "Section 1 — Listening Comprehension (50 soal | 40 menit): Part A (30 dialog pendek), Part B (2 dialog panjang), Part C (3 kuliah/monolog akademik).",
          "Section 2 — Structure & Written Expression (40 soal | 30 menit): Part A melengkapi kalimat (nomor 1–15) dan Part B mencari kata/frasa yang salah (nomor 16–40). Rata-rata ideal: 45 detik per soal.",
          "Section 3 — Reading Comprehension (50 soal | 60 menit): 5 teks akademik masing-masing ~10 soal. Alokasikan maksimal 11–12 menit per teks.",
          "Tidak ada pengurangan nilai untuk jawaban salah: pastikan seluruh 140 nomor terisi sebelum menekan tombol selesai atau sebelum timer habis.",
        ],
      },
      {
        title: "Playbook Memaksimalkan Kuota 2x Kesempatan",
        summary:
          "Sistem portal PT. Digilearn Technology Indonesia memberi Anda 2x kesempatan mengerjakan paket yang sama dan otomatis mengambil nilai tertinggi untuk sertifikat:",
        bullets: [
          "Kesempatan ke-1 (Baseline Diagnostik): Kerjakan secara fokus dengan memantau skor per seksi (Listening, Structure, Reading) setelah submit.",
          "Analisis Seksi Terlemah: Kenaikan 5–7 jawaban benar pada Structure (dari 40 soal) berdampak lebih cepat pada lonjakan skor total dibanding mengejar 5 soal sulit di Reading.",
          "Kesempatan ke-2 (Score Booster): Pelajari kembali pola tata bahasa di Bab 03 dan kosakata Bab 05 selama 1–2 hari sebelum mengambil Kesempatan ke-2.",
        ],
      },
    ],
  },
  {
    id: "bab-2-listening",
    number: "Bab 02",
    title: "Strategi Listening Comprehension (Part A, B & C)",
    subtitle:
      "Menghindari jebakan bunyi mirip, membaca maksud tersirat pembicara kedua, dan mencatat inti kuliah akademik.",
    readingMinutes: 12,
    isPublicPreview: true,
    objectives: [
      "Mengenali 5 pola jawaban paling sering muncul di Part A (Short Dialogues).",
      "Menghindari opsi pengecoh yang mengulang kata persis dari audio.",
      "Menerapkan teknik skimming pilihan jawaban sebelum audio Part B dan Part C diputar.",
    ],
    concepts: [
      {
        title: "Prinsip Emas Part A: Fokus Pembicara Kedua + Sinonim",
        summary:
          "Pada 30 soal pertama, jawaban hampir selalu berasal dari kalimat pembicara kedua — namun dinyatakan ulang dengan sinonim (restatement), bukan kata yang persis sama.",
        bullets: [
          "Hindari kata yang terdengar sama persis (Similar Sound Trap): jika audio menyebut 'plane', opsi jebakan sering memakai 'plain' atau 'plan'.",
          "Pahami kalimat negatif dan negasi ganda: 'It isn't impossible' bermakna 'It is possible'; 'hardly/rarely/seldom' bermakna hampir tidak pernah.",
          "Kenali ungkapan saran & persetujuan: 'Why don't we...', 'How about...', 'You can say that again' (= saya sangat setuju), 'I couldn't agree more' (= setuju penuh).",
          "Perhatikan kalimat pengandaian (Conditionals): Jika pembicara berkata 'If I had known earlier, I would have attended', fakta sebenarnya adalah dia TIDAK tahu dan TIDAK hadir.",
        ],
      },
      {
        title: "Strategi Part B (Dialog Panjang) & Part C (Kuliah Singkat)",
        summary:
          "Soal Part B dan Part C menanyakan ide pokok, detail spesifik, serta kesimpulan dari percakapan kampus atau kuliah sains/sejarah sepanjang 60–90 detik.",
        bullets: [
          "Baca sekilas pilihan jawaban pada 4–5 nomor berikutnya sebelum memutar audio agar otak Anda otomatis memfilter topik yang dicari.",
          "Jawab pertanyaan pertama biasanya muncul di 15 detik awal audio (topik utama, lokasi, atau peran pembicara).",
          "Urutan pertanyaan hampir selalu mengikuti urutan kronologi informasi di dalam rekaman.",
          "Catat hanya kata benda penting, angka/tahun, dan hubungan sebab-akibat ('because', 'as a result', 'however').",
        ],
      },
    ],
    drills: [
      {
        question:
          'Woman: "Are you planning to submit the quarterly audit tonight?" | Man: "I wish I could, but the spreadsheet server has been down since noon." — What does the man imply?',
        options: [
          "(A) He already uploaded the quarterly audit at noon.",
          "(B) He cannot finish and submit the report right now.",
          "(C) He plans to repair the server tonight.",
          "(D) The woman should postpone the audit.",
        ],
        answerLabel: "B",
        analysis:
          "Ungkapan 'I wish I could, but...' menyatakan ketidakmampuan saat ini. Jawaban B memparafrasekan maksud pembicara kedua tanpa mengulang kata 'spreadsheet server'.",
      },
    ],
  },
  {
    id: "bab-3-structure",
    number: "Bab 03",
    title: "12 Pola Wajib Structure & Written Expression (40 Soal)",
    subtitle:
      "Peta lengkap tata bahasa formal untuk menguasai 15 soal Sentence Completion & 25 soal Error Identification.",
    readingMinutes: 18,
    isPublicPreview: false,
    objectives: [
      "Mencocokkan Subject dan Verb secara instan walau dipisahkan frasa preposisi panjang.",
      "Mengenali kesalahan umum Word Form, Parallelism, Participle, Inversion, dan Quantifier pada nomor 16–40.",
    ],
    concepts: [
      {
        title: "Pola 1 — Subject–Verb Agreement (Terhalang Prepositional Phrase)",
        summary:
          "Penguji hampir selalu menyelipkan frasa panjang di antara Subject dan Verb untuk mengecoh peserta agar mengikuti kata benda terdekat.",
        bullets: [
          "Coret sementara frasa berawalan of, in, on, with, along with, together with, as well as ketika menentukan verb tunggal/jamak.",
          "Kata seperti each, every, everyone, anyone, the number of selalu berpasangan dengan verb tunggal (is / was / has / V-s).",
          "Sebaliknya, a number of + plural noun selalu memakai verb jamak (are / were / have).",
        ],
        example: {
          incorrect:
            "The collection of rare manuscripts from medieval Europe are displayed in Hall B.",
          correct:
            "The collection of rare manuscripts from medieval Europe is displayed in Hall B.",
          explanation:
            "Subjek utamanya adalah 'The collection' (tunggal), bukan 'manuscripts' atau 'Europe'.",
        },
      },
      {
        title: "Pola 2 — Parallel Structure (Kesejajaran Bentuk Kata)",
        summary:
          "Kata hubung setara (and, or, but) maupun berpasangan (both...and, either...or, neither...nor, not only...but also) wajib menghubungkan kelas kata atau struktur gramatikal yang sama.",
        bullets: [
          "Jika sebelum 'and' berupa gerund (V-ing), setelah 'and' juga harus V-ing.",
          "Dalam perbandingan (than / as...as), bandingkan entitas yang setara: 'The climate of Bandung is cooler than that of Jakarta' (bukan 'than Jakarta').",
        ],
        example: {
          incorrect:
            "Effective project managers must plan budgets, coordinate teams, and reporting progress accurately.",
          correct:
            "Effective project managers must plan budgets, coordinate teams, and report progress accurately.",
          explanation:
            "Ketiga kata kerja mengikuti 'must' sehingga wajib memakai bentuk dasar (V1): plan, coordinate, and report.",
        },
      },
      {
        title: "Pola 3 — Clause Connectors & Reduced Clauses (Part A)",
        summary:
          "Setiap kalimat lengkap wajib memiliki minimal 1 Subject + 1 Verb utama. Jika terdapat 2 Verb utama, wajib ada 1 connector (which, that, although, because, when).",
        bullets: [
          "Hati-hati pada double subject: setelah 'which/that/who' sebagai subjek klausa, jangan ulangi kata ganti seperti 'it/they'.",
          "Adjective Clause yang diringkas memakai V-ing untuk makna aktif dan V3 untuk makna pasif ('The bridge built in 1920 connects two islands').",
        ],
        example: {
          incorrect:
            "Although the research was comprehensive, but it omitted rural samples.",
          correct:
            "Although the research was comprehensive, it omitted rural samples.",
          explanation:
            "Jangan menggabungkan dua connector sekaligus ('Although' dan 'but') untuk dua klausa.",
        },
      },
      {
        title: "Pola 4 — Word Form & Suffix Signals (Part B Nomor 16–40)",
        summary:
          "Sepertiga soal Error Identification menguji kesesuaian kelas kata (Noun, Verb, Adjective, Adverb).",
        bullets: [
          "Adjective (-ous, -ive, -al, -ic, -ble) menerangkan Noun; Adverb (-ly) menerangkan Verb, Adjective, atau kalimat.",
          "Setelah linking verb (seem, appear, become, feel, remain), gunakan Adjective, bukan Adverb.",
          "Pola noun-of-noun vs possessive: periksa akhiran kata seperti 'economy growth' -> seharusnya 'economic growth'.",
        ],
        example: {
          incorrect:
            "The laboratory technician carefully measured the chemical solve before heating it.",
          correct:
            "The laboratory technician carefully measured the chemical solution before heating it.",
          explanation:
            "'Solve' adalah kata kerja; posisi objek setelah adjective 'chemical' membutuhkan kata benda 'solution'.",
        },
      },
      {
        title: "Pola 5 — Inversion, Quantifiers & Modifiers Wajib Lainnya",
        summary:
          "Pola penentu nilai di level skor 520+ pada Section 2 meliputi pembalikan susunan kalimat (Inversion) dan pasangan kata jumlah (Quantifier):",
        bullets: [
          "Negative Inversion: Jika kalimat diawali never, seldom, rarely, hardly, not only, only after, verb bantu wajib mendahului subjek ('Never have researchers observed such rapid growth').",
          "Countable vs Uncountable: many / a large number of / fewer untuk benda terhitung jamak; much / a great deal of / less untuk benda tak terhitung.",
          "Paired Prepositions yang sering diuji: interested in, capable of, responsible for, consist of, depend on, similar to, different from.",
          "Passive vs Active: jika terdapat kata 'by + pelaku' atau objek tidak langsung sesudah verb transitif yang kehilangan objek, pastikan memakai be + V3.",
        ],
      },
    ],
    drills: [
      {
        question:
          "Not only ______ the solar array reduce energy costs, but it also lowered carbon emissions across the campus.",
        options: ["(A) did", "(B) was", "(C) has", "(D) were"],
        answerLabel: "A",
        analysis:
          "Kalimat diawali ekspresi negatif 'Not only' sehingga terjadi inversi. Karena kata kerja utama adalah V1 'reduce' dan konteks lampau ('lowered'), auxiliary yang tepat adalah 'did'.",
      },
      {
        question:
          "Error Identification: 'Marine biologists [A] have discovered that [B] coral reefs [C] are extreme sensitive [D] to slight ocean warming.'",
        options: [
          "(A) have discovered",
          "(B) that",
          "(C) are",
          "(D) extreme sensitive",
        ],
        answerLabel: "D",
        analysis:
          "'Sensitive' adalah Adjective, sehingga kata yang menerangkannya harus berupa Adverb: 'extremely sensitive' (bukan 'extreme').",
      },
    ],
  },
  {
    id: "bab-4-reading",
    number: "Bab 04",
    title: "Strategi Reading Comprehension (5 Passages · 50 Soal)",
    subtitle:
      "Menjawab cepat pertanyaan ide pokok, detail tersirat, rujukan kata ganti, dan makna kosakata dari konteks.",
    readingMinutes: 14,
    isPublicPreview: false,
    objectives: [
      "Menemukan jawaban dalam waktu kurang dari 60 detik per soal tanpa membaca kata demi kata.",
      "Menguasai metode eliminasi untuk soal EXCEPT / NOT serta strategi menebak kosakata asing.",
    ],
    concepts: [
      {
        title: "Alur Kerja Cepat untuk 1 Bacaan (10 Soal dalam 10 Menit)",
        summary:
          "Jangan habiskan 5 menit membaca seluruh teks sebelum melihat soal. Gunakan teknik pembacaan terarah:",
        bullets: [
          "Langkah 1 (45 detik): Baca kalimat pertama setiap paragraf untuk menangkap topik utama dan struktur teks.",
          "Langkah 2: Langsung kerjakan soal Main Idea / Topic terlebih dahulu sementara gambaran besar teks masih segar.",
          "Langkah 3: Untuk soal detail, ambil kata kunci unik (nama tokoh, tahun, istilah) lalu scan teks secara vertikal untuk menemukan baris jawabannya.",
        ],
      },
      {
        title: "6 Tipe Pertanyaan Wajib di TOEFL Reading",
        summary:
          "Hampir seluruh 50 soal Reading pada Test 1, Test 2, dan Test 3 berputar pada enam pola berikut:",
        bullets: [
          "1. Main Idea / Primary Purpose: Cari gagasan yang mencakup seluruh paragraf (jangan memilih opsi yang terlalu sempit hanya membahas 1 contoh atau terlalu luas di luar teks).",
          "2. Stated Detail ('According to the passage...'): Jawaban benar hampir selalu menggunakan sinonim dari kalimat yang ada di bacaan.",
          "3. Unstated Detail ('All of the following are true EXCEPT...'): Cek 3 opsi yang benar-benar ada di teks, lalu pilih 1 opsi yang salah atau tidak disebut.",
          "4. Pronoun Reference ('The word \"they\" in line 12 refers to...'): Baca kalimat sebelumnya dan cocokkan bentuk tunggal/jamaknya ('it' = tunggal, 'they/those' = jamak).",
          "5. Vocabulary in Context ('The word \"mitigate\" is closest in meaning to...'): Uji substitusi tiap pilihan jawaban ke dalam kalimat asli dan lihat mana yang menjaga alur logika kalimat.",
          "6. Inference ('It can be inferred that...'): Kesimpulan wajib didukung fakta langsung di bacaan — hindari asumsi umum yang tidak tertulis.",
        ],
      },
    ],
  },
  {
    id: "bab-5-kosakata-checklist",
    number: "Bab 05",
    title: "Kosakata Akademik, Idiom Part A & Checklist Siap Tes",
    subtitle:
      "Referensi ringkas kata akademik dan idiom berfrekuensi tinggi serta persiapan teknis sebelum ujian online.",
    readingMinutes: 10,
    isPublicPreview: false,
    objectives: [
      "Mengenali kosakata akademik lintas disiplin (Sains, Sejarah, Ekonomi, Ekologi) yang sering muncul di Reading.",
      "Menguasai idiom percakapan pendek di Listening Part A serta kesiapan perangkat tes online.",
    ],
    concepts: [
      {
        title: "Checklist Teknis Sebelum Memulai Ujian 140 Soal di Portal",
        summary:
          "Pastikan kondisi teknis optimal sebelum menekan tombol Mulai Kesempatan ke-1 atau ke-2:",
        bullets: [
          "Gunakan headset/earphone yang jernih dan uji audio sebelum memulai sesi Listening.",
          "Gunakan koneksi internet stabil dan browser modern (Chrome / Edge / Safari versi terbaru).",
          "Manfaatkan fitur Auto-Save portal: seluruh jawaban dan sisa waktu tersimpan otomatis, serta waktu habis akan men-submit jawaban secara otomatis.",
          "Simpan sertifikat PDF (`Certificate - Nama Anda.pdf`) dan Verification Link Anda setelah selesai; nilai tertinggi dari 2x kesempatan akan dipilih otomatis.",
        ],
      },
    ],
  },
];

export const TOEFL_ACADEMIC_VOCAB: EbookVocabItem[] = [
  { word: "abundant", synonym: "plentiful / ample", meaningId: "melimpah", domain: "Ekologi / Sains" },
  { word: "adversely", synonym: "negatively / harmfully", meaningId: "secara merugikan", domain: "Lingkungan / Ekonomi" },
  { word: "advocate", synonym: "support / promote", meaningId: "mendukung / menganjurkan", domain: "Sosial / Kebijakan" },
  { word: "adjacent", synonym: "next to / neighboring", meaningId: "bersebelahan", domain: "Geografi / Arsitektur" },
  { word: "ambiguity", synonym: "uncertainty / vagueness", meaningId: "ketidakjelasan makna", domain: "Sastra / Sosial" },
  { word: "catalyst", synonym: "trigger / stimulus", meaningId: "pemicu / katalisator", domain: "Kimia / Sejarah" },
  { word: "coherent", synonym: "logical / consistent", meaningId: "runtut / konsisten", domain: "Akademik Umum" },
  { word: "compelling", synonym: "persuasive / convincing", meaningId: "sangat meyakinkan", domain: "Argumen / Riset" },
  { word: "consequently", synonym: "therefore / as a result", meaningId: "oleh karena itu", domain: "Transisi Logika" },
  { word: "crucial", synonym: "vital / essential", meaningId: "sangat penting", domain: "Akademik Umum" },
  { word: "deplete", synonym: "exhaust / drain", meaningId: "menguras / menghabiskan", domain: "Sumber Daya / Biologi" },
  { word: "derive", synonym: "obtain / originate from", meaningId: "memperoleh / berasal dari", domain: "Sains / Sejarah" },
  { word: "disrupt", synonym: "interrupt / disturb", meaningId: "mengganggu / mengacaukan", domain: "Ekologi / Teknologi" },
  { word: "diverse", synonym: "varied / assorted", meaningId: "beragam", domain: "Biologi / Budaya" },
  { word: "emerge", synonym: "appear / arise", meaningId: "muncul / timbul", domain: "Sejarah / Sains" },
  { word: "enhance", synonym: "improve / boost", meaningId: "meningkatkan", domain: "Teknologi / Ekonomi" },
  { word: "eradicate", synonym: "eliminate / wipe out", meaningId: "memberantas tuntas", domain: "Kesehatan / Biologi" },
  { word: "fluctuate", synonym: "vary / shift", meaningId: "naik turun / berfluktuasi", domain: "Ekonomi / Iklim" },
  { word: "feasible", synonym: "workable / viable", meaningId: "layak dilakukan", domain: "Bisnis / Teknik" },
  { word: "inevitable", synonym: "unavoidable / certain", meaningId: "tak terhindarkan", domain: "Sejarah / Sosial" },
  { word: "intricate", synonym: "complex / detailed", meaningId: "rumit / terperinci", domain: "Seni / Biologi" },
  { word: "mitigate", synonym: "alleviate / reduce", meaningId: "mengurangi dampak", domain: "Lingkungan / Risiko" },
  { word: "negligible", synonym: "trivial / insignificant", meaningId: "dapat diabaikan / sangat kecil", domain: "Fisika / Statistik" },
  { word: "obsolete", synonym: "outdated / archaic", meaningId: "usang / ketinggalan zaman", domain: "Teknologi / Sejarah" },
  { word: "prevalent", synonym: "widespread / common", meaningId: "marak / umum terjadi", domain: "Medis / Sosial" },
  { word: "proliferate", synonym: "multiply / expand rapidly", meaningId: "berkembang biak pesat", domain: "Biologi / Teknologi" },
  { word: "scarce", synonym: "rare / limited", meaningId: "langka / terbatas", domain: "Ekonomi / Ekologi" },
  { word: "scrutinize", synonym: "examine closely / inspect", meaningId: "meneliti dengan saksama", domain: "Riset / Audit" },
  { word: "sustain", synonym: "maintain / support", meaningId: "menopang / mempertahankan", domain: "Lingkungan / Bisnis" },
  { word: "ubiquitous", synonym: "omnipresent / everywhere", meaningId: "ada di mana-mana", domain: "Teknologi / Budaya" },
];

export const TOEFL_PART_A_IDIOMS: EbookIdiomItem[] = [
  { idiom: "call off", meaning: "membatalkan", sampleSentence: "The department called off the seminar due to heavy rain." },
  { idiom: "put off", meaning: "menunda", sampleSentence: "Don't put off submitting your lab report until Friday." },
  { idiom: "out of the question", meaning: "mustahil / tidak mungkin diizinkan", sampleSentence: "Extending the deadline another week is out of the question." },
  { idiom: "see eye to eye", meaning: "sependapat / setuju sepenuhnya", sampleSentence: "Both advisors finally saw eye to eye on the thesis topic." },
  { idiom: "look into", meaning: "menyelidiki / memeriksa lebih lanjut", sampleSentence: "The technician promised to look into the microphone issue." },
  { idiom: "cut down on", meaning: "mengurangi konsumsi/pengeluaran", sampleSentence: "Students should cut down on caffeine before exam week." },
  { idiom: "get the hang of", meaning: "mulai mahir / terbiasa", sampleSentence: "Once you practice Part B, you'll get the hang of it." },
  { idiom: "be swamped with", meaning: "sangat sibuk / kewalahan", sampleSentence: "I'd love to join, but I'm swamped with midterm grading." },
  { idiom: "make ends meet", meaning: "mencukupi kebutuhan biaya", sampleSentence: "He took a library shift to help make ends meet." },
  { idiom: "on the tip of one's tongue", meaning: "hampir teringat namun lupa sesaat", sampleSentence: "The author's name is right on the tip of my tongue." },
  { idiom: "up in the air", meaning: "masih belum pasti", sampleSentence: "Our field trip schedule is still up in the air." },
  { idiom: "ring a bell", meaning: "terdengar familiar / pernah dengar", sampleSentence: "That theory rings a bell from last semester's lecture." },
];
