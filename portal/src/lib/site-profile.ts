export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  scoreSummary?: string;
  quote: string;
  verifiedLabel?: string;
}

export interface ToeflFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
  "https://digilearn.id";

export const SITE_PROFILE = {
  brandName: "PT. Digilearn Technology Indonesia",
  shortBrandName: "Digilearn",
  tagline: "Digital Learning, English Assessment & Web Technology",
  nonEtsDisclaimerText:
    "Sertifikat ini adalah hasil TOEFL Prediction (simulasi) dari PT. Digilearn Technology Indonesia, bukan sertifikat resmi ETS/IIEF. Penerimaan untuk keperluan tertentu bergantung pada kebijakan instansi tujuan.",
  targetAudienceLine:
    "untuk mahasiswa, pelamar kerja, dan persiapan sebelum mengikuti tes resmi.",
  // Data opsional perusahaan (kosongkan jika tidak ditampilkan)
  companyDetails: {
    officeAddress: "",
    legalEntityNumbers: "",
    picName: "",
  },
  // Placeholder data bisnis yang belum diisi pemilik usaha — jangan dikarang.
  placeholders: {
    officialDomainEmail:
      "[ISI: email resmi domain @digilearn.id, mis. halo@digilearn.id]",
    bankAccountOwner:
      "[ISI: nama pemilik rekening BCA sesuai buku tabungan]",
    paymentSlaHours:
      "[ISI: SLA verifikasi pembayaran maksimal, mis. maksimal ... jam]",
    adminServiceHours: "Setiap hari, 24 jam (Senin–Minggu)",
    tokenDeliveryChannel:
      "[ISI: kanal pengiriman token, mis. WhatsApp & Email terdaftar / menu Cek Pendaftaran]",
    examStartTiming:
      "[ISI: kapan peserta dapat mulai ujian setelah disetujui admin]",
    attemptGapPolicy:
      "[ISI: jeda minimal antara percobaan ke-1 dan ke-2, jika ada]",
    tokenExpiryPolicy:
      "[ISI: masa berlaku token akses ujian sejak diaktifkan admin]",
    sectionDurationDetail:
      "[ISI: batas waktu resmi per seksi jika ditetapkan terpisah di luar timer total 115 menit]",
    certificateTurnaround:
      "Langsung terbit secara real-time setelah ujian selesai (siap cetak/unduh PDF)",
    certificateValidity:
      "1 tahun sejak tanggal terbit (penggunaan bergantung pada kebijakan instansi tujuan)",
    deviceMinimums:
      "[ISI: spesifikasi minimum perangkat, versi browser, dan kecepatan internet yang disarankan]",
    refundReschedulePolicy:
      "[ISI: kebijakan refund, reschedule, dan penanganan gangguan teknis saat ujian berlangsung]",
    dataRetentionPolicy:
      "[ISI: lama masa penyimpanan/retensi data peserta dan kontak pengelola privasi]",
    sampleCertificateFile:
      "[ISI: file gambar/PDF contoh sertifikat dengan nama, nomor, dan skor yang disamarkan]",
    socialInstagram: "[ISI: URL akun Instagram resmi PT. Digilearn Technology Indonesia]",
    socialTiktok: "[ISI: URL akun TikTok resmi PT. Digilearn Technology Indonesia]",
    promoEndDate:
      "[ISI: tanggal akhir promo jika suatu saat promo harga coret diaktifkan]",
  },
  contact: {
    officialDomainEmail:
      process.env.NEXT_PUBLIC_OFFICIAL_EMAIL?.trim() ||
      "digilearntechnology@gmail.com",
    instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim() || "",
    tiktokUrl: process.env.NEXT_PUBLIC_TIKTOK_URL?.trim() || "",
  },
  sampleCertificate: {
    // Isi dengan path gambar di /images/... jika gambar contoh sertifikat yang disamarkan sudah tersedia.
    imagePath: process.env.NEXT_PUBLIC_SAMPLE_CERT_IMAGE?.trim() || "",
  },
  // Hanya tampilkan testimoni nyata bila data terisi; jangan pernah mengisi testimoni fiktif.
  testimonials: [] as TestimonialItem[],
  // Pembayaran manual + SLA (tanpa mengubah logika pembayaran existing)
  paymentFlowSteps: [
    {
      step: "01",
      title: "Isi Formulir Pendaftaran",
      desc: "Lengkapi data peserta di halaman /daftar untuk mendapatkan Kode Pendaftaran & Token Akses.",
    },
    {
      step: "02",
      title: "Transfer BCA atau QRIS",
      desc: "Lakukan pembayaran Rp 89.999 ke rekening BCA / QRIS yang tertera pada instruksi pembayaran.",
    },
    {
      step: "03",
      title: "Upload / Kirim Bukti Bayar",
      desc: "Kirim bukti transfer melalui halaman Cek Pendaftaran atau konfirmasi langsung ke WhatsApp Admin.",
    },
    {
      step: "04",
      title: "Verifikasi Manual Admin",
      desc: "Admin memverifikasi pembayaran maksimal [ISI: SLA verifikasi pembayaran] (layanan admin aktif setiap hari 24 jam).",
    },
    {
      step: "05",
      title: "Terima Akses & Mulai Ujian",
      desc: "Setelah status lunas, token akses dikonfirmasi melalui [ISI: email/WhatsApp] dan tes dapat dimulai [ISI: kapan peserta dapat mulai tes].",
    },
  ],
  // Detail terverifikasi dari portal/data/toefl-exams.json & portal/src/lib/constants.ts
  toeflSpecs: [
    {
      label: "Section 1 — Listening Comprehension",
      value: "50 Soal · [ISI: durasi khusus seksi Listening]",
    },
    {
      label: "Section 2 — Structure & Written Expression",
      value: "40 Soal · [ISI: durasi khusus seksi Structure]",
    },
    {
      label: "Section 3 — Reading Comprehension",
      value: "50 Soal · [ISI: durasi khusus seksi Reading]",
    },
    {
      label: "Total Soal & Timer Portal (Paket Final Test)",
      value: "140 Soal · Timer Portal 115 Menit (Simulasi Gratis: 15 Soal · 20 Menit)",
    },
    {
      label: "Rentang Skor & Konversi",
      value:
        "Skala 310–677 (rata-rata skor konversi Listening 31–68, Structure 31–68, Reading 31–67 dikali 10 dibagi 3)",
    },
    {
      label: "Kesempatan & Nilai Sertifikat",
      value:
        "2x kesempatan ujian dengan paket soal yang sama; nilai tertinggi otomatis masuk ke sertifikat PDF",
    },
    {
      label: "Jeda & Kedaluwarsa Token",
      value:
        "Jeda antarpercobaan: [ISI: jeda antarpercobaan] · Masa berlaku token: [ISI: kedaluwarsa token]",
    },
    {
      label: "Terbit & Masa Berlaku Sertifikat",
      value:
        "Terbit: Langsung secara real-time setelah ujian selesai · Masa berlaku: 1 tahun sejak tanggal terbit",
    },
  ],
};

