import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  PAYMENT_STATUS_LABELS,
  SERVICE_TYPE_LABELS,
  formatDateId,
  formatRupiah,
} from "@/lib/constants";
import { Award, BookOpen, ExternalLink, Share2, Users } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PortalSayaPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role === "ADMIN") {
    redirect("/admin");
  }

  const [myEnrollments, myToefl, myCourses, myCommissions, referredEnrollments] =
    await Promise.all([
      prisma.enrollment.findMany({
        where: { applicantEmail: user.email },
        include: { course: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.toeflAttempt.findMany({
        where: { participantEmail: user.email },
        orderBy: { completedAt: "desc" },
      }),
      user.role === "INSTRUCTOR"
        ? prisma.course.findMany({
            where: { instructorId: user.id },
            include: {
              enrollments: {
                where: { paymentStatus: { in: ["VERIFIED", "FREE"] } },
              },
            },
          })
        : Promise.resolve([]),
      user.role === "PROMOTER"
        ? prisma.commissionLedger.findMany({
            where: { promoterId: user.id },
            include: {
              enrollment: {
                select: {
                  registrationCode: true,
                  applicantName: true,
                  amountDue: true,
                },
              },
            },
            orderBy: { createdAt: "desc" },
          })
        : Promise.resolve([]),
      user.role === "PROMOTER"
        ? prisma.enrollment.findMany({
            where: { referrerId: user.id },
            orderBy: { createdAt: "desc" },
          })
        : Promise.resolve([]),
    ]);

  const totalPendingCommission = myCommissions
    .filter((c) => c.status === "PENDING")
    .reduce((a, b) => a + b.amount, 0);
  const totalPaidCommission = myCommissions
    .filter((c) => c.status === "PAID")
    .reduce((a, b) => a + b.amount, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
            Peran: {user.role}
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Halo, {user.name}
          </h1>
          <p className="text-sm text-slate-500">{user.email}</p>
        </div>

        <Link
          href="/daftar"
          className="rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-700"
        >
          Daftar Kelas Baru
        </Link>
      </div>

      {/* PROMOTER VIEW */}
      {user.role === "PROMOTER" && (
        <div className="mt-8 space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-brand-200 bg-brand-50 p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-brand-800">
                <Share2 className="h-4 w-4" /> Kode Referral Anda
              </div>
              <p className="mt-2 font-mono text-2xl font-extrabold text-brand-950">
                {user.referralCode || "-"}
              </p>
              <p className="mt-1 text-[11px] text-brand-700">
                Tautan bagikan: <code>/daftar?ref={user.referralCode}</code>
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold text-slate-500">
                Komisi Menunggu Cair
              </p>
              <p className="mt-2 text-2xl font-extrabold text-amber-600">
                {formatRupiah(totalPendingCommission)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Dari {referredEnrollments.length} peserta referral
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold text-slate-500">
                Komisi Sudah Dibayarkan
              </p>
              <p className="mt-2 text-2xl font-extrabold text-emerald-600">
                {formatRupiah(totalPaidCommission)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">
              Riwayat Komisi Referral
            </h2>
            {myCommissions.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                Belum ada komisi tercatat.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="py-2 pr-4">Kode Daftar</th>
                      <th className="py-2 pr-4">Peserta</th>
                      <th className="py-2 pr-4">Nilai Transaksi</th>
                      <th className="py-2 pr-4">Komisi</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {myCommissions.map((c) => (
                      <tr key={c.id}>
                        <td className="py-2.5 pr-4 font-mono font-semibold">
                          {c.enrollment.registrationCode}
                        </td>
                        <td className="py-2.5 pr-4">
                          {c.enrollment.applicantName}
                        </td>
                        <td className="py-2.5 pr-4">
                          {formatRupiah(c.enrollment.amountDue)}
                        </td>
                        <td className="py-2.5 pr-4 font-bold text-slate-900">
                          {formatRupiah(c.amount)}
                        </td>
                        <td className="py-2.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-semibold ${
                              c.status === "PAID"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {c.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* INSTRUCTOR VIEW */}
      {user.role === "INSTRUCTOR" && (
        <div className="mt-8 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Users className="h-5 w-5 text-brand-600" /> Kelas yang Anda Ampu
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {myCourses.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <span className="rounded bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700">
                  {c.category}
                </span>
                <h3 className="mt-2 text-base font-bold text-slate-900">
                  {c.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{c.scheduleNote}</p>
                <p className="mt-3 text-xs font-semibold text-slate-700">
                  Peserta Aktif Terverifikasi: {c.enrollments.length} orang
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {c.lmsCourseUrl && (
                    <a
                      href={c.lmsCourseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Buka LMS <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {c.liveLink && (
                    <a
                      href={c.liveLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      Link {c.livePlatform} <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STUDENT / ENROLLMENTS VIEW */}
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <BookOpen className="h-5 w-5 text-brand-600" /> Kelas & Pendaftaran
            Saya
          </h2>
          {myEnrollments.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              Belum ada pendaftaran atas email {user.email}.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {myEnrollments.map((en) => {
                const st = PAYMENT_STATUS_LABELS[en.paymentStatus] || {
                  label: en.paymentStatus,
                  color: "bg-slate-100 text-slate-700",
                };
                const unlocked =
                  en.paymentStatus === "VERIFIED" ||
                  en.paymentStatus === "FREE";
                return (
                  <div
                    key={en.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-slate-500">
                        {en.registrationCode}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${st.color}`}
                      >
                        {st.label}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-slate-900">
                      {en.course?.title ||
                        en.requestedTopic ||
                        SERVICE_TYPE_LABELS[en.serviceType]}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDateId(en.createdAt)} ·{" "}
                      {en.amountDue === 0
                        ? "Gratis"
                        : formatRupiah(en.amountDue)}
                    </p>
                    {unlocked && en.course && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {en.course.lmsCourseUrl && (
                          <a
                            href={en.course.lmsCourseUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Akses LMS <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        {en.course.liveLink && (
                          <a
                            href={en.course.liveLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
                          >
                            Sesi {en.course.livePlatform}{" "}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Award className="h-5 w-5 text-amber-600" /> Sertifikat Simulasi
            TOEFL ITP
          </h2>
          {myToefl.length === 0 ? (
            <div className="mt-3 text-sm text-slate-500">
              <p>Belum ada riwayat tes simulasi TOEFL.</p>
              <Link
                href="/toefl"
                className="mt-3 inline-block rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white"
              >
                Ikuti Simulasi TOEFL Sekarang
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {myToefl.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 p-4"
                >
                  <div>
                    <p className="font-mono text-xs font-bold text-brand-700">
                      {t.certificateCode}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDateId(t.completedAt)}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      L: {t.listeningScore} · S: {t.structureScore} · R:{" "}
                      {t.readingScore}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-extrabold text-slate-900">
                      {t.totalScore}
                    </span>
                    <span className="block text-[10px] text-slate-500">
                      Simulasi ITP
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
