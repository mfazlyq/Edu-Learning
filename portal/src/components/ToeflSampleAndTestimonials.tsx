import { Award, CheckCircle2, FileImage, ShieldCheck } from "lucide-react";
import { SITE_PROFILE } from "@/lib/site-profile";

export default function ToeflSampleAndTestimonials() {
  const sampleImagePath = SITE_PROFILE.sampleCertificate.imagePath;
  const testimonials = SITE_PROFILE.testimonials;

  return (
    <div className="space-y-8">
      {/* Section Contoh Sertifikat */}
      <section
        aria-labelledby="contoh-sertifikat-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-900">
              <Award className="h-3.5 w-3.5" />
              Pratinjau Output Sertifikat
            </span>
            <h2
              id="contoh-sertifikat-heading"
              className="mt-2 text-xl font-extrabold text-slate-900"
            >
              Contoh Sertifikat TOEFL ITP® Prediction
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Sertifikat PDF berorientasi landscape diterbitkan oleh{" "}
              {SITE_PROFILE.brandName} dengan skor tertinggi dari 2x
              kesempatan tes serta kode &amp; token verifikasi digital.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-4 w-4" />
            Terverifikasi Token
          </span>
        </div>

        <div className="mt-5">
          {sampleImagePath ? (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={sampleImagePath}
                alt="Contoh Sertifikat TOEFL ITP Prediction PT. Digilearn Technology Indonesia (data disamarkan)"
                className="mx-auto max-h-[420px] w-auto rounded-lg object-contain shadow-sm"
              />
              <p className="mt-2 text-center text-xs text-slate-500">
                *Data peserta pada gambar contoh telah disamarkan untuk menjaga
                privasi.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-amber-300 bg-amber-50/50 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                <FileImage className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-bold text-slate-900">
                Slot Gambar Contoh Sertifikat (Data Disamarkan)
              </p>
              <p className="mx-auto mt-1 max-w-xl text-xs leading-relaxed text-amber-900">
                {SITE_PROFILE.placeholders.sampleCertificateFile}
              </p>
              <div className="mx-auto mt-4 flex max-w-xl flex-wrap items-center justify-center gap-2 text-[11px] text-slate-700">
                <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Nama Peserta &amp; Tanggal Tes
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Skor Section 1, 2, 3 &amp; Total (310–677)
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Kode Credential &amp; Link Verifikasi
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section Testimoni: hanya tampil jika data testimoni nyata tersedia (tidak pernah membuat testimoni palsu) */}
      {testimonials.length > 0 && (
        <section
          aria-labelledby="testimoni-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
        >
          <h2
            id="testimoni-heading"
            className="text-xl font-extrabold text-slate-900"
          >
            Testimoni Peserta
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((t) => (
              <blockquote
                key={t.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs leading-relaxed text-slate-700"
              >
                <p>&ldquo;{t.quote}&rdquo;</p>
                <footer className="mt-3 border-t border-slate-200 pt-2">
                  <p className="font-bold text-slate-900">{t.name}</p>
                  <p className="text-slate-500">
                    {t.role}
                    {t.scoreSummary ? ` · ${t.scoreSummary}` : ""}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
