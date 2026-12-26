export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateId(dateInput: Date | string | null | undefined): string {
  if (!dateInput) return "-";
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);
}

export function normalizePhoneDigits(phone: string): string {
  const cleaned = phone.replace(/[^\d]/g, "");
  return cleaned.startsWith("0") ? `62${cleaned.slice(1)}` : cleaned;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const normalized = normalizePhoneDigits(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export const LEARNING_MODES = {
  FULL_SELF_STUDY: {
    code: "FULL_SELF_STUDY",
    label: "Full Self Study",
    wayOfLearning: "Mandiri di LMS",
    materials: "Video, modul, kuis",
    schedule: "Bebas",
    mentoring: "Forum tanya jawab",
    audienceFit: "Peserta yang mandiri",
    priceTier: "Paling rendah",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  MIX_TATAP_MAYA: {
    code: "MIX_TATAP_MAYA",
    label: "Mix Tatap Maya & Self Study",
    wayOfLearning: "Mandiri di LMS ditambah sesi live",
    materials: "Video, modul, kuis, pembahasan live",
    schedule: "Sebagian terjadwal",
    mentoring: "Forum dan sesi diskusi",
    audienceFit: "Peserta yang butuh fleksibilitas dan arahan",
    priceTier: "Menengah",
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
  },
  FULL_TATAP_MAYA: {
    code: "FULL_TATAP_MAYA",
    label: "Full Tatap Maya",
    wayOfLearning: "Seluruh pertemuan live",
    materials: "Penjelasan live, modul, latihan",
    schedule: "Terjadwal penuh",
    mentoring: "Langsung di setiap pertemuan",
    audienceFit: "Peserta yang butuh bimbingan intensif",
    priceTier: "Paling tinggi",
    badgeColor: "bg-purple-50 text-purple-700 border-purple-200",
  },
} as const;

export const SERVICE_TYPE_LABELS: Record<string, string> = {
  CLASS_SINGLE: "Kelas Satuan",
  CLASS_PACKAGE: "Paket Kelas",
  FREE_TRIAL: "Kelas Percobaan Gratis",
  CUSTOM_REQUEST: "Request Topik Khusus",
  TOEFL_PREDICTION: "TOEFL ITP Prediction Test",
  EXCEL_COURSE: "Kursus Excel (Tes Kerja & Kantoran)",
};

export const PAYMENT_STATUS_LABELS: Record<
  string,
  { label: string; color: string }
> = {
  FREE: { label: "Gratis (Trial)", color: "bg-emerald-100 text-emerald-800" },
  PENDING_PAYMENT: {
    label: "Menunggu Pembayaran",
    color: "bg-amber-100 text-amber-800",
  },
  WAITING_VERIFICATION: {
    label: "Menunggu Verifikasi Admin",
    color: "bg-blue-100 text-blue-800",
  },
  VERIFIED: { label: "Terverifikasi", color: "bg-green-100 text-green-800" },
  REJECTED: { label: "Ditolak / Revisi", color: "bg-red-100 text-red-800" },
};

export const INSTITUTION_STAGE_LABELS: Record<string, string> = {
  LEAD: "Prospek Masuk",
  DEMO_SCHEDULED: "Demo Terjadwal",
  PILOT_PROJECT: "Proyek Percontohan",
  ACTIVE_TENANT: "Klien Sewa Aktif",
  HANDOVER_DONE: "Serah Terima Selesai",
};

export const CONTENT_CATEGORY_LABELS: Record<string, string> = {
  TIPS_BELAJAR: "Tips Belajar (Target 2/mgg)",
  CUPLIKAN_KELAS: "Cuplikan Kelas (Target 1/mgg)",
  SOAL_LATIHAN: "Soal Latihan (Target 1/mgg)",
  AJAKAN_DAFTAR: "Ajakan Daftar (Target 1/mgg)",
};

export const COURSE_CATEGORIES = [
  "Semua",
  "Akuntansi",
  "Manajemen",
  "Sistem Informasi",
  "Teknik Informatika",
  "Matematika",
  "Bahasa Inggris",
  "IPA",
] as const;

export const TOEFL_PRICE_DEFAULT = 89999;
export const EXCEL_COURSE_PRICE_DEFAULT = 49999;

export interface ToeflQuestion {
  id: string;
  section: "LISTENING" | "STRUCTURE" | "READING";
  prompt: string;
  context?: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export const TOEFL_SIMULATION_QUESTIONS: ToeflQuestion[] = [
  // SECTION 1: LISTENING (Simulasi Transkrip Audio)
  {
    id: "L1",
    section: "LISTENING",
    context:
      '[Audio Transcript] Woman: "Did you get a chance to review the financial statement before the seminar?" Man: "I wish I had, but the printer in the lab broke down right before class."',
    prompt: "What does the man mean?",
    options: [
      "He already reviewed the financial statement.",
      "He could not print and review the document in time.",
      "He fixed the lab printer after the seminar.",
      "He forgot where the seminar room was.",
    ],
    answerIndex: 1,
    explanation:
      '"I wish I had" menunjukkan pengandaian bahwa ia belum sempat meninjau dokumen karena printer rusak.',
  },
  {
    id: "L2",
    section: "LISTENING",
    context:
      '[Audio Transcript] Man: "Are we still meeting in Room 204 for the calculus tutorial?" Woman: "Actually, the coordinator moved us to the auditorium because forty students signed up."',
    prompt: "Why was the meeting location changed?",
    options: [
      "Room 204 is being renovated.",
      "The coordinator cancelled the tutorial.",
      "Too many students registered for the smaller room.",
      "The auditorium has better internet access.",
    ],
    answerIndex: 2,
    explanation:
      "Empat puluh peserta mendaftar sehingga dipindahkan ke auditorium yang lebih luas.",
  },
  {
    id: "L3",
    section: "LISTENING",
    context:
      '[Audio Transcript] Woman: "I heard Prof. Hendra’s data structures assignment is due tomorrow." Man: "No, he pushed the deadline back to Friday so everyone can test their code properly."',
    prompt: "When is the assignment due now?",
    options: [
      "Yesterday",
      "Tomorrow",
      "On Friday",
      "Next Monday",
    ],
    answerIndex: 2,
    explanation:
      '"pushed the deadline back to Friday" berarti tenggat diundur ke hari Jumat.',
  },
  {
    id: "L4",
    section: "LISTENING",
    context:
      '[Audio Transcript] Man: "Should I take the full self-study package or the live mentoring option?" Woman: "If you need step-by-step feedback every week, you’d better go with live mentoring."',
    prompt: "What does the woman suggest the man do?",
    options: [
      "Choose live mentoring if he wants regular direct guidance.",
      "Avoid taking any course this semester.",
      "Take only the self-study videos without exercises.",
      "Wait until the next academic year.",
    ],
    answerIndex: 0,
    explanation:
      '"you’d better go with live mentoring" adalah saran memilih bimbingan live jika butuh umpan balik rutin.',
  },
  {
    id: "L5",
    section: "LISTENING",
    context:
      '[Audio Transcript] Lecture Excerpt: "In early accounting systems, merchants recorded transactions chronologically in a single daybook before double-entry bookkeeping standardized debit and credit ledgers in Venice."',
    prompt: "What is the main topic of the lecture excerpt?",
    options: [
      "Modern tax regulations in Europe",
      "The historical transition toward double-entry bookkeeping",
      "How to buy accounting software for small shops",
      "Why Venice banned paper ledgers",
    ],
    answerIndex: 1,
    explanation:
      "Kutipan kuliah membahas peralihan historis dari catatan kronologis tunggal ke sistem pembukuan berpasangan.",
  },

  // SECTION 2: STRUCTURE & WRITTEN EXPRESSION
  {
    id: "S1",
    section: "STRUCTURE",
    prompt:
      "Neither the instructor nor the students _______ ready for the sudden server migration yesterday.",
    options: ["was", "were", "is", "be"],
    answerIndex: 1,
    explanation:
      "Pada konstruksi 'Neither A nor B', kata kerja mengikuti subjek terdekat (the students -> jamak lampau: were).",
  },
  {
    id: "S2",
    section: "STRUCTURE",
    prompt:
      "_______ efficiently in a cloud-hosted LMS, schools must isolate each institution's database and backups.",
    options: [
      "To operate",
      "Operates",
      "Operating for",
      "Was operating",
    ],
    answerIndex: 0,
    explanation:
      "Infinitive of purpose ('To operate') tepat untuk menjelaskan tujuan di awal kalimat.",
  },
  {
    id: "S3",
    section: "STRUCTURE",
    prompt:
      "Not only _______ clear conceptual explanations, but our tutors also guide students through practice problems.",
    options: [
      "they provide",
      "do they provide",
      "providing",
      "they are provided",
    ],
    answerIndex: 1,
    explanation:
      "Frasa negatif 'Not only' di awal kalimat memicu inversi auxiliary + subjek + verb ('do they provide').",
  },
  {
    id: "S4",
    section: "STRUCTURE",
    prompt:
      "The database administrator verified _______ every backup archive could be restored without corruption.",
    options: ["what", "that", "which", "who"],
    answerIndex: 1,
    explanation:
      "Noun clause sebagai objek dari 'verified' yang merupakan pernyataan lengkap menggunakan konjungsi 'that'.",
  },
  {
    id: "S5",
    section: "STRUCTURE",
    prompt:
      "Had the campus tested the server capacity earlier, the registration portal _______ down during peak hours.",
    options: [
      "will not go",
      "would not have gone",
      "did not go",
      "is not going",
    ],
    answerIndex: 1,
    explanation:
      "Conditional sentence type 3 terbalik ('Had + S + V3') berpasangan dengan 'would not have + V3'.",
  },

  // SECTION 3: READING COMPREHENSION
  {
    id: "R1",
    section: "READING",
    context:
      "Digital learning platforms have lowered barriers for independent learners, yet completion rates in purely self-paced courses often remain low without structured milestones. Blending asynchronous modules with scheduled live discussions allows learners to review core concepts at their own pace while still receiving timely clarification on difficult topics.",
    prompt: "According to the passage, why is blending self-paced modules with live sessions effective?",
    options: [
      "It eliminates the need for any learning materials.",
      "It combines flexible self-review with timely direct clarification.",
      "It forces all students to study at midnight.",
      "It removes all assessments from the curriculum.",
    ],
    answerIndex: 1,
    explanation:
      "Teks menyatakan kombinasi modul asinkron dan sesi live memberi fleksibilitas belajar mandiri sekaligus klarifikasi tepat waktu.",
  },
  {
    id: "R2",
    section: "READING",
    context:
      "Digital learning platforms have lowered barriers for independent learners, yet completion rates in purely self-paced courses often remain low without structured milestones.",
    prompt: "The word 'barriers' in the passage is closest in meaning to:",
    options: ["obstacles", "certificates", "schedules", "rewards"],
    answerIndex: 0,
    explanation: "'Barriers' dalam konteks akses pendidikan berarti hambatan ('obstacles').",
  },
  {
    id: "R3",
    section: "READING",
    context:
      "For educational institutions adopting an open-source Learning Management System, multi-tenant isolation is critical for data governance. Rather than placing multiple schools inside a single shared database, dedicating an independent database and file storage directory to each tenant prevents cross-institution data leaks and simplifies individual backups or migrations.",
    prompt: "What is the main advantage of separate databases per school mentioned in the text?",
    options: [
      "It allows students from different schools to edit each other's grades.",
      "It prevents data leaks across institutions and eases backup management.",
      "It removes the need for HTTPS encryption.",
      "It doubles the cost of student registration.",
    ],
    answerIndex: 1,
    explanation:
      "Paragraf menjelaskan database terpisah mencegah kebocoran data lintas lembaga dan memudahkan backup atau migrasi.",
  },
  {
    id: "R4",
    section: "READING",
    context:
      "For educational institutions adopting an open-source Learning Management System, multi-tenant isolation is critical for data governance.",
    prompt: "The word 'critical' in the passage is closest in meaning to:",
    options: ["optional", "essential", "harmful", "temporary"],
    answerIndex: 1,
    explanation: "'Critical' berarti sangat penting / esensial ('essential').",
  },
  {
    id: "R5",
    section: "READING",
    context:
      "Furthermore, conducting monthly restore drills verifies that off-site backups are genuinely usable rather than merely stored on disk.",
    prompt: "Why should administrators perform monthly restore drills?",
    options: [
      "To delete old student accounts automatically",
      "To confirm that off-site backups actually work when needed",
      "To replace the need for two-factor authentication",
      "To change the LMS domain name every month",
    ],
    answerIndex: 1,
    explanation:
      "Uji pemulihan bulanan memastikan file backup benar-benar bisa dipulihkan, bukan sekadar tersimpan.",
  },
];

// Tabel konversi TOEFL ITP Level 1 (Section 1: 50 soal -> 31-68, Section 2: 40 soal -> 31-68, Section 3: 50 soal -> 31-67)
const ITP_LISTENING_50_TABLE: readonly number[] = [
  31, 31, 31, 31, 31, 31, 31, 31, 31, 32,
  33, 34, 35, 36, 37, 38, 39, 40, 41, 42,
  43, 44, 45, 45, 46, 47, 48, 48, 49, 50,
  51, 51, 52, 52, 53, 54, 54, 55, 56, 57,
  57, 58, 59, 60, 61, 62, 63, 65, 66, 67,
  68,
];

const ITP_STRUCTURE_40_TABLE: readonly number[] = [
  31, 31, 31, 31, 31, 31, 31, 31, 32, 33,
  34, 35, 36, 37, 38, 39, 40, 41, 42, 43,
  44, 45, 46, 47, 48, 49, 50, 51, 52, 53,
  54, 55, 56, 57, 58, 60, 61, 63, 65, 68,
  68,
];

const ITP_READING_50_TABLE: readonly number[] = [
  31, 31, 31, 31, 31, 31, 31, 31, 31, 31,
  32, 33, 34, 35, 36, 37, 38, 39, 40, 41,
  42, 43, 43, 44, 45, 45, 46, 46, 47, 47,
  48, 48, 49, 50, 51, 52, 52, 53, 54, 54,
  55, 56, 57, 58, 59, 60, 61, 63, 65, 66,
  67,
];

export type ToeflSectionType = "LISTENING" | "STRUCTURE" | "READING";

export function computeToeflSectionScore(
  correct: number,
  totalQuestions: number,
  section?: ToeflSectionType
): number {
  const safeCorrect = Math.max(0, Math.min(totalQuestions, Math.round(correct)));

  if (section === "LISTENING" && totalQuestions === 50) {
    return ITP_LISTENING_50_TABLE[safeCorrect] ?? 31;
  }
  if (section === "STRUCTURE" && totalQuestions === 40) {
    return ITP_STRUCTURE_40_TABLE[safeCorrect] ?? 31;
  }
  if (section === "READING" && totalQuestions === 50) {
    return ITP_READING_50_TABLE[safeCorrect] ?? 31;
  }

  const ratio = totalQuestions > 0 ? safeCorrect / totalQuestions : 0;
  const maxScaled = section === "READING" ? 67 : 68;
  return Math.round(31 + ratio * (maxScaled - 31));
}

export function computeToeflTotalScore(
  listeningScore: number,
  structureScore: number,
  readingScore: number
): number {
  return Math.round(((listeningScore + structureScore + readingScore) * 10) / 3);
}