export const TOEFL_FAQS: ToeflFaqItem[] = [
  {
    id: "jumlah-soal-durasi",
    question: "Berapa jumlah soal dan durasi tiap seksi di TOEFL Prediction?",
    answer:
      "Paket Final Test berbayar berisi 140 soal yang terdiri dari Listening Comprehension (50 soal), Structure & Written Expression (40 soal), dan Reading Comprehension (50 soal) dengan timer total portal 115 menit ([ISI: rincian durasi terpisah per seksi jika diberlakukan]). Tersedia juga Simulasi Gratis berisi 15 soal preview dengan durasi 20 menit.",
  },
  {
    id: "rentang-skor-konversi",
    question: "Bagaimana rentang skor 310–677 dan cara konversinya dihitung?",
    answer:
      "Setiap seksi dihitung jumlah jawaban benarnya lalu dikonversi ke tabel skor skala TOEFL ITP Prediction (Listening 31–68, Structure 31–68, Reading 31–67). Skor total pada rentang 310–677 diperoleh dari rumus: ((Skor Listening + Skor Structure + Skor Reading) × 10) / 3 yang dibulatkan ke bilangan bulat terdekat.",
  },
  {
    id: "dua-kali-kesempatan",
    question:
      "Bagaimana aturan 2x kesempatan ujian, jeda percobaan, dan masa berlaku token?",
    answer:
      "Setiap pendaftaran berbayar yang disetujui Admin mendapat kuota 2x kesempatan mengerjakan paket soal yang sama, dan sistem otomatis mengambil skor total tertinggi untuk sertifikat PDF Anda. Kebijakan jeda antarpercobaan: [ISI: jeda antarpercobaan]. Masa berlaku token akses ujian: [ISI: kedaluwarsa token].",
  },
  {
    id: "terbit-dan-berlaku-sertifikat",
    question:
      "Kapan sertifikat terbit setelah selesai tes dan berapa lama masa berlakunya?",
    answer:
      "Sertifikat langsung terbit secara real-time segera setelah Anda menyelesaikan tes dan menekan tombol selesai (siap dicetak/disimpan sebagai PDF). Masa berlaku sertifikat TOEFL Prediction adalah 1 tahun sejak tanggal terbit (penerimaan bergantung pada kebijakan instansi tujuan). Setiap sertifikat dilengkapi kode dan token verifikasi digital di digilearn.id/toefl#verifikasi.",
  },
  {
    id: "syarat-perangkat",
    question: "Apa syarat perangkat untuk mengikuti ujian online ini?",
    answer:
      "Anda memerlukan perangkat laptop/PC atau smartphone dengan browser modern, koneksi internet stabil, serta headset/earphone atau speaker yang jelas untuk seksi Listening. Syarat minimum perangkat & koneksi: [ISI: syarat minimum perangkat, browser, dan kecepatan internet].",
  },
  {
    id: "pembayaran-dan-aktivasi",
    question: "Bagaimana alur pembayaran manual dan berapa lama admin memverifikasi?",
    answer:
      "Alurnya: Daftar di /daftar → Transfer Rp 89.999 via BCA atau QRIS → Upload/kirim bukti pembayaran → Verifikasi admin maksimal [ISI: SLA jam verifikasi] (layanan admin aktif 24 jam setiap hari) → Token dikirim/diaktifkan melalui [ISI: email/WhatsApp] → Tes dapat dimulai [ISI: kapan tes bisa dimulai].",
  },
  {
    id: "refund-reschedule-teknis",
    question:
      "Bagaimana kebijakan refund, reschedule, atau jika terjadi gangguan teknis saat tes?",
    answer:
      "Kebijakan pengembalian dana (refund), penjadwalan ulang (reschedule), dan penanganan gangguan teknis saat ujian: [ISI: kebijakan refund, reschedule, dan gangguan teknis]. Anda dapat menghubungi WhatsApp Admin jika mengalami kendala akses.",
  },
  {
    id: "cpns-bumn-beasiswa",
    question:
      "Apakah sertifikat ini bisa dipakai untuk CPNS, BUMN, atau pendaftaran beasiswa?",
    answer:
      "Kami menjawab secara jujur: sertifikat ini adalah sertifikat TOEFL Prediction (simulasi) dari PT. Digilearn Technology Indonesia, BUKAN sertifikat resmi ETS/IIEF. Sertifikat ini umumnya berfungsi sebagai asesmen persiapan atau syarat pendukung internal bila diperbolehkan. Penerimaan untuk keperluan tertentu sepenuhnya bergantung pada kebijakan instansi tujuan, sehingga peserta wajib memeriksa persyaratan resmi instansi/panitia sebelum mendaftar.",
  },
];
