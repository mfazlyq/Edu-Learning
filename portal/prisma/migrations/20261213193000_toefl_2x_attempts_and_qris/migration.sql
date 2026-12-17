ALTER TABLE "SiteSetting" ADD COLUMN IF NOT EXISTS "qrisPayload" TEXT;

ALTER TABLE "Enrollment"
  ADD COLUMN IF NOT EXISTS "toeflMaxAttempts" INTEGER NOT NULL DEFAULT 2,
  ADD COLUMN IF NOT EXISTS "assignedToeflPackId" TEXT;

ALTER TABLE "ToeflAttempt"
  ADD COLUMN IF NOT EXISTS "packId" TEXT NOT NULL DEFAULT 'quick-sim',
  ADD COLUMN IF NOT EXISTS "isPreviewOnly" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "attemptNumber" INTEGER NOT NULL DEFAULT 1;

CREATE INDEX IF NOT EXISTS "ToeflAttempt_enrollmentCode_isPreviewOnly_idx"
  ON "ToeflAttempt"("enrollmentCode", "isPreviewOnly");
