-- AlterTable
ALTER TABLE "SiteSetting" ALTER COLUMN "supportEmail" SET DEFAULT 'support@educore.example';

-- AlterTable
ALTER TABLE "ToeflAttempt" ADD COLUMN IF NOT EXISTS "verificationExpiresAt" TIMESTAMP(3);

-- Partial unique index PostgreSQL untuk mencegah concurrent duplicate enrollment aktif
-- Menggunakan LOWER("applicantEmail") dan COALESCE("courseId", '__NONE__') agar layanan tanpa courseId (TOEFL/CUSTOM) juga terlindungi
CREATE UNIQUE INDEX IF NOT EXISTS "Enrollment_active_unique_idx"
ON "Enrollment" (LOWER("applicantEmail"), "serviceType", COALESCE("courseId", '__NONE__'))
WHERE "paymentStatus" IN ('FREE', 'PENDING_PAYMENT', 'WAITING_VERIFICATION', 'VERIFIED');
