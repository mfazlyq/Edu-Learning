import crypto from "crypto";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function resolveSeedPassword(envKey: string): string {
  const fromEnv = process.env[envKey]?.trim();
  if (!fromEnv || fromEnv.length < 12) {
    throw new Error(
      `Environment variable ${envKey} wajib diisi minimal 12 karakter untuk menjalankan seed development (tidak ada fallback password).`
    );
  }
  return fromEnv;
}

function hashToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Seeding ditolak di environment production (NODE_ENV=production). Gunakan migrasi + pembuatan akun admin secara eksplisit."
    );
  }

  if (process.env.ENABLE_DEV_SEED !== "true") {
    throw new Error(
      "Set ENABLE_DEV_SEED=true untuk menjalankan seed data sintetis development."
    );
  }

  console.log("Menjalankan seed data sintetis EduCore (PostgreSQL)...");

  // 1. SiteSetting (nilai placeholder sintetis, bukan data rekening asli)
  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      businessName: "PT. Digilearn Technology Indonesia",
      tagline:
        "Digital Learning • English Training • Assessment • Certification & Layanan Sewa LMS",
      whatsappNumber: "6280000000000",
      supportEmail: "digilearntechnology@gmail.com",
      bankName: "BCA",
      bankAccountNumber: "0000000000",
      bankAccountName: "PT. Digilearn Technology Indonesia",
      qrisLabel: "QRIS PT. Digilearn Technology Indonesia",
      moodleTrademarkNoticeAccepted: true,
      enableToefl: true,
      enableWebSolutions: false,
      enableLmsServices: false,
      enableOnlineClasses: false,
      targetLeads: 100,
      targetTrials: 40,
      targetPaid: 15,
      targetDemos: 3,
      defaultReferralCommissionPct: 10,
    },
  });

  // 2. Users (Admin, Instructors, Promoter, Student) - wajib dari environment, tanpa fallback
  const adminPassword = resolveSeedPassword("SEED_ADMIN_PASSWORD");
  const demoPassword = resolveSeedPassword("SEED_DEMO_PASSWORD");

  const adminPasswordHash = await bcrypt.hash(adminPassword, 12);
  const demoPasswordHash = await bcrypt.hash(demoPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@educore.example" },
    update: {},
    create: {
      name: "Admin EduCore (Demo)",
      email: "admin@educore.example",
      phone: "6280000000001",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });

  const instructorTech = await prisma.user.upsert({
    where: { email: "pengajar.ti@educore.example" },
    update: {},
    create: {
      name: "Pengajar TI (Sintetis)",
      email: "pengajar.ti@educore.example",
      phone: "6280000000002",
      passwordHash: demoPasswordHash,
      role: "INSTRUCTOR",
    },
  });

  const instructorBiz = await prisma.user.upsert({
    where: { email: "pengajar.akuntansi@educore.example" },
    update: {},
    create: {
      name: "Pengajar Akuntansi (Sintetis)",
      email: "pengajar.akuntansi@educore.example",
      phone: "6280000000003",
      passwordHash: demoPasswordHash,
      role: "INSTRUCTOR",
    },
  });

  const instructorLang = await prisma.user.upsert({
    where: { email: "pengajar.inggris@educore.example" },
    update: {},
    create: {
      name: "Pengajar Bahasa Inggris (Sintetis)",
      email: "pengajar.inggris@educore.example",
      phone: "6280000000004",
      passwordHash: demoPasswordHash,
      role: "INSTRUCTOR",
    },
  });

  const promoter = await prisma.user.upsert({
    where: { email: "promo.demo@educore.example" },
    update: {},
    create: {
      name: "Tim Promosi Demo",
      email: "promo.demo@educore.example",
      phone: "6280000000005",
      passwordHash: demoPasswordHash,
      role: "PROMOTER",
      referralCode: "PROMO10",
    },
  });

  await prisma.user.upsert({
    where: { email: "peserta.demo@educore.example" },
    update: {},
    create: {
      name: "Peserta Contoh",
      email: "peserta.demo@educore.example",
      phone: "6280000000006",
      passwordHash: demoPasswordHash,
      role: "STUDENT",
    },
  });

  const moodleBaseUrl =
    process.env.NEXT_PUBLIC_MOODLE_URL || "http://localhost:8080";

  // 3. Courses (Semua bidang dari Ringkasan.pdf, terhubung ke moodleCourseId 2..8)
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
      liveLink: null,
      lmsCourseUrl: `${moodleBaseUrl}/course/view.php?id=2`,
      moodleCourseId: 2,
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
      lmsCourseUrl: `${moodleBaseUrl}/course/view.php?id=3`,
      moodleCourseId: 3,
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
      liveLink: null,
      lmsCourseUrl: `${moodleBaseUrl}/course/view.php?id=4`,
      moodleCourseId: 4,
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
      liveLink: null,
      lmsCourseUrl: `${moodleBaseUrl}/course/view.php?id=5`,
      moodleCourseId: 5,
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
      liveLink: null,
      lmsCourseUrl: `${moodleBaseUrl}/course/view.php?id=6`,
      moodleCourseId: 6,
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
      liveLink: null,
      lmsCourseUrl: `${moodleBaseUrl}/course/view.php?id=7`,
      moodleCourseId: 7,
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
      liveLink: null,
      lmsCourseUrl: `${moodleBaseUrl}/course/view.php?id=8`,
      moodleCourseId: 8,
      scheduleNote: "Senin & Kamis 16.30 WIB (Live Interaktif)",
      instructorId: instructorLang.id,
    },
  ];

  const createdCourses: Record<string, string> = {};
  for (const c of coursesData) {
    const saved = await prisma.course.upsert({
      where: { slug: c.slug },
      update: { moodleCourseId: c.moodleCourseId, lmsCourseUrl: c.lmsCourseUrl },
      create: c,
    });
    createdCourses[c.slug] = saved.id;
  }

  // 4. LMS Packages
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

  // 5. Institution Leads (Sintetis)
  const existingLeadCount = await prisma.institutionLead.count();
  if (existingLeadCount === 0) {
    await prisma.institutionLead.createMany({
      data: [
        {
          institutionName: "Sekolah Contoh Alpha",
          institutionType: "Sekolah",
          contactName: "PIC Kurikulum Contoh",
          contactEmail: "kurikulum@sekolah-contoh.example",
          contactPhone: "6280000000101",
          estimatedUsers: 220,
          serviceModel: "INSTALL_PROJECT",
          packageId: createdPackages["INSTALL_PILOT"],
          domainRequested: "lms.sekolah-contoh.example",
          dbNameIsolated: "moodle_contohalpha",
          lmsVersion: "5.3.2 LTS",
          stage: "PILOT_PROJECT",
          paymentStatus: "VERIFIED",
          lastBackupAt: new Date("2026-12-03T02:00:00+07:00"),
          lastRestoreTestAt: new Date("2026-12-01T10:00:00+07:00"),
          twoFactorEnabled: true,
          httpsEnabled: true,
          notes: "Data sintetis proyek percontohan pertama.",
        },
        {
          institutionName: "Kampus Contoh Beta",
          institutionType: "Kampus",
          contactName: "PIC Akademik Contoh",
          contactEmail: "lppm@kampus-contoh.example",
          contactPhone: "6280000000102",
          estimatedUsers: 450,
          serviceModel: "RENT_MONTHLY",
          packageId: createdPackages["RENT_STARTER_MONTHLY"],
          domainRequested: "elearning.kampus-contoh.example",
          dbNameIsolated: "moodle_contohbeta",
          lmsVersion: "5.3.2 LTS",
          stage: "DEMO_SCHEDULED",
          paymentStatus: "UNPAID",
          twoFactorEnabled: true,
          httpsEnabled: true,
          notes: "Data sintetis jadwal demo lembaga.",
        },
      ],
    });
  }

  // 6. Sample Enrollments & Commission (Sintetis dengan lookupTokenHash)
  const existingEnrollmentCount = await prisma.enrollment.count();
  if (existingEnrollmentCount === 0) {
    const e1 = await prisma.enrollment.create({
      data: {
        registrationCode: "EDU-202612-001",
        lookupTokenHash: hashToken(crypto.randomBytes(24).toString("hex")),
        serviceType: "CLASS_PACKAGE",
        courseId: createdCourses["akuntansi-dasar-dan-keuangan"],
        preferredMode: "MIX_TATAP_MAYA",
        applicantName: "Peserta Contoh",
        applicantEmail: "peserta.demo@educore.example",
        applicantPhone: "6280000000006",
        applicantRole: "Mahasiswa",
        isMinor: false,
        antiJokiAgreed: true,
        privacyAgreed: true,
        referralCodeUsed: "PROMO10",
        referrerId: promoter.id,
        amountDue: 390000,
        paymentMethod: "TRANSFER",
        paymentProofNote: "Ref contoh terverifikasi",
        paymentStatus: "VERIFIED",
        verifiedAt: new Date("2026-12-03T14:20:00+07:00"),
        adminNotes: "Data sintetis terverifikasi.",
        moodleEnrolStatus: "PENDING_CONFIG",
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
        lookupTokenHash: hashToken(crypto.randomBytes(24).toString("hex")),
        serviceType: "FREE_TRIAL",
        courseId: createdCourses["teknik-informatika-algoritma-struktur-data"],
        preferredMode: "FULL_TATAP_MAYA",
        applicantName: "Peserta Trial Contoh",
        applicantEmail: "trial.contoh@educore.example",
        applicantPhone: "6280000000007",
        applicantRole: "Mahasiswa",
        isMinor: false,
        antiJokiAgreed: true,
        privacyAgreed: true,
        amountDue: 0,
        paymentMethod: "FREE_TRIAL",
        paymentStatus: "FREE",
        adminNotes: "Data sintetis kelas percobaan.",
      },
    });
  }

  // 7. Sample TOEFL Attempt (Sintetis)
  const existingToefl = await prisma.toeflAttempt.count();
  if (existingToefl === 0) {
    await prisma.toeflAttempt.create({
      data: {
        certificateCode: `TOEFL-SIM-2026-${crypto.randomBytes(16).toString("hex").toUpperCase()}`,
        verificationHash: hashToken(crypto.randomBytes(24).toString("base64url")),
        participantName: "Peserta Contoh",
        participantEmail: "peserta.demo@educore.example",
        enrollmentCode: "EDU-202612-001",
        listeningCorrect: 4,
        structureCorrect: 4,
        readingCorrect: 4,
        listeningScore: 61,
        structureScore: 61,
        readingScore: 61,
        totalScore: 610,
      },
    });
  }

  // 8. ContentPlan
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

  // 9. RoadmapMilestone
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
          isDone: true,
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

  console.log(
    `Seed selesai untuk admin=${admin.email} (adminPassword=from-env, demoPassword=from-env).`
  );
}

main()
  .catch((e) => {
    console.error("Seed error:", e instanceof Error ? e.message : "Unknown error");
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
