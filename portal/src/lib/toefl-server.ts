import type { Prisma, PrismaClient } from "@prisma/client";
import {
  decryptAdminToken,
  encryptAdminToken,
  generateLookupToken,
  hashLookupToken,
} from "@/lib/auth";

type DbClient = PrismaClient | Prisma.TransactionClient;

/**
 * Mengambil seluruh percobaan TOEFL berbayar untuk satu enrollmentCode,
 * menentukan skor tertinggi (bestAttempt), menjaga token verifikasi stabil,
 * serta mengecek apakah peserta sudah mengisi testimoni wajib (1x per pendaftaran).
 */
export async function resolveBestAttemptAndGate(
  db: DbClient,
  enrollmentCode: string
) {
  const [attempts, existingTestimonial] = await Promise.all([
    db.toeflAttempt.findMany({
      where: {
        enrollmentCode,
        isPreviewOnly: false,
      },
      orderBy: [{ attemptNumber: "asc" }, { completedAt: "asc" }],
    }),
    db.toeflTestimonial.findUnique({
      where: { enrollmentCode },
      select: { id: true, isApproved: true, rating: true },
    }),
  ]);

  const sortedBest = [...attempts].sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    return b.completedAt.getTime() - a.completedAt.getTime();
  });
  const bestAttempt = sortedBest[0] || null;

  let bestVerificationToken = "";
  if (bestAttempt) {
    const preservedToken = decryptAdminToken(bestAttempt.verificationTokenEnc);
    if (preservedToken) {
      bestVerificationToken = preservedToken;
    } else {
      bestVerificationToken = generateLookupToken();
      await db.toeflAttempt.update({
        where: { id: bestAttempt.id },
        data: {
          verificationHash: hashLookupToken(bestVerificationToken),
          verificationTokenEnc: encryptAdminToken(bestVerificationToken),
        },
      });
    }
  }

  const hasTestimonial = Boolean(existingTestimonial);
  const requiresTestimonial = attempts.length >= 1 && !hasTestimonial;

  return {
    attempts,
    bestAttempt,
    bestVerificationToken,
    hasTestimonial,
    requiresTestimonial,
  };
}
