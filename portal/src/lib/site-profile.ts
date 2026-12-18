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
  // Konfigurasi profil bisnis & kebijakan layanan
  placeholders: {
    officialDomainEmail: "digilearntechnology@gmail.com",
    bankAccountOwner: "Muhammad Fazly Qusyairy",
    paymentSlaHours: "maksimal 1×24 jam (rata-rata diverifikasi dalam 15–60 menit)",
    adminServiceHours: "Setiap hari, 24 jam (Senin–Minggu)",
    tokenDeliveryChannel: "WhatsApp Admin & halaman Cek Pendaftaran",
    examStartTiming: "segera setelah status pembayaran disetujui Admin",
    attemptGapPolicy:
      "Tidak ada jeda wajib (dapat langsung mengerjakan percobaan ke-2 setelah selesai atau sesuai jadwal Anda)",
    tokenExpiryPolicy:
      "Berlaku hingga kuota 2x kesempatan ujian selesai digunakan",
    sectionDurationDetail:
      "Listening 40 menit, Structure 30 menit, Reading 60 menit (total 130 menit / 2 jam 10 menit)",
    certificateTurnaround:
      "Langsung terbit secara real-time setelah ujian selesai (siap cetak/unduh PDF)",
    certificateValidity:
      "1 tahun sejak tanggal terbit (penggunaan bergantung pada kebijakan instansi tujuan)",
    deviceMinimums:
      "Laptop/PC atau Smartphone dengan browser versi terbaru (Chrome, Edge, atau Safari), koneksi internet stabil minimal 2 Mbps, dan headset/speaker yang jelas untuk seksi Listening.",
    refundReschedulePolicy:
      "Pembayaran yang telah diverifikasi tidak dapat di-refund kecuali terdapat gangguan sistem dari pihak penyelenggara. Reschedule atau reset sesi akibat kendala teknis mendadak dapat dibantu maksimal 1x melalui konfirmasi WhatsApp Admin.",
    dataRetentionPolicy:
      "Data pendaftaran dan hasil ujian disimpan selama portal aktif untuk keperluan verifikasi keaslian sertifikat, dan dapat diajukan pembaruan atau penghapusan melalui kontak Admin.",
    sampleCertificateFile: "/images/sample-certificate-masked.jpg",
    socialInstagram: "",
    socialTiktok: "",
    promoEndDate: "",
  },
  contact: {
    officialDomainEmail:
      process.env.NEXT_PUBLIC_OFFICIAL_EMAIL?.trim() ||
      "digilearntechnology@gmail.com",
    instagramUrl:
      process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim() ||
      "https://instagram.com/digilearntech.id",
    tiktokUrl: process.env.NEXT_PUBLIC_TIKTOK_URL?.trim() || "",
  },
  sampleCertificate: {
    imagePath:
      process.env.NEXT_PUBLIC_SAMPLE_CERT_IMAGE?.trim() ||
      "/images/sample-certificate-masked.jpg",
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
      title: "Transfer Bank BCA / Admin",
      desc: "Lakukan pembayaran Rp 89.999 melalui Transfer Bank BCA sesuai nomor rekening tujuan (QRIS BCA dalam proses pengajuan).",
    },
    {
      step: "03",
      title: "Lampirkan Bukti Transfer",
      desc: "Kirim bukti transfer melalui WhatsApp Admin (atau catat referensi bayar di halaman Cek Pendaftaran).",
    },
    {
      step: "04",
      title: "Verifikasi Manual Admin",
      desc: "Admin memverifikasi pembayaran maksimal 1×24 jam (rata-rata 15–60 menit; layanan aktif 24 jam setiap hari).",
    },
    {
      step: "05",
      title: "Terima Akses & Mulai Ujian",
      desc: "Token akses dikonfirmasi melalui WhatsApp Admin & halaman Cek Pendaftaran, lalu tes dapat langsung dimulai.",
    },
  ],
  // Detail terverifikasi dari paket soal + standar durasi 3 seksi (2 jam 10 menit)
  toeflSpecs: [
    {
      label: "Section 1 — Listening Comprehension",
      value: "50 Soal · 40 Menit",
    },
    {
      label: "Section 2 — Structure & Written Expression",
      value: "40 Soal · 30 Menit",
    },
    {
      label: "Section 3 — Reading Comprehension",
      value: "50 Soal · 60 Menit",
    },
    {
      label: "Total Soal & Durasi (Paket Final Test)",
      value:
        "140 Soal · Total 130 Menit / 2 Jam 10 Menit (Simulasi Gratis: 15 Soal · 20 Menit)",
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
        "Jeda antarpercobaan: Tidak ada jeda wajib (bisa langsung uji coba ke-2) · Masa berlaku token: Hingga kuota 2x kesempatan selesai digunakan",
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
      "Paket Final Test berbayar berisi 140 soal dengan total durasi 130 menit (2 jam 10 menit): Listening Comprehension 50 soal (40 menit), Structure & Written Expression 40 soal (30 menit), dan Reading Comprehension 50 soal (60 menit). Tersedia juga Simulasi Gratis berisi 15 soal preview dengan durasi 20 menit.",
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
      "Setiap pendaftaran berbayar yang disetujui Admin mendapat kuota 2x kesempatan mengerjakan paket soal yang sama, dan sistem otomatis mengambil skor total tertinggi untuk sertifikat PDF Anda. Tidak ada jeda wajib antara percobaan ke-1 dan ke-2, dan token aktif digunakan hingga kuota 2x kesempatan selesai dipakai.",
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
      "Gunakan laptop/PC atau smartphone dengan browser versi terbaru (Chrome, Edge, atau Safari), koneksi internet stabil minimal 2 Mbps, serta headset/earphone atau speaker yang jelas untuk seksi Listening.",
  },
  {
    id: "pembayaran-dan-aktivasi",
    question: "Bagaimana alur pembayaran manual dan berapa lama admin memverifikasi?",
    answer:
      "Alurnya: Daftar di /daftar (atau langsung via WhatsApp Admin) → Transfer Rp 89.999 ke rekening BCA (catatan: QRIS BCA masih dalam proses pengajuan merchant) → Lampirkan bukti transfer ke WhatsApp Admin → Verifikasi admin maksimal 1×24 jam (rata-rata 15–60 menit; layanan admin aktif 24 jam setiap hari) → Token dikonfirmasi lewat WhatsApp Admin & halaman Cek Pendaftaran → Tes dapat segera dimulai setelah status disetujui.",
  },
  {
    id: "refund-reschedule-teknis",
    question:
      "Bagaimana kebijakan refund, reschedule, atau jika terjadi gangguan teknis saat tes?",
    answer:
      "Pembayaran yang telah diverifikasi tidak dapat di-refund kecuali terdapat gangguan sistem dari pihak penyelenggara. Apabila terjadi kendala teknis atau gangguan jaringan mendadak saat tes berlangsung, peserta dapat menghubungi WhatsApp Admin untuk bantuan reschedule atau reset sesi (maksimal 1x).",
  },
  {
    id: "cpns-bumn-beasiswa",
    question:
      "Apakah sertifikat ini bisa dipakai untuk CPNS, BUMN, atau pendaftaran beasiswa?",
    answer:
      "Kami menjawab secara jujur: sertifikat ini adalah sertifikat TOEFL Prediction (simulasi) dari PT. Digilearn Technology Indonesia, BUKAN sertifikat resmi ETS/IIEF. Sertifikat ini umumnya berfungsi sebagai asesmen persiapan atau syarat pendukung internal bila diperbolehkan. Penerimaan untuk keperluan tertentu sepenuhnya bergantung pada kebijakan instansi tujuan, sehingga peserta wajib memeriksa persyaratan resmi instansi/panitia sebelum mendaftar.",
  },
];
