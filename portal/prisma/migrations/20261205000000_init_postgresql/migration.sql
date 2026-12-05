-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "SiteSetting" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "businessName" TEXT NOT NULL DEFAULT 'EduCore',
    "tagline" TEXT NOT NULL DEFAULT 'Pendampingan Belajar Digital, Tes Prediksi TOEFL & Layanan Instalasi dan Sewa LMS',
    "whatsappNumber" TEXT NOT NULL DEFAULT '6280000000000',
    "supportEmail" TEXT NOT NULL DEFAULT 'support@educore.local',
    "bankName" TEXT NOT NULL DEFAULT 'BANK-CONTOH',
    "bankAccountNumber" TEXT NOT NULL DEFAULT '0000000000',
    "bankAccountName" TEXT NOT NULL DEFAULT 'EduCore Demo Account',
    "qrisLabel" TEXT NOT NULL DEFAULT 'QRIS EduCore Demo',
    "moodleTrademarkNoticeAccepted" BOOLEAN NOT NULL DEFAULT false,
    "targetLeads" INTEGER NOT NULL DEFAULT 100,
    "targetTrials" INTEGER NOT NULL DEFAULT 40,
    "targetPaid" INTEGER NOT NULL DEFAULT 15,
    "targetDemos" INTEGER NOT NULL DEFAULT 3,
    "defaultReferralCommissionPct" INTEGER NOT NULL DEFAULT 10,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSetting_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'STUDENT',
    "referralCode" TEXT,
    "moodleUserId" INTEGER,
    "moodleUsername" TEXT,
    "isMinor" BOOLEAN NOT NULL DEFAULT false,
    "guardianName" TEXT,
    "guardianPhone" TEXT,
    "guardianConsent" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Course" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "audience" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "syllabus" TEXT NOT NULL,
    "learningMode" TEXT NOT NULL,
    "priceSingle" INTEGER NOT NULL,
    "pricePackage" INTEGER NOT NULL,
    "trialAvailable" BOOLEAN NOT NULL DEFAULT true,
    "livePlatform" TEXT NOT NULL DEFAULT 'Google Meet',
    "liveLink" TEXT,
    "lmsCourseUrl" TEXT,
    "moodleCourseId" INTEGER,
    "scheduleNote" TEXT NOT NULL,
    "instructorId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Course_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Enrollment" (
    "id" TEXT NOT NULL,
    "registrationCode" TEXT NOT NULL,
    "lookupTokenHash" TEXT,
    "serviceType" TEXT NOT NULL,
    "courseId" TEXT,
    "requestedTopic" TEXT,
    "preferredMode" TEXT NOT NULL DEFAULT 'MIX_TATAP_MAYA',
    "applicantName" TEXT NOT NULL,
    "applicantEmail" TEXT NOT NULL,
    "applicantPhone" TEXT NOT NULL,
    "applicantRole" TEXT NOT NULL DEFAULT 'Mahasiswa',
    "isMinor" BOOLEAN NOT NULL DEFAULT false,
    "guardianName" TEXT,
    "guardianPhone" TEXT,
    "guardianConsent" BOOLEAN NOT NULL DEFAULT false,
    "antiJokiAgreed" BOOLEAN NOT NULL DEFAULT true,
    "privacyAgreed" BOOLEAN NOT NULL DEFAULT true,
    "referralCodeUsed" TEXT,
    "referrerId" TEXT,
    "amountDue" INTEGER NOT NULL DEFAULT 0,
    "paymentMethod" TEXT NOT NULL DEFAULT 'TRANSFER',
    "paymentProofNote" TEXT,
    "paymentStatus" TEXT NOT NULL DEFAULT 'PENDING_PAYMENT',
    "verifiedAt" TIMESTAMP(3),
    "adminNotes" TEXT,
    "moodleEnrolStatus" TEXT NOT NULL DEFAULT 'NOT_SYNCED',
    "moodleSyncedAt" TIMESTAMP(3),
    "moodleSyncError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Enrollment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LmsPackage" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "serviceModel" TEXT NOT NULL,
    "maxUsers" INTEGER NOT NULL,
    "price" INTEGER NOT NULL,
    "features" TEXT NOT NULL,
    "isRecommended" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "LmsPackage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InstitutionLead" (
    "id" TEXT NOT NULL,
    "institutionName" TEXT NOT NULL,
    "institutionType" TEXT NOT NULL,
    "contactName" TEXT NOT NULL,
    "contactEmail" TEXT NOT NULL,
    "contactPhone" TEXT NOT NULL,
    "estimatedUsers" INTEGER NOT NULL DEFAULT 100,
    "serviceModel" TEXT NOT NULL,
    "packageId" TEXT,
    "domainRequested" TEXT,
    "dbNameIsolated" TEXT,
    "lmsVersion" TEXT NOT NULL DEFAULT '5.3.2 LTS',
    "stage" TEXT NOT NULL DEFAULT 'LEAD',
    "paymentStatus" TEXT NOT NULL DEFAULT 'UNPAID',
    "lastBackupAt" TIMESTAMP(3),
    "lastRestoreTestAt" TIMESTAMP(3),
    "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT true,
    "httpsEnabled" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InstitutionLead_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ToeflAttempt" (
    "id" TEXT NOT NULL,
    "certificateCode" TEXT NOT NULL,
    "verificationHash" TEXT,
    "participantName" TEXT NOT NULL,
    "participantEmail" TEXT NOT NULL,
    "enrollmentCode" TEXT,
    "listeningCorrect" INTEGER NOT NULL,
    "structureCorrect" INTEGER NOT NULL,
    "readingCorrect" INTEGER NOT NULL,
    "listeningScore" INTEGER NOT NULL,
    "structureScore" INTEGER NOT NULL,
    "readingScore" INTEGER NOT NULL,
    "totalScore" INTEGER NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ToeflAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContentPlan" (
    "id" TEXT NOT NULL,
    "weekLabel" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PLANNED',
    "leadsGenerated" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContentPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoadmapMilestone" (
    "id" TEXT NOT NULL,
    "track" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "doneCriteria" TEXT NOT NULL,
    "isDone" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "RoadmapMilestone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommissionLedger" (
    "id" TEXT NOT NULL,
    "promoterId" TEXT NOT NULL,
    "enrollmentId" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommissionLedger_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MoodleSyncLog" (
    "id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "detail" TEXT NOT NULL,
    "userId" TEXT,
    "courseId" TEXT,
    "enrollmentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MoodleSyncLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT,
    "actorRole" TEXT,
    "action" TEXT NOT NULL,
    "targetType" TEXT NOT NULL,
    "targetId" TEXT,
    "ipAddress" TEXT,
    "metadata" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_referralCode_key" ON "User"("referralCode");

-- CreateIndex
CREATE UNIQUE INDEX "User_moodleUserId_key" ON "User"("moodleUserId");

-- CreateIndex
CREATE UNIQUE INDEX "Course_slug_key" ON "Course"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Enrollment_registrationCode_key" ON "Enrollment"("registrationCode");

-- CreateIndex
CREATE UNIQUE INDEX "Enrollment_lookupTokenHash_key" ON "Enrollment"("lookupTokenHash");

-- CreateIndex
CREATE INDEX "Enrollment_applicantEmail_idx" ON "Enrollment"("applicantEmail");

-- CreateIndex
CREATE INDEX "Enrollment_paymentStatus_idx" ON "Enrollment"("paymentStatus");

-- CreateIndex
CREATE UNIQUE INDEX "LmsPackage_code_key" ON "LmsPackage"("code");

-- CreateIndex
CREATE UNIQUE INDEX "ToeflAttempt_certificateCode_key" ON "ToeflAttempt"("certificateCode");

-- CreateIndex
CREATE UNIQUE INDEX "ToeflAttempt_verificationHash_key" ON "ToeflAttempt"("verificationHash");

-- CreateIndex
CREATE UNIQUE INDEX "CommissionLedger_enrollmentId_key" ON "CommissionLedger"("enrollmentId");

-- CreateIndex
CREATE INDEX "AuditLog_action_createdAt_idx" ON "AuditLog"("action", "createdAt");

-- AddForeignKey
ALTER TABLE "Course" ADD CONSTRAINT "Course_instructorId_fkey" FOREIGN KEY ("instructorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_referrerId_fkey" FOREIGN KEY ("referrerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstitutionLead" ADD CONSTRAINT "InstitutionLead_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "LmsPackage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommissionLedger" ADD CONSTRAINT "CommissionLedger_promoterId_fkey" FOREIGN KEY ("promoterId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommissionLedger" ADD CONSTRAINT "CommissionLedger_enrollmentId_fkey" FOREIGN KEY ("enrollmentId") REFERENCES "Enrollment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MoodleSyncLog" ADD CONSTRAINT "MoodleSyncLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MoodleSyncLog" ADD CONSTRAINT "MoodleSyncLog_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MoodleSyncLog" ADD CONSTRAINT "MoodleSyncLog_enrollmentId_fkey" FOREIGN KEY ("enrollmentId") REFERENCES "Enrollment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

