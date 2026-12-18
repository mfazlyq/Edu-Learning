ALTER TABLE "SiteSetting"
  ADD COLUMN IF NOT EXISTS "enableExcelCourse" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS "ExcelModuleProgress" (
  "id" TEXT NOT NULL,
  "enrollmentCode" TEXT NOT NULL,
  "moduleNumber" INTEGER NOT NULL,
  "score" INTEGER NOT NULL,
  "passed" BOOLEAN NOT NULL DEFAULT false,
  "feedbackJson" TEXT NOT NULL,
  "attemptsCount" INTEGER NOT NULL DEFAULT 1,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "ExcelModuleProgress_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ExcelModuleProgress_moduleNumber_check" CHECK ("moduleNumber" >= 1 AND "moduleNumber" <= 5),
  CONSTRAINT "ExcelModuleProgress_score_check" CHECK ("score" >= 0 AND "score" <= 100)
);

CREATE UNIQUE INDEX IF NOT EXISTS "ExcelModuleProgress_enrollmentCode_moduleNumber_key"
  ON "ExcelModuleProgress" ("enrollmentCode", "moduleNumber");

CREATE INDEX IF NOT EXISTS "ExcelModuleProgress_enrollmentCode_idx"
  ON "ExcelModuleProgress" ("enrollmentCode");

CREATE TABLE IF NOT EXISTS "ExcelCertificate" (
  "id" TEXT NOT NULL,
  "certificateCode" TEXT NOT NULL,
  "verificationHash" TEXT,
  "enrollmentCode" TEXT NOT NULL,
  "participantName" TEXT NOT NULL,
  "participantEmail" TEXT NOT NULL,
  "averageScore" INTEGER NOT NULL,
  "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "ExcelCertificate_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "ExcelCertificate_certificateCode_key"
  ON "ExcelCertificate" ("certificateCode");

CREATE UNIQUE INDEX IF NOT EXISTS "ExcelCertificate_verificationHash_key"
  ON "ExcelCertificate" ("verificationHash");

CREATE UNIQUE INDEX IF NOT EXISTS "ExcelCertificate_enrollmentCode_key"
  ON "ExcelCertificate" ("enrollmentCode");

CREATE TABLE IF NOT EXISTS "ExcelTestimonial" (
  "id" TEXT NOT NULL,
  "enrollmentCode" TEXT NOT NULL,
  "participantName" TEXT NOT NULL,
  "displayName" TEXT NOT NULL,
  "participantRole" TEXT,
  "rating" INTEGER NOT NULL,
  "comment" TEXT NOT NULL,
  "isApproved" BOOLEAN NOT NULL DEFAULT false,
  "approvedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "ExcelTestimonial_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ExcelTestimonial_rating_check" CHECK ("rating" >= 1 AND "rating" <= 5)
);

CREATE UNIQUE INDEX IF NOT EXISTS "ExcelTestimonial_enrollmentCode_key"
  ON "ExcelTestimonial" ("enrollmentCode");

CREATE INDEX IF NOT EXISTS "ExcelTestimonial_isApproved_createdAt_idx"
  ON "ExcelTestimonial" ("isApproved", "createdAt");
