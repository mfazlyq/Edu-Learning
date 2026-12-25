export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "***";
  const prefix = local.slice(0, 2);
  return `${prefix}***@${domain}`;
}

export function maskPhone(phone: string): string {
  if (phone.length < 6) return "****";
  return `${phone.slice(0, 4)}****${phone.slice(-3)}`;
}

export function maskName(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => (part.length <= 2 ? part : `${part[0]}${"*".repeat(Math.min(4, part.length - 1))}`))
    .join(" ");
}

export interface CourseWithInstructor {
  id: string;
  slug: string;
  title: string;
  category: string;
  audience: string;
  description: string;
  syllabus: string;
  learningMode: string;
  priceSingle: number;
  pricePackage: number;
  trialAvailable: boolean;
  livePlatform: string;
  scheduleNote: string;
  moodleCourseId: number | null;
  instructor: { id: string; name: string } | null;
}

export function toPublicCourseDto(course: CourseWithInstructor) {
  return {
    id: course.id,
    slug: course.slug,
    title: course.title,
    category: course.category,
    audience: course.audience,
    description: course.description,
    syllabus: course.syllabus,
    learningMode: course.learningMode,
    priceSingle: course.priceSingle,
    pricePackage: course.pricePackage,
    trialAvailable: course.trialAvailable,
    livePlatform: course.livePlatform,
    scheduleNote: course.scheduleNote,
    moodleCourseId: course.moodleCourseId,
    instructor: course.instructor
      ? { id: course.instructor.id, name: course.instructor.name }
      : null,
  };
}

export interface EnrollmentRecordForDto {
  id: string;
  registrationCode: string;
  serviceType: string;
  preferredMode: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  applicantRole: string;
  requestedTopic: string | null;
  amountDue: number;
  promoThemeApplied?: string | null;
  promoDiscountPctApplied?: number;
  paymentMethod: string;
  paymentProofNote: string | null;
  paymentStatus: string;
  moodleEnrolStatus: string;
  toeflMaxAttempts?: number;
  assignedToeflPackId?: string | null;
  createdAt: Date;
  course: {
    id: string;
    title: string;
    category: string;
    livePlatform: string;
    liveLink: string | null;
    lmsCourseUrl: string | null;
    moodleCourseId: number | null;
    scheduleNote: string;
  } | null;
}

export function toPublicEnrollmentDto(en: EnrollmentRecordForDto) {
  const unlocked =
    en.paymentStatus === "VERIFIED" || en.paymentStatus === "FREE";

  return {
    id: en.id,
    registrationCode: en.registrationCode,
    serviceType: en.serviceType,
    preferredMode: en.preferredMode,
    applicantName: en.applicantName,
    applicantEmailMasked: maskEmail(en.applicantEmail),
    applicantPhoneMasked: maskPhone(en.applicantPhone),
    applicantRole: en.applicantRole,
    requestedTopic: en.requestedTopic,
    amountDue: en.amountDue,
    promoThemeApplied: en.promoThemeApplied ?? null,
    promoDiscountPctApplied: en.promoDiscountPctApplied ?? 0,
    paymentMethod: en.paymentMethod,
    hasPaymentProof: Boolean(en.paymentProofNote),
    paymentStatus: en.paymentStatus,
    moodleEnrolStatus: en.moodleEnrolStatus,
    toeflMaxAttempts: en.toeflMaxAttempts ?? 2,
    assignedToeflPackId: en.assignedToeflPackId ?? null,
    createdAt: en.createdAt,
    course: en.course
      ? {
          id: en.course.id,
          title: en.course.title,
          category: en.course.category,
          livePlatform: en.course.livePlatform,
          scheduleNote: en.course.scheduleNote,
          liveLink: unlocked ? en.course.liveLink : null,
          lmsCourseUrl: unlocked ? en.course.lmsCourseUrl : null,
          moodleCourseId: unlocked ? en.course.moodleCourseId : null,
        }
      : null,
  };
}

export interface ToeflAttemptRecord {
  certificateCode: string;
  participantName: string;
  packId?: string;
  isPreviewOnly?: boolean;
  attemptNumber?: number;
  listeningScore: number;
  structureScore: number;
  readingScore: number;
  totalScore: number;
  completedAt: Date;
}

export function toPublicToeflVerificationDto(attempt: ToeflAttemptRecord) {
  return {
    certificateCode: attempt.certificateCode,
    participantName: attempt.participantName,
    participantNameMasked: maskName(attempt.participantName),
    packId: attempt.packId ?? "quick-sim",
    isPreviewOnly: Boolean(attempt.isPreviewOnly),
    attemptNumber: attempt.attemptNumber ?? 1,
    listeningScore: attempt.listeningScore,
    structureScore: attempt.structureScore,
    readingScore: attempt.readingScore,
    totalScore: attempt.totalScore,
    completedAt: attempt.completedAt,
    isOfficialEtsScore: false,
    disclaimer:
      "Hasil ini adalah simulasi prediksi internal PT. Digilearn Technology Indonesia, bukan skor resmi TOEFL ITP atau sertifikasi ETS.",
  };
}
