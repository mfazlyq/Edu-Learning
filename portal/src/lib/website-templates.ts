export type WebsiteCategoryMockupVariant =
  | "landing-promo"
  | "company-profile"
  | "school-portal"
  | "lms-elearning"
  | "umkm-business"
  | "ecommerce-store"
  | "simple-sisfo"
  | "personal-portfolio"
  | "restaurant-culinary"
  | "property-realestate"
  | "clinic-health"
  | "travel-hotel-event";

export interface WebsiteCategoryItem {
  id: string;
  order: number;
  slide: 1 | 2;
  name: string;
  targetAudience: string;
  summary: string;
  coreFeatures: string[];
  mockupVariant: WebsiteCategoryMockupVariant;
  accentTag: string;
  sampleDomain: string;
  paletteSwatches: { label: string; hex: string }[];
  caseStudy: {
    problem: string;
    solution: string;
  };
  fullPageSpec: {
    brandLabel: string;
    navLinks: string[];
    heroBadge: string;
    heroHeadline: string;
    heroSubtext: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    sectionTitle: string;
    sectionSubtitle: string;
    cards: { tag: string; title: string; detail: string; actionLabel: string }[];
    lowerHighlightTitle: string;
    lowerHighlightText: string;
    footerNote: string;
  };
  relatedIds: string[];
}

export interface WebsitePackageItem {
  id: string;
  name: string;
  badge: string;
  description: string;
  highlighted?: boolean;
  features: string[];
  priceDisplay: string;
}

export const DIGILEARN_ADMIN_WHATSAPP = "6281291284040";

export function resolvePembuatanWebsiteWhatsapp(
  settingNumber?: string | null
): string {
  const digits = (settingNumber || "").replace(/\D/g, "");
  if (!digits || digits === "6280000000000" || digits === "080000000000") {
    return DIGILEARN_ADMIN_WHATSAPP;
  }
  return digits;
}

/**
 * 12 kategori Pembuatan Website dalam 2 slide carousel (6 + 6).
 * Tiap kategori punya desain karakter visual unik, palet warna, studi kasus mini,
 * serta spesifikasi preview satu halaman utuh (Hero -> Footer) tanpa angka/testimoni fiktif.
 */
