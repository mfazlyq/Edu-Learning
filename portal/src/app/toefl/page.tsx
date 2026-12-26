import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { resolveFeatureFlags } from "@/lib/features";
import { resolvePromoConfig } from "@/lib/promo";
import { TOEFL_FAQS } from "@/lib/site-profile";
import { TOEFL_EBOOK_CHAPTERS } from "@/lib/toefl-ebook";
import ToeflExamClient from "@/components/ToeflExamClient";
import FeatureUnavailableView, {
  AdminPreviewBanner,
} from "@/components/FeatureUnavailableView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title:
    "TOEFL ITP Prediction Test Online 2x Kesempatan + Sertifikat Terverifikasi | Digilearn",
  description:
    "Portal TOEFL ITP Prediction Test online 140 soal (Listening 50, Structure 40, Reading 50) dengan 2x kesempatan, nilai tertinggi masuk sertifikat PDF terverifikasi, plus simulasi gratis 15 soal.",
};

export default async function ToeflPage() {
  const [setting, user, approvedTestimonialsRaw] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
    getCurrentUser(),
    prisma.toeflTestimonial.findMany({
      where: { isApproved: true },
      select: {
        id: true,
        displayName: true,
        participantRole: true,
        rating: true,
        comment: true,
        totalScoreSnapshot: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      take: 24,
    }),
  ]);

  const businessName =
    setting?.businessName || "PT. Digilearn Technology Indonesia";
  const whatsappNumber = setting?.whatsappNumber || "6280000000000";
  const features = resolveFeatureFlags(setting);
  const promo = resolvePromoConfig(setting);
  const isAdmin = user?.role === "ADMIN";

  if (!features.enableToefl && !isAdmin) {
    return (
      <FeatureUnavailableView
        featureName="TOEFL ITP® Prediction Test"
        businessName={businessName}
        whatsappNumber={whatsappNumber}
        enableToefl={false}
      />
    );
  }

  const paymentSummary = {
    bankName: setting?.bankName || "BCA",
    bankAccountNumber: setting?.bankAccountNumber || "",
    bankAccountName: setting?.bankAccountName || "",
    whatsappNumber,
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: TOEFL_FAQS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  const approvedTestimonials = approvedTestimonialsRaw.map((t) => ({
    ...t,
    createdAt: t.createdAt.toISOString(),
  }));

  const ebookPreviewChapters = TOEFL_EBOOK_CHAPTERS.map((ch) =>
    ch.isPublicPreview
      ? ch
      : {
          id: ch.id,
          number: ch.number,
          title: ch.title,
          subtitle: ch.subtitle,
          readingMinutes: ch.readingMinutes,
          isPublicPreview: false,
          objectives: ch.objectives,
          concepts: [],
          drills: [],
        }
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
        }}
      />
      {!features.enableToefl && isAdmin && (
        <AdminPreviewBanner featureLabel="TOEFL ITP® Prediction Test (/toefl)" />
      )}
      <ToeflExamClient
        paymentSummary={paymentSummary}
        testimonials={approvedTestimonials}
        businessName={businessName}
        isAdmin={isAdmin}
        ebookPreviewChapters={ebookPreviewChapters}
        promo={promo}
      />
    </>
  );
}
