CREATE TABLE IF NOT EXISTS "ToeflTestimonial" (
  "id" TEXT NOT NULL,
  "enrollmentCode" TEXT NOT NULL,
  "participantName" TEXT NOT NULL,
  "displayName" TEXT NOT NULL,
  "participantRole" TEXT,
  "rating" INTEGER NOT NULL,
  "comment" TEXT NOT NULL,
  "totalScoreSnapshot" INTEGER,
  "packId" TEXT NOT NULL DEFAULT 'final-test-1',
  "isApproved" BOOLEAN NOT NULL DEFAULT false,
  "approvedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "ToeflTestimonial_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ToeflTestimonial_rating_check" CHECK ("rating" >= 1 AND "rating" <= 5)
);

CREATE UNIQUE INDEX IF NOT EXISTS "ToeflTestimonial_enrollmentCode_key"
  ON "ToeflTestimonial" ("enrollmentCode");

CREATE INDEX IF NOT EXISTS "ToeflTestimonial_isApproved_createdAt_idx"
  ON "ToeflTestimonial" ("isApproved", "createdAt");