export const WEBSITE_CATEGORIES: WebsiteCategoryItem[] = [
  // SLIDE 1 (1–6)
  {
    id: "landing-page-promosi",
    order: 1,
    slide: 1,
    name: "Landing Page Promosi",
    targetAudience: "Kampanye produk, event webinar, & peluncuran program baru",
    summary:
      "Satu halaman fokus mengarahkan pengunjung iklan atau media sosial langsung menghubungi admin.",
    coreFeatures: [
      "Headline penawaran jelas sejak layar pertama",
      "Alur masalah → solusi + daftar manfaat program",
      "Tombol CTA langsung terhubung ke WhatsApp admin",
    ],
    mockupVariant: "landing-promo",
    accentTag: "Fokus Konversi",
    sampleDomain: "kelasku.id",
    paletteSwatches: [
      { label: "Indigo", hex: "#4F46E5" },
      { label: "Navy", hex: "#1E1B4B" },
      { label: "Amber", hex: "#F59E0B" },
      { label: "Lavender", hex: "#EEF2FF" },
    ],
    caseStudy: {
      problem:
        "Traffic iklan atau klik link bio sering keluar lagi karena mendarat di halaman yang membingungkan dan terlalu banyak menu pengalih perhatian.",
      solution:
        "Menyusun alur baca linear 1 halaman ala KelasKu: hero dua kolom + bukti visual, 3 pilar keunggulan, masalah → solusi, accordion kurikulum 4 modul, profil mentor, paket jelas, testimoni contoh, FAQ, serta tombol aksi responsif.",
    },
    fullPageSpec: {
      brandLabel: "KelasKu",
      navLinks: ["Program", "Mentor", "Testimoni", "Harga", "FAQ"],
      heroBadge: "Batch Baru Dibuka",
      heroHeadline: "Kuasai Skill Baru, Naik Level Kariermu",
      heroSubtext:
        "Belajar online dengan mentor praktisi, kurikulum terstruktur, dan sertifikat kelulusan — dirancang dari nol sampai siap kerja dalam 12 minggu.",
      heroPrimaryCta: "Ambil Kursi Saya",
      heroSecondaryCta: "Lihat Kurikulum",
      sectionTitle: "Kenapa Belajar di KelasKu Terasa Terarah?",
      sectionSubtitle:
        "Desain satu halaman contoh yang menggabungkan kejelasan manfaat, struktur modul, profil mentor, dan aksi daftar.",
      cards: [
        {
          tag: "Pilar 01",
          title: "Mentor Berpengalaman",
          detail:
            "Belajar langsung dari praktisi aktif dengan panduan langkah demi langkah.",
          actionLabel: "Lihat Profil Mentor",
        },
        {
          tag: "Pilar 02",
          title: "Belajar Fleksibel",
          detail:
            "Akses materi video dan latihan kapan saja lewat laptop maupun HP.",
          actionLabel: "Lihat Kurikulum",
        },
        {
          tag: "Pilar 03",
          title: "Sertifikat & Komunitas",
          detail:
            "Dapatkan sertifikat kelulusan dan ruang diskusi alumni untuk konsultasi.",
          actionLabel: "Lihat Paket",
        },
      ],
      lowerHighlightTitle: "Alur Konversi Satu Halaman Lengkap",
      lowerHighlightText:
        "Lengkap dengan accordion 4 modul kurikulum, paket tanpa harga coret/timer palsu, FAQ interaktif, dan CTA lengket di layar HP.",
      footerNote: "Contoh tata letak Landing Page Promosi — DigiLearn Web Studio",
    },
    relatedIds: ["company-profile", "website-umkm-bisnis", "toko-online-ecommerce"],
  },
  {
    id: "company-profile",
    order: 2,
    slide: 1,
    name: "Company Profile",
    targetAudience: "Perusahaan (PT/CV), konsultan, kontraktor, & kantor jasa",
    summary:
      "Menampilkan identitas resmi perusahaan, layanan utama, dan kontak bisnis secara meyakinkan.",
    coreFeatures: [
      "Profil perusahaan, visi-misi, & daftar layanan",
      "Peta lokasi Google Maps & informasi legalitas usaha",
      "Formulir/tombol permintaan penawaran B2B via WA",
    ],
    mockupVariant: "company-profile",
    accentTag: "Profil Resmi",
    sampleDomain: "www.nusantarakarya.co.id",
    paletteSwatches: [
      { label: "Primary Navy", hex: "#0A1931" },
      { label: "Teal Accent", hex: "#0E9A8B" },
      { label: "Light Teal", hex: "#E6F4F2" },
      { label: "Slate Gray", hex: "#5A6B84" },
    ],
    caseStudy: {
      problem:
        "Klien B2B dan mitra kerja sering meragukan kredibilitas perusahaan yang hanya mengandalkan dokumen PDF statis tanpa alamat domain resmi.",
      solution:
        "Tata letak korporat B2B ala Nusantara Karya Group: hero gedung & tim meeting, strip statistik 4 kolom, 3 layanan inti interaktif, proyek pilihan dengan foto, legalitas NIB/ISO contoh, form penawaran B2B, serta peta lokasi.",
    },
    fullPageSpec: {
      brandLabel: "Nusantara Karya Group",
      navLinks: ["Beranda", "Tentang Kami", "Layanan", "Proyek", "Karier", "Kontak"],
      heroBadge: "Perusahaan Indonesia • Sejak 2009",
      heroHeadline: "Membangun Kepercayaan, Menggerakkan Industri Indonesia",
      heroSubtext:
        "Perusahaan holding bisnis Indonesia dengan solusi terintegrasi di bidang konstruksi, logistik, dan konsultan bisnis.",
      heroPrimaryCta: "Lihat Layanan",
      heroSecondaryCta: "Profil Perusahaan",
      sectionTitle: "Layanan Kami",
      sectionSubtitle:
        "Solusi komprehensif untuk kebutuhan konstruksi, logistik rantai pasok, dan pendampingan bisnis Anda.",
      cards: [
        {
          tag: "Divisi 01",
          title: "Konstruksi",
          detail:
            "Pembangunan gedung, infrastruktur, dan fasilitas industri berstandar tinggi dan tepat waktu.",
          actionLabel: "Selengkapnya",
        },
        {
          tag: "Divisi 02",
          title: "Logistik",
          detail:
            "Layanan distribusi, pergudangan, dan manajemen rantai pasok yang efisien di Indonesia.",
          actionLabel: "Selengkapnya",
        },
        {
          tag: "Divisi 03",
          title: "Konsultan Bisnis",
          detail:
            "Pendampingan strategi, riset pasar, dan transformasi bisnis yang berkelanjutan.",
          actionLabel: "Selengkapnya",
        },
      ],
      lowerHighlightTitle: "Diskusikan Kebutuhan Perusahaan Anda",
      lowerHighlightText:
        "Dilengkapi formulir permintaan penawaran B2B, informasi legalitas NIB/sertifikasi contoh, alamat kantor, serta peta lokasi.",
      footerNote: "Contoh tata letak Company Profile — DigiLearn Web Studio",
    },
    relatedIds: ["landing-page-promosi", "website-sekolah-lembaga", "sistem-informasi-sederhana"],
  },
  {
    id: "website-sekolah-lembaga",
    order: 3,
    slide: 1,
    name: "Website Sekolah / Lembaga",
    targetAudience: "Sekolah, madrasah, pesantren, bimbel, & lembaga kursus",
    summary:
      "Pusat informasi resmi bagi orang tua dan calon siswa mengenai program belajar serta pendaftaran.",
    coreFeatures: [
      "Halaman info PPDB / pendaftaran batch baru",
      "Daftar program kelas, jadwal, & profil pengajar",
      "Ruang pengumuman, artikel, & kontak sekretariat",
    ],
    mockupVariant: "school-portal",
    accentTag: "Edukasi Resmi",
    sampleDomain: "www.smacendekiabangsa.sch.id",
    paletteSwatches: [
      { label: "Emerald", hex: "#0B7A4B" },
      { label: "Green Cerah", hex: "#16A34A" },
      { label: "Sunny Yellow", hex: "#FACC15" },
      { label: "Navy Gelap", hex: "#0F2A3D" },
    ],
    caseStudy: {
      problem:
        "Orang tua calon siswa kerap menanyakan hal yang sama berulang kali lewat chat mengenai syarat PPDB, jadwal kelas, dan lokasi sekolah.",
      solution:
        "Desain sekolah cerah ala SMA Cendekia Bangsa: pita pengumuman PPDB teratas, hero foto siswa + akreditasi & prestasi contoh, program unggulan, sambutan kepala sekolah, galeri fasilitas, berita, alur PPDB 3 langkah, dan bottom nav mobile.",
    },
    fullPageSpec: {
      brandLabel: "SMA Cendekia Bangsa",
      navLinks: ["Beranda", "Profil", "Akademik", "Program", "Prestasi", "Berita", "Kontak"],
      heroBadge: "SMA Unggulan • Akreditasi A",
      heroHeadline: "Tumbuh Cerdas, Berkarakter, Siap Masa Depan",
      heroSubtext:
        "Membentuk generasi unggul dalam ilmu, akhlak, dan kepemimpinan melalui pembelajaran berkualitas serta lingkungan inspiratif.",
      heroPrimaryCta: "Info PPDB",
      heroSecondaryCta: "Lihat Program",
      sectionTitle: "Program Unggulan Sekolah",
      sectionSubtitle:
        "Orang tua dapat mempelajari jalur akademik, kegiatan ekstrakurikuler, serta informasi beasiswa prestasi.",
      cards: [
        {
          tag: "Akademik",
          title: "Program Akademik",
          detail:
            "Kurikulum Merdeka, pembelajaran inovatif berbasis proyek, dan pendampingan intensif.",
          actionLabel: "Pelajari",
        },
        {
          tag: "Kesiswaan",
          title: "Ekstrakurikuler",
          detail:
            "Pilihan olahraga, seni, sains, robotika, jurnalistik, hingga kepemimpinan siswa.",
          actionLabel: "Lihat Semua",
        },
        {
          tag: "Beasiswa",
          title: "Beasiswa Prestasi",
          detail:
            "Dukungan beasiswa bagi siswa berprestasi akademik maupun non-akademik.",
          actionLabel: "Info Beasiswa",
        },
      ],
      lowerHighlightTitle: "Alur PPDB 3 Langkah & Layanan Orang Tua",
      lowerHighlightText:
        "Menyajikan gelombang pendaftaran, syarat berkas, sambutan kepala sekolah, fasilitas kampus, berita sekolah, dan bottom navigation di HP.",
      footerNote: "Contoh tata letak Website Sekolah / Lembaga — DigiLearn Web Studio",
    },
    relatedIds: ["lms-elearning", "company-profile", "sistem-informasi-sederhana"],
  },
  {
    id: "lms-elearning",
    order: 4,
    slide: 1,
    name: "LMS / E-Learning",
    targetAudience: "Lembaga pelatihan, kursus online, & kampus/sekolah digital",
    summary:
      "Portal belajar terstruktur dengan akses materi, kuis atau ujian online, dan sertifikat digital.",
    coreFeatures: [
      "Akses materi modul, video, & tugas peserta",
      "Sistem tes/kuis online beserta rekap skor",
      "Manajemen akun peserta & verifikasi sertifikat",
    ],
    mockupVariant: "lms-elearning",
    accentTag: "Ceria & Interaktif",
    sampleDomain: "kelaspintar.id",
    paletteSwatches: [
      { label: "Deep Blue", hex: "#1B2A4E" },
      { label: "Coral Orange", hex: "#FF6B4A" },
      { label: "Warm Cream", hex: "#FFF6EC" },
      { label: "Sunny Yellow", hex: "#FFC94D" },
      { label: "Sky Blue", hex: "#7AC8F5" },
    ],
    caseStudy: {
      problem:
        "Banyak platform e-learning terasa kaku dan terlalu teknis sehingga calon peserta ragu memulai kelas pertama mereka.",
      solution:
        "Konsep landing page & pratinjau LMS ceria ala KelasPintar: warna krem hangat & coral oranye, ilustrasi siswa belajar, kartu pencapaian melayang (sertifikat, streak, XP), pratinjau dashboard mini 'Halo, Aira!', katalog kursus populer bergaya chunky ramah pemula, filter kategori, profil mentor contoh, serta bottom nav 4-tab di mobile.",
    },
    fullPageSpec: {
      brandLabel: "KelasPintar",
      navLinks: ["Kursus", "Mentor", "Harga", "Tentang", "Mulai Gratis"],
      heroBadge: "Platform Belajar #1 untuk Generasi Muda",
      heroHeadline: "Belajar Skill Baru Jadi Semudah Bermain",
      heroSubtext:
        "Desain platform kursus online yang menggabungkan landing page persuasif dan pratinjau dashboard belajar di dalam satu tampilan ramah pemula.",
      heroPrimaryCta: "Coba Kelas Gratis",
      heroSecondaryCta: "Lihat Katalog",
      sectionTitle: "Pratinjau Dashboard Mini & Kursus Populer",
      sectionSubtitle:
        "Menampilkan progres modul interaktif, streak harian, poin XP, serta kartu kursus berilustrasi dengan badge Bestseller, Favorit, dan Baru.",
      cards: [
        {
          tag: "Bestseller · Produktivitas",
          title: "Excel dari Nol",
          detail: "12 modul • 4,5 jam bersama Rina Wijaya, S.Kom. — Rp99rb (Contoh tampilan).",
          actionLabel: "Lihat Kelas",
        },
        {
          tag: "Favorit · Bahasa",
          title: "Bahasa Inggris Percakapan",
          detail: "18 modul • 6 jam bersama Andi Pratama, M.Pd. — Rp149rb (Contoh tampilan).",
          actionLabel: "Lihat Kelas",
        },
        {
          tag: "Baru · Desain",
          title: "Desain Canva untuk UMKM",
          detail: "10 modul • 3,5 jam bersama Sari Larasati — Rp79rb (Contoh tampilan).",
          actionLabel: "Lihat Kelas",
        },
      ],
      lowerHighlightTitle: "Mobile App View dengan CTA Lengket & Navigasi 4 Tab",
      lowerHighlightText:
        "Di layar HP, pengunjung langsung melihat headline bertumpuk, ilustrasi siswa, daftar kursus populer, tombol Mulai Gratis lengket, serta bottom navigation.",
      footerNote: "Contoh tata letak LMS / E-Learning — DigiLearn Web Studio",
    },
    relatedIds: ["website-sekolah-lembaga", "sistem-informasi-sederhana", "landing-page-promosi"],
  },
  {
    id: "website-umkm-bisnis",
    order: 5,
    slide: 1,
    name: "Website UMKM & Bisnis",
    targetAudience: "Usaha lokal, jasa servis, studio kreatif, & distributor",
    summary:
      "Memudahkan pelanggan menemukan jenis usaha Anda di Google tanpa bergantung hanya pada media sosial.",
    coreFeatures: [
      "Etalase jasa atau produk unggulan yang rapi",
      "Panduan cara pemesanan & jam operasional toko",
      "Link bio-ready nyaman dibuka dari Instagram/TikTok",
    ],
    mockupVariant: "umkm-business",
    accentTag: "Bisnis Lokal",
    sampleDomain: "kopisenjanusantara.id",
    paletteSwatches: [
      { label: "Terracotta", hex: "#C75B2B" },
      { label: "Deep Brown", hex: "#3B2314" },
      { label: "Caramel", hex: "#D89A6A" },
      { label: "Cream Hangat", hex: "#FFF6EC" },
    ],
    caseStudy: {
      problem:
        "Postingan produk dan info jasa di Instagram/TikTok mudah tenggelam oleh unggahan baru sehingga calon pembeli harus scroll lama.",
      solution:
        "Website UMKM hangat ala Kopi Senja Nusantara: hero barista & rating/jam buka contoh, 3 kartu produk berfoto + tombol tambah pesan, daftar menu lengkap, cerita merek, 4 pilar keunggulan, lokasi Maps, serta tombol hijau WhatsApp lengket di layar HP.",
    },
    fullPageSpec: {
      brandLabel: "Kopi Senja Nusantara",
      navLinks: ["Beranda", "Menu", "Biji Kopi", "Tentang Kami", "Lokasi"],
      heroBadge: "Roastery & Coffee Shop",
      heroHeadline: "Kopi Lokal Pilihan, Disangrai Segar Setiap Hari",
      heroSubtext:
        "Nikmati cita rasa kopi terbaik dari petani Nusantara. Dipanggang dalam batch kecil dan diseduh hangat setiap hari.",
      heroPrimaryCta: "Lihat Menu",
      heroSecondaryCta: "Kunjungi Kedai",
      sectionTitle: "Produk Unggulan Kedai",
      sectionSubtitle:
        "Pelanggan dapat melihat produk kopi, paket oleh-oleh, dan langsung memesan via WhatsApp.",
      cards: [
        {
          tag: "Biji Kopi",
          title: "Biji Kopi Arabika Gayo",
          detail: "Notes: Cokelat, Karamel, Rempah · Contoh harga Rp85.000.",
          actionLabel: "Tambah Pesanan",
        },
        {
          tag: "Minuman",
          title: "Kopi Susu Senja",
          detail: "Espresso, susu segar, gula aren · Contoh harga Rp18.000.",
          actionLabel: "Tambah Pesanan",
        },
        {
          tag: "Paket Hadiah",
          title: "Paket Oleh-Oleh Kopi",
          detail: "3 varian 100g + kemasan kraft · Contoh harga Rp120.000.",
          actionLabel: "Tambah Pesanan",
        },
      ],
      lowerHighlightTitle: "Pesan Mudah via WhatsApp & Info Lokasi Kedai",
      lowerHighlightText:
        "Lengkap dengan daftar menu favorit, jam buka harian, pin peta lokasi, serta tombol hijau WhatsApp lengket di HP.",
      footerNote: "Contoh tata letak Website UMKM & Bisnis — DigiLearn Web Studio",
    },
    relatedIds: ["toko-online-ecommerce", "restoran-kuliner", "landing-page-promosi"],
  },
  {
    id: "toko-online-ecommerce",
    order: 6,
    slide: 1,
    name: "Toko Online / E-Commerce",
    targetAudience: "Brand fashion, skincare, hampers, & toko ritel produk fisik",
    summary:
      "Katalog produk terorganisir lengkap kategori, variasi produk, dan alur checkout langsung ke admin/sistem.",
    coreFeatures: [
      "Grid katalog dengan filter kategori & pencarian",
      "Halaman detail produk, varian ukuran/warna, & stok",
      "Tombol order cepat ke WhatsApp atau keranjang belanja",
    ],
    mockupVariant: "ecommerce-store",
    accentTag: "Katalog Produk",
    sampleDomain: "www.arunastyle.id",
    paletteSwatches: [
      { label: "Elegant Black", hex: "#111111" },
      { label: "Soft Rose", hex: "#F2C6C2" },
      { label: "Rose Pink", hex: "#E8A9A6" },
      { label: "Warm Beige", hex: "#F5EDE8" },
    ],
    caseStudy: {
      problem:
        "Pelanggan kesulitan mencari stok ukuran/warna atau membandingkan varian produk ketika hanya melihat foto di status chat.",
      solution:
        "Etalase toko online premium ala Aruna Style: bar gratis ongkir, hero fashion + rating contoh, chip filter kategori, grid 4 produk berfoto + diskon/harga coret contoh + favorit & keranjang interaktif, banner promo flash sale contoh, dan bottom nav 5 tab di HP.",
    },
    fullPageSpec: {
      brandLabel: "Aruna Style",
      navLinks: ["Wanita", "Pria", "Aksesoris", "Sale"],
      heroBadge: "New Season • 2025",
      heroHeadline: "Koleksi Terbaru, Tampil Percaya Diri Setiap Hari",
      heroSubtext:
        "Temukan koleksi modest fashion terbaru dengan bahan premium dan desain elegan untuk setiap momenmu.",
      heroPrimaryCta: "Belanja Sekarang",
      heroSecondaryCta: "Lihat Koleksi Sale",
      sectionTitle: "Produk Pilihan Toko",
      sectionSubtitle:
        "Pembeli dapat mencari produk, menyaring kategori, menyimpan wishlist favorit, dan menambahkan ke keranjang.",
      cards: [
        {
          tag: "Wanita • -28%",
          title: "Blouse Satin Premium",
          detail: "Contoh harga Rp189.000 (sebelumnya Rp259.000).",
          actionLabel: "Tambah ke Keranjang",
        },
        {
          tag: "Aksesoris • -30%",
          title: "Tas Kulit Sintetis",
          detail: "Contoh harga Rp249.000 (sebelumnya Rp359.000).",
          actionLabel: "Tambah ke Keranjang",
        },
        {
          tag: "Sepatu • -20%",
          title: "Sepatu Sneakers Putih",
          detail: "Contoh harga Rp329.000 (sebelumnya Rp409.000).",
          actionLabel: "Tambah ke Keranjang",
        },
      ],
      lowerHighlightTitle: "Flash Sale Contoh, Newsletter & Footer Lengkap",
      lowerHighlightText:
        "Dilengkapi panduan pembayaran, pengiriman, retur, serta tombol keranjang melayang di bottom bar layar HP.",
      footerNote: "Contoh tata letak Toko Online / E-Commerce — DigiLearn Web Studio",
    },
    relatedIds: ["website-umkm-bisnis", "restoran-kuliner", "landing-page-promosi"],
  },

  // SLIDE 2 (7–12)
  {
    id: "sistem-informasi-sederhana",
    order: 7,
    slide: 2,
    name: "Sistem Informasi Sederhana",
    targetAudience: "Tim operasional, klinik, lembaga kursus, & unit usaha internal",
    summary:
      "Aplikasi web ringan untuk merapikan pendaftaran, pencatatan transaksi, atau rekap laporan admin.",
    coreFeatures: [
      "Login admin & pembagian akses sesuai peran",
      "Form input data tervalidasi & tabel rekap status",
      "Ekspor laporan / verifikasi kode unik peserta",
    ],
    mockupVariant: "simple-sisfo",
    accentTag: "Enterprise Maroon",
    sampleDomain: "satu.satusistem.co.id/dashboard",
    paletteSwatches: [
      { label: "Maroon Utama", hex: "#6B0F1A" },
      { label: "Burgundy Aksen", hex: "#8B1E2F" },
      { label: "Ivory Canvas", hex: "#FAF6EF" },
      { label: "Gold Tipis", hex: "#C9A86A" },
      { label: "Charcoal", hex: "#2B2B2E" },
    ],
    caseStudy: {
      problem:
        "Rekap data karyawan, realisasi anggaran proyek, absensi harian, dan antrian persetujuan dokumen masih tersebar di banyak file terpisah sehingga lambat ditinjau manajemen.",
      solution:
        "Dashboard enterprise elegan bernuansa Maroon-Ivory ala SatuSistem: sidebar lengkap (Dashboard, Karyawan, Keuangan, Proyek, Dokumen, Laporan, Pengaturan), 4 kartu KPI terukur (248 Karyawan, 36 Proyek, 68% Anggaran, 14 Dokumen), grafik realisasi anggaran maroon vs target, donut kehadiran 94%, progres proyek, serta antrian persetujuan interaktif.",
    },
    fullPageSpec: {
      brandLabel: "SatuSistem",
      navLinks: ["Dashboard", "Karyawan", "Keuangan", "Proyek", "Dokumen"],
      heroBadge: "Enterprise Information System",
      heroHeadline: "Ringkasan Operasional Perusahaan dalam Satu Dashboard Maroon Terpadu",
      heroSubtext:
        "Pantau karyawan, realisasi anggaran, progres proyek lintas divisi, dan persetujuan dokumen contoh dalam satu sistem web terpusat.",
      heroPrimaryCta: "Diskusi Alur Sistem",
      heroSecondaryCta: "Lihat Contoh Modul",
      sectionTitle: "Modul Utama SatuSistem",
      sectionSubtitle:
        "Dilengkapi KPI operasional, grafik realisasi anggaran vs target, donat kehadiran 94%, progres proyek, dan antrian persetujuan interaktif.",
      cards: [
        {
          tag: "KPI & Anggaran",
          title: "Realisasi Anggaran & Kehadiran 94%",
          detail: "Visualisasi realisasi Rp 4,76 M vs target dan rincian 248 karyawan (Contoh tampilan).",
          actionLabel: "Lihat Grafik",
        },
        {
          tag: "Progres Proyek",
          title: "Revitalisasi Gudang & Ekspansi",
          detail: "Pelacakan persentase progres tiap divisi dengan bar maroon terukur.",
          actionLabel: "Lihat Proyek",
        },
        {
          tag: "Persetujuan",
          title: "Antrian Persetujuan Dokumen",
          detail: "Badge Disetujui, Menunggu, dan Perlu Ditinjau untuk cuti, keuangan, dan kontrak.",
          actionLabel: "Tinjau Antrian",
        },
      ],
      lowerHighlightTitle: "Navigasi Mobile Header Maroon & 5 Tab Bottom Nav",
      lowerHighlightText:
        "Di layar HP, administrator melihat KPI 2 kolom, grafik mini realisasi anggaran, daftar persetujuan menunggu, dan bottom navigation 5 tab.",
      footerNote: "Contoh tata letak Sistem Informasi — DigiLearn Web Studio",
    },
    relatedIds: ["lms-elearning", "company-profile", "klinik-kesehatan"],
  },
  {
    id: "portofolio-pribadi",
    order: 8,
    slide: 2,
    name: "Portofolio Pribadi",
    targetAudience: "Freelancer, desainer, dosen, fotografer, & profesional",
    summary:
      "Menampilkan karya pilihan, ringkasan keahlian, dan CV online agar lebih mudah dipercaya klien maupun perekrut.",
    coreFeatures: [
      "Daftar proyek & studi kasus berstruktur rapi",
      "Ringkasan profil keahlian & tautan unduh CV",
      "Kontak kolaborasi langsung ke WhatsApp / email",
    ],
    mockupVariant: "personal-portfolio",
    accentTag: "Personal Brand",
    sampleDomain: "rakapradana.id",
    paletteSwatches: [
      { label: "Black Editorial", hex: "#0A0A0A" },
      { label: "Electric Lime", hex: "#C8F31D" },
      { label: "Off White", hex: "#F4F4F2" },
      { label: "Gray Halus", hex: "#6B6B6B" },
    ],
    caseStudy: {
      problem:
        "Melamar kerja profesional atau menawarkan jasa freelance dengan mengirim file terpisah sering kurang berkesan bagi HRD maupun klien.",
      solution:
        "Portofolio editorial berani ala Raka Pradana: tipografi headline besar beraksen lime, foto potret studio dengan badge Open to Work, statistik pengalaman, karya pilihan interaktif, daftar layanan, dan form kolaborasi.",
    },
    fullPageSpec: {
      brandLabel: "RP. — Raka Pradana",
      navLinks: ["Karya", "Tentang", "Layanan", "Kontak"],
      heroBadge: "UI Designer & Photographer, Jakarta",
      heroHeadline: "Saya Merancang Pengalaman Digital yang Berkesan",
      heroSubtext:
        "Desainer UI & fotografer berbasis di Jakarta yang membantu brand dan startup menciptakan produk digital fungsional dan estetis.",
      heroPrimaryCta: "Lihat Karya",
      heroSecondaryCta: "Unduh CV",
      sectionTitle: "Karya Pilihan",
      sectionSubtitle:
        "Proyek UI/UX mobile app, branding kemasan, redesign website, dan fotografi editorial.",
      cards: [
        {
          tag: "UI/UX • 2025",
          title: "Finpay — Mobile App",
          detail: "Studi kasus desain aplikasi keuangan pribadi (Contoh tampilan).",
          actionLabel: "Lihat Studi Kasus",
        },
        {
          tag: "Branding • 2024",
          title: "Kala Coffee — Branding",
          detail: "Identitas visual & desain kemasan merek kopi (Contoh tampilan).",
          actionLabel: "Lihat Branding",
        },
        {
          tag: "Web Design • 2024",
          title: "Lumina — Website Redesign",
          detail: "Tata ulang situs editorial fashion brand lokal (Contoh tampilan).",
          actionLabel: "Lihat Redesign",
        },
      ],
      lowerHighlightTitle: "Punya Proyek? Mari Bekerja Sama",
      lowerHighlightText:
        "Dilengkapi ringkasan layanan, daftar tools keahlian, testimoni klien contoh, formulir kontak, dan tombol Hire Saya lengket di HP.",
      footerNote: "Contoh tata letak Portofolio Pribadi — DigiLearn Web Studio",
    },
    relatedIds: ["company-profile", "landing-page-promosi", "travel-hotel-event"],
  },
  {
    id: "restoran-kuliner",
    order: 9,
    slide: 2,
    name: "Restoran / Kuliner",
    targetAudience: "Restoran, kafe, katering, bakery, & coffee shop",
    summary:
      "Menu digital menarik lengkap kategori makanan/minuman, lokasi cabang, dan tombol reservasi atau pesan antar.",
    coreFeatures: [
      "Daftar menu kategori makanan, minuman, & paket",
      "Info paket katering/acara & reservasi meja WA",
      "Peta lokasi outlet & jam buka harian",
    ],
    mockupVariant: "restaurant-culinary",
    accentTag: "Menu & Reservasi",
    sampleDomain: "www.dapurnusantararasa.co.id",
    paletteSwatches: [
      { label: "Maroon Klasik", hex: "#6B1D2A" },
      { label: "Emas Rempah", hex: "#C9A24B" },
      { label: "Cream Hangat", hex: "#FAF6EE" },
      { label: "Charcoal", hex: "#2B211E" },
    ],
    caseStudy: {
      problem:
        "Pelanggan yang baru menemukan nama kafe atau restoran di Google Maps sering bingung melihat daftar menu lengkap dan cara booking meja acara.",
      solution:
        "Website restoran elegan ala Dapur Nusantara Rasa: hero foto rendang dengan badge rating & jam buka contoh, 4 hidangan signature berfoto, menu berkategori tab, profil chef, galeri area bersantap, serta form reservasi meja.",
    },
    fullPageSpec: {
      brandLabel: "Dapur Nusantara Rasa",
      navLinks: ["Beranda", "Tentang Kami", "Menu", "Galeri", "Lokasi", "Kontak"],
      heroBadge: "Restoran Indonesia • Sejak 2012",
      heroHeadline: "Cita Rasa Nusantara, Disajikan dengan Bangga",
      heroSubtext:
        "Menikmati kekayaan rasa dari seluruh penjuru Indonesia, dimasak dengan resep turun-temurun dan rempah terbaik.",
      heroPrimaryCta: "Lihat Menu",
      heroSecondaryCta: "Pesan Sekarang",
      sectionTitle: "Hidangan Signature Kami",
      sectionSubtitle:
        "Menu andalan dapur Nusantara beserta daftar kategori Pembuka, Utama, Penutup, dan Minuman.",
      cards: [
        {
          tag: "Signature • Rp65.000",
          title: "Rendang Sapi Premium",
          detail: "Dimasak perlahan 6 jam dengan rempah pilihan (Contoh menu).",
          actionLabel: "Lihat Menu",
        },
        {
          tag: "Signature • Rp48.000",
          title: "Nasi Campur Bali",
          detail: "Lauk khas Bali lengkap dengan sambal matah (Contoh menu).",
          actionLabel: "Lihat Menu",
        },
        {
          tag: "Signature • Rp42.000",
          title: "Sate Lilit Ayam",
          detail: "Sate lilit lembut dengan bumbu kelapa khas Bali (Contoh menu).",
          actionLabel: "Reservasi Meja",
        },
      ],
      lowerHighlightTitle: "Formulir Reservasi Meja & Peta Outlet",
      lowerHighlightText:
        "Tamu dapat memilih tanggal, jam, dan jumlah kursi langsung dari desktop maupun tombol reservasi lengket di layar HP.",
      footerNote: "Contoh tata letak Restoran / Kuliner — DigiLearn Web Studio",
    },
    relatedIds: ["website-umkm-bisnis", "toko-online-ecommerce", "travel-hotel-event"],
  },
  {
    id: "properti-real-estate",
    order: 10,
    slide: 2,
    name: "Properti / Real Estate",
    targetAudience: "Developer perumahan, agen properti, & pengelola komersial",
    summary:
      "Etalase tipe unit lengkap denah, spesifikasi bangunan, galeri kawasan, serta formulir jadwal survei lokasi.",
    coreFeatures: [
      "Filter unit berdasarkan tipe, luas, atau kawasan",
      "Detail spesifikasi teknis bangunan & fasilitas sekitar",
      "Tombol jadwalkan survei lokasi dengan marketing WA",
    ],
    mockupVariant: "property-realestate",
    accentTag: "Listing Unit",
    sampleDomain: "www.hunianproperti.co.id",
    paletteSwatches: [
      { label: "Deep Forest", hex: "#0F3D2E" },
      { label: "Warm Gold", hex: "#C9A36A" },
      { label: "Soft Cream", hex: "#F7F3ED" },
      { label: "Slate Gray", hex: "#5A6B64" },
    ],
    caseStudy: {
      problem:
        "Calon pembeli properti butuh melihat lokasi, spesifikasi kamar, serta estimasi cicilan sebelum bersedia meluangkan waktu survei.",
      solution:
        "Platform properti terpercaya ala HunianProperti: hero dengan bar pencarian lokasi/tipe/harga + simulasi KPR contoh, listing unit berfoto lengkap kamar tidur/mandi/luas, filter kota, profil agen, dan panduan properti.",
    },
    fullPageSpec: {
      brandLabel: "HunianProperti",
      navLinks: ["Beranda", "Properti", "Layanan", "Panduan", "Tentang Kami"],
      heroBadge: "Platform Properti Terpercaya",
      heroHeadline: "Temukan Rumah Impian untuk Keluarga Anda",
      heroSubtext:
        "Jelajahi pilihan rumah, apartemen, dan villa di kawasan strategis dengan rincian spesifikasi jelas dan simulasi KPR transparan.",
      heroPrimaryCta: "Cari Properti",
      heroSecondaryCta: "Jual Properti Anda",
      sectionTitle: "Properti Unggulan",
      sectionSubtitle:
        "Setiap kartu listing menampilkan harga contoh, lokasi, kamar tidur, kamar mandi, dan luas bangunan.",
      cards: [
        {
          tag: "Tangerang • Rp850 Jt",
          title: "Cluster Asri Residence",
          detail: "3 Kamar Tidur · 2 Kamar Mandi · 90 m² (Contoh listing).",
          actionLabel: "Lihat Unit",
        },
        {
          tag: "Jakarta • Rp620 Jt",
          title: "Apartemen Skyline Jakarta",
          detail: "2 Kamar Tidur · 1 Kamar Mandi · 45 m² (Contoh listing).",
          actionLabel: "Lihat Unit",
        },
        {
          tag: "Bogor • Rp1,4 M",
          title: "Villa Sejuk Bogor",
          detail: "4 Kamar Tidur · 3 Kamar Mandi · 180 m² (Contoh listing).",
          actionLabel: "Lihat Unit",
        },
      ],
      lowerHighlightTitle: "Jelajahi per Kota, Simulasi KPR & Panduan Pembeli",
      lowerHighlightText:
        "Dilengkapi tab filter Rumah/Apartemen/Tanah/Villa serta bottom navigation 4 tab nyaman di layar HP.",
      footerNote: "Contoh tata letak Properti / Real Estate — DigiLearn Web Studio",
    },
    relatedIds: ["company-profile", "landing-page-promosi", "travel-hotel-event"],
  },
  {
    id: "klinik-kesehatan",
    order: 11,
    slide: 2,
    name: "Klinik / Kesehatan",
    targetAudience: "Klinik umum, klinik gigi, apotek, praktik dokter, & lab",
    summary:
      "Informasi jadwal praktik dokter, daftar layanan poli, serta alur pendaftaran kunjungan pasien secara tertib.",
    coreFeatures: [
      "Daftar layanan poli & jadwal praktik dokter harian",
      "Form/tombol janji temu pasien via WhatsApp",
      "Informasi kontak darurat, lokasi, & FAQ pasien",
    ],
    mockupVariant: "clinic-health",
    accentTag: "Jadwal Poli",
    sampleDomain: "www.kliniksehatkeluarga.co.id",
    paletteSwatches: [
      { label: "Deep Teal", hex: "#0E7C7B" },
      { label: "Mint Medis", hex: "#17A398" },
      { label: "Mint Cream", hex: "#E6F4F1" },
      { label: "Navy Jelas", hex: "#1B2A4E" },
    ],
    caseStudy: {
      problem:
        "Pasien dan keluarga sering kesulitan memastikan poli mana yang sedang buka, jam praktik dokter, serta cara mendaftar antrean sebelum datang.",
      solution:
        "Website klinik medis bernuansa menenangkan ala Klinik Sehat Keluarga: hero dokter & keluarga + kartu konsultasi online, 4 layanan poli berikon, profil & jadwal dokter interaktif, alur janji temu 3 langkah, dan tombol janji temu lengket di HP.",
    },
    fullPageSpec: {
      brandLabel: "Klinik Sehat Keluarga",
      navLinks: ["Beranda", "Layanan", "Dokter", "Tentang Kami", "Artikel", "Kontak"],
      heroBadge: "Klinik Keluarga Terpercaya",
      heroHeadline: "Kesehatan Keluarga Anda, Prioritas Kami",
      heroSubtext:
        "Memberikan layanan kesehatan yang komprehensif, mudah diakses, dan penuh kepedulian untuk seluruh anggota keluarga.",
      heroPrimaryCta: "Pilih Dokter",
      heroSecondaryCta: "Lihat Layanan",
      sectionTitle: "Layanan Kesehatan & Dokter",
      sectionSubtitle:
        "Pasien dapat mengecek layanan poli, melihat ketersediaan dokter, dan membuat janji temu dengan mudah.",
      cards: [
        {
          tag: "Poli Harian",
          title: "Dokter Umum",
          detail: "Pemeriksaan umum, konsultasi & pengobatan harian keluarga.",
          actionLabel: "Pelajari",
        },
        {
          tag: "Gigi & Mulut",
          title: "Dokter Gigi",
          detail: "Perawatan gigi, pembersihan karang, behel & estetika.",
          actionLabel: "Pelajari",
        },
        {
          tag: "Pediatri",
          title: "Kesehatan Anak & Lab",
          detail: "Imunisasi anak serta pemeriksaan laboratorium terpadu.",
          actionLabel: "Buat Janji",
        },
      ],
      lowerHighlightTitle: "Alur Buat Janji 3 Langkah & Lokasi Klinik",
      lowerHighlightText:
        "Dilengkapi pilihan dokter, sesi pagi/siang/sore, artikel edukasi kesehatan, serta CTA Buat Janji Temu lengket di layar HP.",
      footerNote: "Contoh tata letak Klinik / Kesehatan — DigiLearn Web Studio",
    },
    relatedIds: ["company-profile", "sistem-informasi-sederhana", "website-sekolah-lembaga"],
  },
  {
    id: "travel-hotel-event",
    order: 12,
    slide: 2,
    name: "Travel / Hotel & Event",
    targetAudience: "Biro perjalanan, paket wisata, penginapan, & penyelenggara acara",
    summary:
      "Menampilkan rincian paket perjalanan, fasilitas kamar/venue, rundown kegiatan, dan reservasi cepat.",
    coreFeatures: [
      "Katalog paket wisata, jadwal keberangkatan, & itinerary",
      "Galeri kamar/venue beserta daftar fasilitas utama",
      "Tombol cek ketersediaan & reservasi ke admin WA",
    ],
    mockupVariant: "travel-hotel-event",
    accentTag: "Paket & Booking",
    sampleDomain: "jelajahnusantara.travel",
    paletteSwatches: [
      { label: "Ocean Blue", hex: "#0B4F8A" },
      { label: "Sky Blue", hex: "#1A8DD6" },
      { label: "Sunset Orange", hex: "#FF7A2F" },
      { label: "Navy Gelap", hex: "#0A1931" },
    ],
    caseStudy: {
      problem:
        "Calon peserta wisata atau tamu penginapan membutuhkan rincian jadwal harian (itinerary), apa saja yang sudah termasuk dalam paket, dan kejelasan kontak reservasi.",
      solution:
        "Platform travel & akomodasi cerah ala JelajahNusantara Travel: hero pencarian destinasi/tanggal/traveler + kartu garansi harga, grid paket wisata Bali/Bromo/Lombok/Raja Ampat berfoto, filter kategori Wisata/Hotel/Tur/Event, dan bottom nav 5 tab di HP.",
    },
    fullPageSpec: {
      brandLabel: "JelajahNusantara Travel",
      navLinks: ["Beranda", "Destinasi", "Paket", "Hotel", "Tur", "Tentang Kami"],
      heroBadge: "#1 Travel Lokal Terpercaya",
      heroHeadline: "Jelajahi Keindahan Indonesia Tanpa Ribet",
      heroSubtext:
        "Temukan destinasi terbaik, pesan hotel, paket tour & gathering dengan mudah, aman, dan harga transparan.",
      heroPrimaryCta: "Pesan Sekarang",
      heroSecondaryCta: "Lihat Destinasi",
      sectionTitle: "Destinasi & Paket Populer",
      sectionSubtitle:
        "Pilihan paket wisata, resort, dan open trip lengkap durasi, rating contoh, dan harga per pax.",
      cards: [
        {
          tag: "Bali • 3H2M",
          title: "Paket Bali",
          detail: "Contoh harga Rp1,85 Jt/pax dengan itinerary wisata pilihan.",
          actionLabel: "Cek Kuota",
        },
        {
          tag: "Bromo • 1 Hari",
          title: "Trip Bromo Sunrise",
          detail: "Contoh harga Rp650rb/pax berangkat dari Surabaya.",
          actionLabel: "Cek Kuota",
        },
        {
          tag: "Raja Ampat • 4H3M",
          title: "Open Trip Raja Ampat",
          detail: "Contoh harga Rp4,2 Jt/pax termasuk tur pulau & penginapan.",
          actionLabel: "Cek Kuota",
        },
      ],
      lowerHighlightTitle: "Pencarian Destinasi, Promo & Bottom Nav Mobile",
      lowerHighlightText:
        "Menyajikan kartu rekomendasi promo, filter kategori Wisata/Hotel/Tur/Event, serta bottom nav 5 tab di layar HP.",
      footerNote: "Contoh tata letak Travel / Hotel & Event — DigiLearn Web Studio",
    },
    relatedIds: ["restoran-kuliner", "properti-real-estate", "landing-page-promosi"],
  },
];

