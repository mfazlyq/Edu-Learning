"use client";

import { useState } from "react";
import { BookOpen, HelpCircle, ListChecks } from "lucide-react";
import { SITE_PROFILE, TOEFL_FAQS } from "@/lib/site-profile";
import {
  ScrollReveal,
  SmoothAccordionItem,
} from "@/components/motion/MotionPrimitives";

export default function ToeflDetailsAndFaqSection() {
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    "cpns-bumn-beasiswa"
  );
  return (
    <section
      id="detail-tes-faq"
      aria-labelledby="detail-tes-heading"
      className="no-print mt-10 space-y-8 scroll-mt-24"
    >
      {/* Detail Tes */}
      <ScrollReveal>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:border-brand-300 hover:shadow-md sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold text-brand-700">
              <ListChecks className="h-3.5 w-3.5" />
              Spesifikasi &amp; Ketentuan Asesmen
            </span>
            <h2
              id="detail-tes-heading"
              className="mt-2 text-xl font-extrabold text-slate-900"
            >
              Detail TOEFL ITP® Prediction Test (PT. Digilearn Technology Indonesia)
            </h2>
          </div>
        </div>

        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          {SITE_PROFILE.toeflSpecs.map((spec) => (
            <div
              key={spec.label}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {spec.label}
              </dt>
              <dd className="mt-1 text-sm font-medium leading-relaxed text-slate-900">
                {spec.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700 sm:grid-cols-2">
          <div className="flex items-start gap-2">
            <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            <p>
              <strong>Syarat Perangkat &amp; Audio:</strong>{" "}
              {SITE_PROFILE.placeholders.deviceMinimums}
            </p>
          </div>
          <div>
            <p>
              <strong>Kebijakan Refund, Reschedule &amp; Gangguan Teknis:</strong>{" "}
              {SITE_PROFILE.placeholders.refundReschedulePolicy}
            </p>
          </div>
        </div>
        </div>
      </ScrollReveal>

      {/* FAQ */}
      <ScrollReveal delay={70}>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
            <HelpCircle className="h-5 w-5 text-brand-600" />
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Pertanyaan yang Sering Diajukan (FAQ)
              </h2>
              <p className="text-xs text-slate-500">
                Informasi jujur mengenai format soal, skor, sertifikat, pembayaran,
                dan batas penggunaan sertifikat Prediction.
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {TOEFL_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <SmoothAccordionItem
                  key={faq.id}
                  question={faq.question}
                  answer={faq.answer}
                  isOpen={isOpen}
                  onToggle={() => setOpenFaqId(isOpen ? null : faq.id)}
                  variant="brand"
                />
              );
            })}
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
