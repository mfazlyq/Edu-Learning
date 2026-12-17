ALTER TABLE "Enrollment"
  ADD COLUMN IF NOT EXISTS "toeflCompleted" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "ToeflAttempt"
  ADD COLUMN IF NOT EXISTS "verificationTokenEnc" TEXT;

-- Tandai pendaftaran TOEFL yang sudah menghabiskan seluruh kuota percobaan agar alumni bisa mendaftar ulang
UPDATE "Enrollment" e
SET "toeflCompleted" = true
WHERE e."serviceType" = 'TOEFL_PREDICTION'
  AND (
    SELECT COUNT(*)
    FROM "ToeflAttempt" t
    WHERE t."enrollmentCode" = e."registrationCode"
      AND t."isPreviewOnly" = false
  ) >= e."toeflMaxAttempts";

DROP INDEX IF EXISTS "Enrollment_active_unique_idx";

CREATE UNIQUE INDEX "Enrollment_active_unique_idx"
ON "Enrollment" (LOWER("applicantEmail"), "serviceType", COALESCE("courseId", '__NONE__'))
WHERE "paymentStatus" IN ('FREE', 'PENDING_PAYMENT', 'WAITING_VERIFICATION', 'VERIFIED')
  AND "toeflCompleted" = false;