/**
 * Tiga paket layanan utama tanpa nominal angka harga karangan.
 */
export const WEBSITE_PACKAGES: WebsitePackageItem[] = [
  {
    id: "paket-landing-page",
    name: "Landing Page",
    badge: "Cepat & Terfokus",
    description:
      "Cocok untuk promosi satu layanan/produk, event pendaftaran, atau halaman profil singkat dengan konversi WhatsApp.",
    features: [
      "1 halaman penuh terstruktur (Hero, Masalah–Solusi, Fitur, FAQ, CTA)",
      "Desain responsif rapi di layar HP maupun desktop",
      "Tombol CTA terhubung ke WhatsApp Admin dengan pesan otomatis",
      "Bantuan setup domain, SSL HTTPS, & optimasi SEO dasar",
      "Sesi revisi sebelum rilis dan panduan pemakaian",
    ],
    priceDisplay: "Hubungi admin untuk penawaran",
  },
  {
    id: "paket-company-profile",
    name: "Company Profile",
    badge: "Paling Banyak Dipilih",
    description:
      "Ideal untuk perusahaan, sekolah, lembaga kursus, klinik, maupun UMKM yang membutuhkan beberapa halaman terstruktur.",
    highlighted: true,
    features: [
      "Multi-halaman (Beranda, Profil, Layanan/Katalog, Portofolio, Kontak)",
      "Navigasi rapi dengan identitas warna & logo resmi lembaga/PT",
      "Formulir kontak / permintaan penawaran terarah ke WhatsApp Admin",
      "Bantuan setup domain, SSL HTTPS, & structured data SEO dasar",
      "Sesi revisi tampilan & pelatihan cara update konten",
    ],
    priceDisplay: "Hubungi admin untuk penawaran",
  },
  {
    id: "paket-lms-sistem",
    name: "LMS / Sistem",
    badge: "Alur Terintegrasi",
    description:
      "Untuk kebutuhan portal belajar, pendaftaran peserta terverifikasi, kuis/ujian, penerbitan kode akses, hingga sertifikat.",
    features: [
      "Portal peserta & dashboard admin berbasis hak akses aman",
      "Alur pendaftaran kode unik, token akses, & verifikasi pembayaran",
      "Dukungan modul materi, tes/asesmen, atau sertifikat digital",
      "Database PostgreSQL & konfigurasi server produksi aman (HTTPS)",
      "Pelatihan admin operasional & pendampingan setelah website online",
    ],
    priceDisplay: "Hubungi admin untuk penawaran",
  },
];
