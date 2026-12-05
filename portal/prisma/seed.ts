import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Menjalankan seed database EduCore...");

  // 1. SiteSetting
  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      businessName: "EduCore",
      tagline:
        "Pendampingan Belajar Digital, Tes Prediksi TOEFL & Layanan Instalasi dan Sewa LMS",
      whatsappNumber: "6281234567890",
      supportEmail: "halo@educore.id",
      bankName: "BCA",
      bankAccountNumber: "1234567890",
      bankAccountName: "EduCore Digital Indonesia",
      qrisLabel: "QRIS EduCore Nusantara",
      moodleTrademarkNoticeAccepted: true,
      targetLeads: 100,
      targetTrials: 40,
      targetPaid: 15,
      targetDemos: 3,
      defaultReferralCommissionPct: 10,
    },
  });

  // 2. Users (Admin, Instructors, Promoter, Student)
  const adminPasswordHash = await bcrypt.hash("AdminEduCore2026!", 10);
  const demoPasswordHash = await bcrypt.hash("DemoEduCore2026!", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@educore.id" },
    update: {},
    create: {
      name: "Fazly (Admin EduCore)",
      email: "admin@educore.id",
      phone: "6281234567890",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });

  const instructorTech = await prisma.user.upsert({
    where: { email: "pengajar.ti@educore.id" },
    update: {},
    create: {
      name: "Raka Pratama, M.Kom.",
      email: "pengajar.ti@educore.id",
      phone: "6281298765432",
      passwordHash: demoPasswordHash,
      role: "INSTRUCTOR",
    },
  });

  const instructorBiz = await prisma.user.upsert({
    where: { email: "pengajar.akuntansi@educore.id" },
    update: {},
    create: {
      name: "Nadia Kusuma, S.E., M.Ak.",
      email: "pengajar.akuntansi@educore.id",
      phone: "6281355566677",
      passwordHash: demoPasswordHash,
      role: "INSTRUCTOR",
    },
  });

  const instructorLang = await prisma.user.upsert({
    where: { email: "pengajar.inggris@educore.id" },
    update: {},
    create: {
      name: "Dimas Wijaya, M.Pd.",
      email: "pengajar.inggris@educore.id",
      phone: "6281377788899",
      passwordHash: demoPasswordHash,
      role: "INSTRUCTOR",
    },
  });

  const promoter = await prisma.user.upsert({
    where: { email: "promo.alya@educore.id" },
    update: {},
    create: {
      name: "Alya Putri (Tim Promosi)",
      email: "promo.alya@educore.id",
      phone: "6285611122233",
      passwordHash: demoPasswordHash,
      role: "PROMOTER",
      referralCode: "ALYA10",
    },
  });

  await prisma.user.upsert({
    where: { email: "peserta@educore.id" },
    update: {},
    create: {
      name: "Bima Santoso",
      email: "peserta@educore.id",
      phone: "6287712345678",
      passwordHash: demoPasswordHash,
      role: "STUDENT",
    },
  });

  // 3. Courses (Semua bidang dari Ringkasan.pdf)
  const coursesData = [
    {
      slug: "akuntansi-dasar-dan-keuangan",
      title: "Pendampingan Akuntansi Dasar & Laporan Keuangan",
      category: "Akuntansi",
      audience: "Siswa & Mahasiswa",
      description:
        "Memahami persamaan dasar akuntansi, jurnal umum, buku besar, penyesuaian, hingga penyusunan laporan laba rugi dan neraca secara terstruktur.",
      syllabus: JSON.stringify([
        "Persamaan Akuntansi & Siklus Transaksi",
        "Jurnal Umum, Buku Besar & Neraca Saldo",
        "Jurnal Penyesuaian & Kertas Kerja",
        "Laporan Laba Rugi, Perubahan Modal & Neraca",
        "Studi Kasus Perusahaan Jasa & Dagang",
      ]),
      learningMode: "MIX_TATAP_MAYA",
      priceSingle: 120000,
      pricePackage: 390000,
      trialAvailable: true,
      livePlatform: "Google Meet",
      liveLink: "https://meet.google.com/educore-akuntansi",
      lmsCourseUrl: "http://localhost:8080/course/view.php?id=2",
      scheduleNote: "Sabtu 10.00 WIB + Akses LMS 24/7",
      instructorId: instructorBiz.id,
    },
    {
      slug: "manajemen-operasional-dan-keuangan",
      title: "Manajemen Bisnis, Operasional & Pengantar Keuangan",
      category: "Manajemen",
      audience: "Mahasiswa",
      description:
        "Pembahasan studi kasus manajemen strategi, analisis BEP, perencanaan operasional, serta konsep dasar keputusan bisnis untuk mahasiswa.",
      syllabus: JSON.stringify([
        "Fungsi Manajemen & Analisis Lingkungan Bisnis",
        "Perencanaan Kapasitas & Break-Even Point",
        "Manajemen Rantai Pasok Sederhana",
        "Pengantar Manajemen Keuangan & Arus Kas",
      ]),
      learningMode: "FULL_SELF_STUDY",
      priceSingle: 95000,
      pricePackage: 290000,
      trialAvailable: true,
      livePlatform: "Google Meet",
      liveLink: null,
      lmsCourseUrl: "http://localhost:8080/course/view.php?id=3",
      scheduleNote: "Mandiri penuh di LMS + Forum Tanya Jawab",
      instructorId: instructorBiz.id,
    },
    {
      slug: "sistem-informasi-analisis-perancangan",
      title: "Sistem Informasi: ERD, UML & Analisis Proses Bisnis",
      category: "Sistem Informasi",
      audience: "Mahasiswa",
      description:
        "Pendampingan konsep pemodelan sistem informasi menggunakan BPMN, DFD, Use Case, Activity Diagram, dan perancangan basis data relasional.",
      syllabus: JSON.stringify([
        "Pemodelan Proses Bisnis (BPMN & Flowchart)",
        "DFD Level 0–2 & Spesifikasi Proses",
        "UML: Use Case, Class & Sequence Diagram",
        "Normalisasi Data & Entity Relationship Diagram (ERD)",
      ]),
      learningMode: "MIX_TATAP_MAYA",
      priceSingle: 135000,
      pricePackage: 450000,
      trialAvailable: true,
      livePlatform: "Zoom",
      liveLink: "https://zoom.us/j/educore-si",
      lmsCourseUrl: "http://localhost:8080/course/view.php?id=4",
      scheduleNote: "Kamis 19.30 WIB + Modul & Kuis LMS",
      instructorId: instructorTech.id,
    },
    {
      slug: "teknik-informatika-algoritma-struktur-data",
      title: "Teknik Informatika: Algoritma, Pemrograman & Struktur Data",
      category: "Teknik Informatika",
      audience: "Mahasiswa",
      description:
        "Bimbingan logika pemrograman, array, linked list, stack/queue, rekursi, sorting, hingga dasar query SQL dengan latihan praktik langsung.",
      syllabus: JSON.stringify([
        "Logika Dasar, Percabangan & Perulangan",
        "Fungsi, Rekursi & Kompleksitas Waktu",
        "Struktur Data Linear: Array, Stack, Queue, Linked List",
        "Algoritma Pencarian, Pengurutan & Tree Dasar",
      ]),
      learningMode: "FULL_TATAP_MAYA",
      priceSingle: 175000,
      pricePackage: 590000,
      trialAvailable: true,
      livePlatform: "Google Meet",
      liveLink: "https://meet.google.com/educore-ti",
      lmsCourseUrl: "http://localhost:8080/course/view.php?id=5",
      scheduleNote: "Selasa & Jumat 19.30 WIB (Live Intensif)",
      instructorId: instructorTech.id,
    },
    {
      slug: "matematika-smp-sma-kalkulus-dasar",
      title: "Matematika Terstruktur (SMP/SMA & Kalkulus Dasar)",
      category: "Matematika",
      audience: "Siswa & Mahasiswa",
      description:
        "Pendampingan aljabar, fungsi, trigonometri, matriks, limit, turunan, dan integral dengan pembahasan bertahap dari konsep dasar.",
      syllabus: JSON.stringify([
        "Aljabar, Persamaan Kuadrat & Pertidaksamaan",
        "Fungsi, Komposisi & Trigonometri",
        "Limit & Turunan Fungsi",
        "Integral Dasar & Aplikasi Soal",
      ]),
      learningMode: "MIX_TATAP_MAYA",
      priceSingle: 110000,
      pricePackage: 360000,
      trialAvailable: true,
      livePlatform: "Google Meet",
      liveLink: "https://meet.google.com/educore-mtk",
      lmsCourseUrl: "http://localhost:8080/course/view.php?id=6",
      scheduleNote: "Rabu 16.00 WIB + Video & Kuis LMS",
      instructorId: instructorTech.id,
    },
    {
      slug: "bahasa-inggris-dan-persiapan-toefl",
      title: "Bahasa Inggris Akademik & Persiapan TOEFL ITP",
      category: "Bahasa Inggris",
      audience: "Siswa & Mahasiswa",
      description:
        "Penguatan grammar, reading comprehension, dan strategi Listening, Structure & Reading untuk menghadapi tes prediksi TOEFL ITP.",
      syllabus: JSON.stringify([
        "Listening Comprehension: Short Dialogues & Long Talks",
        "Structure & Written Expression: Subject-Verb, Clauses & Parallelism",
        "Reading Comprehension: Main Idea, Inference & Vocabulary",
        "Simulasi Soal Terbatas Waktu & Review Pembahasan",
      ]),
      learningMode: "MIX_TATAP_MAYA",
      priceSingle: 125000,
      pricePackage: 410000,
      trialAvailable: true,
      livePlatform: "Zoom",
      liveLink: "https://zoom.us/j/educore-toefl",
      lmsCourseUrl: "http://localhost:8080/course/view.php?id=7",
      scheduleNote: "Minggu 10.00 WIB + Bank Soal LMS",
      instructorId: instructorLang.id,
    },
    {
      slug: "ipa-fisika-kimia-dasar-sma",
      title: "IPA Terpadu: Konsep Fisika & Kimia Dasar",
      category: "IPA",
      audience: "Siswa",
      description:
        "Pemahaman konsep kinematika, hukum Newton, stoikiometri, dan larutan secara visual agar siswa paham konsep bukan sekadar hafal rumus.",
      syllabus: JSON.stringify([
        "Besaran, Kinematika Gerak Lurus & Hukum Newton",
        "Usaha, Energi & Momentum",
        "Struktur Atom, Ikatan Kimia & Stoikiometri",
        "Latihan Soal Pemahaman Konsep",
      ]),
      learningMode: "FULL_TATAP_MAYA",
      priceSingle: 150000,
      pricePackage: 490000,
      trialAvailable: true,
      livePlatform: "Google Meet",
      liveLink: "https://meet.google.com/educore-ipa",
      lmsCourseUrl: "http://localhost:8080/course/view.php?id=8",
      scheduleNote: "Senin & Kamis 16.30 WIB (Live Interaktif)",
      instructorId: instructorLang.id,
    },
  ];

  const createdCourses: Record<string, string> = {};
  for (const c of coursesData) {
    const saved = await prisma.course.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });
    createdCourses[c.slug] = saved.id;
  }

  // 4. LMS Packages (Instalasi by project & Sewa bulanan/tahunan)
  const packagesData = [
    {
      code: "INSTALL_PILOT",
      name: "Instalasi LMS Mandiri (By Project)",
      serviceModel: "INSTALL_PROJECT",
      maxUsers: 500,
      price: 4500000,
      features: JSON.stringify([
        "Instalasi LMS Moodle 5.3 LTS di VPS sekolah/kampus",
        "Konfigurasi Nginx, PHP 8.4, PostgreSQL 17 & Cron 1 menit",
        "Aktifkan HTTPS (Certbot), Firewall UFW & Admin 2FA",
        "Pelatihan operator & serah terima penuh ke tim lembaga",
      ]),
      isRecommended: false,
    },
    {
      code: "RENT_STARTER_MONTHLY",
      name: "Sewa LMS Sekolah / Prodi (Bulanan)",
      serviceModel: "RENT_MONTHLY",
      maxUsers: 250,
      price: 850000,
      features: JSON.stringify([
        "Server cloud terkelola + domain khusus lembaga",
        "Instalasi & database PostgreSQL 17 terpisah per klien",
        "Pembaruan keamanan rutin & bantuan teknis WhatsApp/Email",
        "Backup harian off-site + uji pemulihan bulanan",
      ]),
      isRecommended: true,
    },
    {
      code: "RENT_CAMPUS_YEARLY",
      name: "Sewa LMS Kampus / Yayasan (Tahunan)",
      serviceModel: "RENT_YEARLY",
      maxUsers: 1000,
      price: 8500000,
      features: JSON.stringify([
        "Kapasitas hingga 1.000 pengguna aktif (teruji uji beban)",
        "Isolasi penuh direktori, moodledata & database lembaga",
        "Prioritas dukungan teknis, 2FA wajib & laporan backup bulanan",
        "Hemat 2 bulan dibanding pembayaran bulanan",
      ]),
      isRecommended: false,
    },
  ];

  const createdPackages: Record<string, string> = {};
  for (const pkg of packagesData) {
    const saved = await prisma.lmsPackage.upsert({
      where: { code: pkg.code },
      update: {},
      create: pkg,
    });
    createdPackages[pkg.code] = saved.id;
  }

  // 5. Institution Leads (Contoh proyek percontohan & demo lembaga)
  const existingLeadCount = await prisma.institutionLead.count();
  if (existingLeadCount === 0) {
    await prisma.institutionLead.createMany({
      data: [
        {
          institutionName: "SMA Nusantara Cendekia",
          institutionType: "Sekolah",
          contactName: "Bpk. Hendra Gunawan",
          contactEmail: "kurikulum@smanusantara.sch.id",
          contactPhone: "6281222333444",
          estimatedUsers: 220,
          serviceModel: "PILOT_PROJECT".includes("PILOT") ? "INSTALL_PROJECT" : "INSTALL_PROJECT",
          packageId: createdPackages["INSTALL_PILOT"],
          domainRequested: "lms.smanusantara.sch.id",
          dbNameIsolated: "moodle_smanusantara",
          lmsVersion: "5.3.2 LTS",
          stage: "PILOT_PROJECT",
          paymentStatus: "VERIFIED",
          lastBackupAt: new Date("2026-12-03T02:00:00+07:00"),
          lastRestoreTestAt: new Date("2026-12-01T10:00:00+07:00"),
          twoFactorEnabled: true,
          httpsEnabled: true,
          notes: "Proyek percontohan pertama: instalasi + pelatihan 12 guru.",
        },
        {
          institutionName: "Politeknik Harapan Bangsa",
          institutionType: "Kampus",
          contactName: "Ibu Dr. Ratna Sari",
          contactEmail: "lppm@polihb.ac.id",
          contactPhone: "6281399887766",
          estimatedUsers: 450,
          serviceModel: "RENT_MONTHLY",
          packageId: createdPackages["RENT_STARTER_MONTHLY"],
          domainRequested: "elearning.polihb.ac.id",
          dbNameIsolated: "moodle_polihb",
          lmsVersion: "5.3.2 LTS",
          stage: "DEMO_SCHEDULED",
          paymentStatus: "UNPAID",
          twoFactorEnabled: true,
          httpsEnabled: true,
          notes: "Jadwal demo untuk 2 program studi (Akuntansi & SI).",
        },
      ],
    });
  }

  // 6. Sample Enrollments & Commission
  const existingEnrollmentCount = await prisma.enrollment.count();
  if (existingEnrollmentCount === 0) {
    const e1 = await prisma.enrollment.create({
      data: {
        registrationCode: "EDU-202612-001",
        serviceType: "CLASS_PACKAGE",
        courseId: createdCourses["akuntansi-dasar-dan-keuangan"],
        preferredMode: "MIX_TATAP_MAYA",
        applicantName: "Bima Santoso",
        applicantEmail: "peserta@educore.id",
        applicantPhone: "6287712345678",
        applicantRole: "Mahasiswa",
        isMinor: false,
        antiJokiAgreed: true,
        privacyAgreed: true,
        referralCodeUsed: "ALYA10",
        referrerId: promoter.id,
        amountDue: 390000,
        paymentMethod: "TRANSFER",
        paymentProofNote: "Transfer BCA a.n. Bima Santoso ref #88219",
        paymentStatus: "VERIFIED",
        verifiedAt: new Date("2026-12-03T14:20:00+07:00"),
        adminNotes: "Pembayaran terverifikasi, akses LMS sudah dikirim.",
      },
    });

    await prisma.commissionLedger.create({
      data: {
        promoterId: promoter.id,
        enrollmentId: e1.id,
        amount: 39000,
        status: "PENDING",
      },
    });

    await prisma.enrollment.create({
      data: {
        registrationCode: "EDU-202612-002",
        serviceType: "FREE_TRIAL",
        courseId: createdCourses["teknik-informatika-algoritma-struktur-data"],
        preferredMode: "FULL_TATAP_MAYA",
        applicantName: "Siti Rahmawati",
        applicantEmail: "siti.rahma@student.ac.id",
        applicantPhone: "6285299881122",
        applicantRole: "Mahasiswa",
        isMinor: false,
        antiJokiAgreed: true,
        privacyAgreed: true,
        amountDue: 0,
        paymentMethod: "FREE_TRIAL",
        paymentStatus: "FREE",
        adminNotes: "Peserta kelas percobaan gratis batch perdana.",
      },
    });

    await prisma.enrollment.create({
      data: {
        registrationCode: "EDU-202612-003",
        serviceType: "CLASS_SINGLE",
        courseId: createdCourses["matematika-smp-sma-kalkulus-dasar"],
        preferredMode: "MIX_TATAP_MAYA",
        applicantName: "Kevin Wijaya",
        applicantEmail: "kevin.w@smpn1.sch.id",
        applicantPhone: "6281944556677",
        applicantRole: "Siswa",
        isMinor: true,
        guardianName: "Ibu Linda Wijaya",
        guardianPhone: "6281122334455",
        guardianConsent: true,
        antiJokiAgreed: true,
        privacyAgreed: true,
        amountDue: 110000,
        paymentMethod: "QRIS",
        paymentProofNote: "QRIS BCA a.n. Linda Wijaya 110.000",
        paymentStatus: "WAITING_VERIFICATION",
      },
    });
  }

  // 7. Sample TOEFL Attempt
  const existingToefl = await prisma.toeflAttempt.count();
  if (existingToefl === 0) {
    await prisma.toeflAttempt.create({
      data: {
        certificateCode: "TOEFL-SIM-2026-0001",
        participantName: "Bima Santoso",
        participantEmail: "peserta@educore.id",
        enrollmentCode: "EDU-202612-001",
        listeningCorrect: 8,
        structureCorrect: 8,
        readingCorrect: 8,
        listeningScore: 54,
        structureScore: 54,
        readingScore: 53,
        totalScore: 537,
      },
    });
  }

  // 8. ContentPlan (Rencana konten mingguan dari POV Ahli Marketing)
  const existingContent = await prisma.contentPlan.count();
  if (existingContent === 0) {
    await prisma.contentPlan.createMany({
      data: [
        {
          weekLabel: "Minggu 1 (7–13 Des 2026)",
          category: "TIPS_BELAJAR",
          title: "Cara Memahami Jurnal Akuntansi Tanpa Menghafal",
          channel: "Threads",
          status: "PUBLISHED",
          leadsGenerated: 14,
        },
        {
          weekLabel: "Minggu 1 (7–13 Des 2026)",
          category: "TIPS_BELAJAR",
          title: "3 Pola Soal Structure TOEFL ITP yang Paling Sering Keluar",
          channel: "Instagram",
          status: "PUBLISHED",
          leadsGenerated: 18,
        },
        {
          weekLabel: "Minggu 1 (7–13 Des 2026)",
          category: "CUPLIKAN_KELAS",
          title: "Cuplikan Live Bedah Algoritma & Flowchart untuk Pemula",
          channel: "TikTok",
          status: "PLANNED",
          leadsGenerated: 0,
        },
        {
          weekLabel: "Minggu 1 (7–13 Des 2026)",
          category: "SOAL_LATIHAN",
          title: "Mini Quiz 5 Soal Matematika Limit & Pembahasannya",
          channel: "WhatsApp",
          status: "PLANNED",
          leadsGenerated: 0,
        },
        {
          weekLabel: "Minggu 1 (7–13 Des 2026)",
          category: "AJAKAN_DAFTAR",
          title: "Buka Kelas Percobaan Gratis & Simulasi TOEFL ITP Bersertifikat",
          channel: "Threads",
          status: "PLANNED",
          leadsGenerated: 0,
        },
      ],
    });
  }

  // 9. RoadmapMilestone (Jadwal 4 periode Teknis & 4 periode Marketing)
  const existingMilestones = await prisma.roadmapMilestone.count();
  if (existingMilestones === 0) {
    await prisma.roadmapMilestone.createMany({
      data: [
        {
          track: "TECHNICAL",
          period: "7–20 Des 2026",
          title: "Server, domain, instalasi Moodle 5.3 LTS & backup",
          doneCriteria: "Situs percobaan bisa diakses",
          isDone: true,
        },
        {
          track: "TECHNICAL",
          period: "21 Des 2026 – 3 Jan 2027",
          title: "Isi 2 kelas contoh, uji pendaftaran hingga akses belajar",
          doneCriteria: "Alur daftar sampai belajar lolos uji",
          isDone: false,
        },
        {
          track: "TECHNICAL",
          period: "4–17 Jan 2027",
          title: "Uji beban kapasitas & perbaikan performa",
          doneCriteria: "Peserta percobaan memberi masukan",
          isDone: false,
        },
        {
          track: "TECHNICAL",
          period: "18–31 Jan 2027",
          title: "Pemantauan server, uji pemulihan & panduan admin",
          doneCriteria: "Panduan admin selesai dan situs stabil",
          isDone: false,
        },
        {
          track: "MARKETING",
          period: "7–20 Des 2026",
          title: "Tetapkan nama usaha, harga layanan & rekrut tim promosi",
          doneCriteria: "Branding, paket harga & kode referral aktif",
          isDone: true,
        },
        {
          track: "MARKETING",
          period: "21 Des 2026 – 3 Jan 2027",
          title: "Mulai konten mingguan (2 tips, 1 cuplikan, 1 soal, 1 ajakan) & daftar minat",
          doneCriteria: "Konten rutin tayang & form minat terisi",
          isDone: false,
        },
        {
          track: "MARKETING",
          period: "4–17 Jan 2027",
          title: "Jalankan kelas percobaan gratis",
          doneCriteria: "Target 40 peserta kelas percobaan",
          isDone: false,
        },
        {
          track: "MARKETING",
          period: "18–31 Jan 2027",
          title: "Kelas berbayar perdana, demo lembaga & evaluasi target 8 minggu",
          doneCriteria: "15 peserta berbayar & 3 demo ke sekolah/kampus",
          isDone: false,
        },
      ],
    });
  }

  console.log(`Seed selesai. Admin: ${admin.email}`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
