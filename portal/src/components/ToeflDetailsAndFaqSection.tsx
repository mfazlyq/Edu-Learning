import { BookOpen, HelpCircle, ListChecks } from "lucide-react";
import { SITE_PROFILE, TOEFL_FAQS } from "@/lib/site-profile";

export default function ToeflDetailsAndFaqSection() {
  return (
    <section
      id="detail-tes-faq"
      aria-labelledby="detail-tes-heading"
      className="no-print mt-10 space-y-8 scroll-mt-24"
    >
      {/* Detail Tes */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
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
              <strong>Syarat Perangkat &amp; Audio:</strong> Browser modern
              (desktop/mobile), internet stabil, serta headset/speaker untuk
              Listening.{" "}
              <span className="text-amber-800">
                {SITE_PROFILE.placeholders.deviceMinimums}
              </span>
            </p>
          </div>
          <div>
            <p>
              <strong>Kebijakan Refund, Reschedule &amp; Gangguan Teknis:</strong>{" "}
              <span className="text-amber-800">
                {SITE_PROFILE.placeholders.refundReschedulePolicy}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* FAQ */}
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

        <div className="mt-5 divide-y divide-slate-200">
          {TOEFL_FAQS.map((faq) => (
            <details
              key={faq.id}
              className="group py-3.5 open:pb-4"
              open={faq.id === "cpns-bumn-beasiswa"}
            >
              <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-sm font-bold text-slate-900 transition hover:text-brand-700">
                <span>{faq.question}</span>
                <span className="mt-0.5 shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 group-open:bg-brand-100 group-open:text-brand-800">
                  <span className="group-open:hidden">+</span>
                  <span className="hidden group-open:inline">−</span>
                </span>
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
