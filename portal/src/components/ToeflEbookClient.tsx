"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  KeyRound,
  Lock,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Unlock,
} from "lucide-react";
import {
  TOEFL_PRICE_DEFAULT,
  buildWhatsAppUrl,
  formatRupiah,
} from "@/lib/constants";
import type {
  EbookChapter,
  EbookIdiomItem,
  EbookVocabItem,
} from "@/lib/toefl-ebook";
import { TOEFL_EBOOK_META } from "@/lib/toefl-ebook";

interface ToeflEbookClientProps {
  businessName: string;
  whatsappNumber: string;
  isAdmin: boolean;
  previewChapters: EbookChapter[];
}

const SESSION_ACCESS_STORAGE_KEY = "dl_toefl_session_access";

export default function ToeflEbookClient({
  businessName,
  whatsappNumber,
  isAdmin,
  previewChapters,
}: ToeflEbookClientProps) {
  const [chapters, setChapters] = useState<EbookChapter[]>(previewChapters);
  const [vocab, setVocab] = useState<EbookVocabItem[]>([]);
  const [idioms, setIdioms] = useState<EbookIdiomItem[]>([]);
  const [unlocked, setUnlocked] = useState(false);
  const [participantName, setParticipantName] = useState("");
  const [unlockedRegCode, setUnlockedRegCode] = useState("");
  const [activeChapterId, setActiveChapterId] = useState(
    previewChapters[0]?.id || "bab-1-peta-ujian"
  );

  const [regCode, setRegCode] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState("");
  const [pendingNotice, setPendingNotice] = useState("");
  const [drillReveal, setDrillReveal] = useState<Record<string, string>>({});

  const waAdminUrl = useMemo(
    () =>
      buildWhatsAppUrl(
        whatsappNumber,
        `Halo Admin ${businessName}, saya ingin mendaftar Paket TOEFL ITP® Prediction (${formatRupiah(
          TOEFL_PRICE_DEFAULT
        )}) termasuk E-Book Panduan 5 Bab & 2x Kesempatan Tes.`
      ),
    [businessName, whatsappNumber]
  );

  const unlockWithCredentials = useCallback(
    async (codeInput: string, tokenInput: string, silentError = false) => {
      const cleanCode = codeInput.trim().toUpperCase();
      if (!cleanCode) {
        if (!silentError) {
          setUnlockError("Masukkan Kode Pendaftaran (EDU-...) Anda.");
        }
        return;
      }
      setUnlocking(true);
      setUnlockError("");
      setPendingNotice("");
      try {
        const res = await fetch("/api/toefl/ebook", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            registrationCode: cleanCode,
            accessToken: tokenInput.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          if (!silentError) {
            setUnlockError(
              data.error || "Kode pendaftaran atau token akses tidak valid."
            );
          }
          return;
        }
        if (data.unlocked) {
          setUnlocked(true);
          setParticipantName(data.participantName || "Peserta");
          setUnlockedRegCode(data.registrationCode || cleanCode);
          setChapters(data.chapters || previewChapters);
          setVocab(data.vocab || []);
          setIdioms(data.idioms || []);
          try {
            window.sessionStorage.setItem(
              SESSION_ACCESS_STORAGE_KEY,
              JSON.stringify({
                registrationCode: cleanCode,
                accessToken: tokenInput.trim(),
              })
            );
          } catch {
            // Abaikan bila storage diblokir
          }
        } else {
          setPendingNotice(
            `Pendaftaran ${data.registrationCode} berstatus ${data.paymentStatus}. Setelah diverifikasi Admin, E-Book penuh dan 2x kesempatan ujian otomatis terbuka.`
          );
        }
      } catch {
        if (!silentError) {
          setUnlockError("Gagal terhubung ke server.");
        }
      } finally {
        setUnlocking(false);
      }
    },
    [previewChapters]
  );

  useEffect(() => {
    if (isAdmin) {
      void (async () => {
        try {
          const res = await fetch("/api/toefl/ebook");
          const data = await res.json();
          if (res.ok && data.unlocked) {
            setUnlocked(true);
            setParticipantName(data.participantName || "Admin");
            setUnlockedRegCode(data.registrationCode || "ADMIN-PREVIEW");
            setChapters(data.chapters || previewChapters);
            setVocab(data.vocab || []);
            setIdioms(data.idioms || []);
          }
        } catch {
          // Abaikan
        }
      })();
      return;
    }

    try {
      const saved = window.sessionStorage.getItem(SESSION_ACCESS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          registrationCode?: string;
          accessToken?: string;
        };
        if (parsed.registrationCode) {
          setRegCode(parsed.registrationCode);
          setAccessToken(parsed.accessToken || "");
          void unlockWithCredentials(
            parsed.registrationCode,
            parsed.accessToken || "",
            true
          );
        }
      }
    } catch {
      // Abaikan
    }
  }, [isAdmin, previewChapters, unlockWithCredentials]);

  function handlePrintEbookPdf() {
    const previousTitle = document.title;
    const safeName = (participantName || "Peserta")
      .trim()
      .replace(/[\\/:*?"<>|]/g, "-");
    document.title = `E-Book TOEFL Prediction - ${safeName}`;
    window.print();
    window.setTimeout(() => {
      document.title = previousTitle;
    }, 1000);
  }

  const activeChapter =
    chapters.find((c) => c.id === activeChapterId) || chapters[0];
  const canReadActiveChapter =
    unlocked || Boolean(activeChapter?.isPublicPreview);

  return (
    <div className="bg-slate-50 pb-16">
      {/* Page-scoped print rule: memaksa E-Book dicetak A4 Portrait agar tidak terpotong oleh aturan Landscape sertifikat */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 14mm 15mm;
          }
          body {
            background: #ffffff !important;
          }
        }
      `}</style>

      {/* PRINT-ONLY COVER PAGE (Muncul rapi di halaman 1 saat Simpan PDF) */}
      {unlocked && (
        <section className="hidden min-h-[250mm] flex-col justify-between border-2 border-slate-900 p-10 print:flex [break-after:page]">
          <div>
            <div className="flex items-center justify-between border-b-2 border-amber-400 pb-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/digilearn-logo.jpg"
                alt={businessName}
                className="h-14 w-auto object-contain"
              />
              <span className="rounded-md border border-slate-300 px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-700">
                {TOEFL_EBOOK_META.edition}
              </span>
            </div>

            <div className="mt-16">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">
                OFFICIAL PARTICIPANT STUDY GUIDE
              </p>
              <h1 className="mt-3 text-4xl font-extrabold leading-tight text-slate-900">
                {TOEFL_EBOOK_META.title}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                {TOEFL_EBOOK_META.subtitle}
              </p>
            </div>

            <div className="mt-12 rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Modul Belajar Eksklusif Untuk Peserta
              </p>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {participantName}
              </p>
              <p className="mt-1 font-mono text-xs text-slate-600">
                Kode Pendaftaran: {unlockedRegCode}
              </p>
            </div>

            <div className="mt-10 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Daftar Isi Modul (5 Bab Lengkap)
              </p>
              {chapters.map((ch) => (
                <div
                  key={ch.id}
                  className="flex items-center justify-between border-b border-slate-200 py-2 text-sm"
                >
                  <span className="font-semibold text-slate-900">
                    {ch.number} — {ch.title}
                  </span>
                  <span className="text-xs text-slate-500">
                    ~{ch.readingMinutes} menit baca
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 text-[11px] leading-relaxed text-slate-500">
            <p className="font-bold text-slate-800">{businessName}</p>
            <p className="mt-1">{TOEFL_EBOOK_META.trademarkNote}</p>
          </div>
        </section>
      )}

      {/* WEB HERO & VALUE PROPOSITION */}
      <section className="no-print border-b border-slate-200 bg-gradient-to-br from-slate-900 via-brand-900 to-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-200">
                <Sparkles className="h-3.5 w-3.5" />
                Bonus Paket TOEFL Prediction ({formatRupiah(TOEFL_PRICE_DEFAULT)})
              </span>
              <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-4xl sm:leading-tight">
                {TOEFL_EBOOK_META.title}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
                Bukan hanya ujian — setiap pendaftaran paket berbayar{" "}
                <strong>{businessName}</strong> sudah termasuk akses{" "}
                <strong>E-Book Strategi 5 Bab (Siap Download PDF)</strong>{" "}
                yang dirancang khusus selaras dengan 3 paket Final Test Level 1
                (140 soal Listening, Structure, dan Reading).
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {unlocked ? (
                  <button
                    type="button"
                    onClick={handlePrintEbookPdf}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-amber-300"
                  >
                    <Download className="h-4 w-4" />
                    Download / Cetak E-Book (PDF A4)
                  </button>
                ) : (
                  <Link
                    href="/daftar?serviceType=TOEFL_PREDICTION"
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-amber-300"
                  >
                    Daftar Paket TOEFL + E-Book ({formatRupiah(TOEFL_PRICE_DEFAULT)})
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
                <Link
                  href="/toefl"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  <Award className="h-4 w-4" />
                  Ke Halaman Ujian TOEFL
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Isi Paket Lengkap {formatRupiah(TOEFL_PRICE_DEFAULT)}
                </p>
                <ul className="mt-3 space-y-2.5 text-xs text-slate-100">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>
                      <strong>E-Book 5 Bab Lengkap (PDF):</strong> Strategi
                      Listening, 12 Pola Structure, Reading &amp; Kosakata
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>
                      <strong>2x Kesempatan Tes (140 Soal):</strong> Nilai
                      tertinggi otomatis dipilih ke sertifikat
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>
                      <strong>Sertifikat Digital + Token Verifikasi:</strong>{" "}
                      Siap dilampirkan untuk lamaran kerja / kampus
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* UNLOCK BAR / STATUS */}
      <section className="no-print mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {unlocked ? (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-950 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <Unlock className="h-4 w-4" />
              </div>
              <div>
                <p className="font-bold">
                  Akses Penuh E-Book Terbuka — {participantName}
                </p>
                <p className="text-emerald-800">
                  Kode Aktif: <strong className="font-mono">{unlockedRegCode}</strong>{" "}
                  · Seluruh 5 Bab, Kosakata Akademik, dan Cetak PDF aktif.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handlePrintEbookPdf}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              Simpan sebagai PDF
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-700">
                  <KeyRound className="h-4 w-4" />
                  Buka Akses Penuh E-Book Peserta Terdaftar
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Sudah daftar &amp; disetujui Admin? Masukkan{" "}
                  <strong>Kode Pendaftaran (EDU-...)</strong> dan{" "}
                  <strong>Token Akses</strong> Anda. Pengunjung umum tetap bisa
                  membaca <strong>Bab 01 &amp; Bab 02</strong> sebagai preview gratis.
                </p>
              </div>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-5">
              <input
                type="text"
                maxLength={40}
                value={regCode}
                onChange={(e) => setRegCode(e.target.value)}
                placeholder="Kode Pendaftaran (EDU-...)"
                className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-xs uppercase"
              />
              <input
                type="text"
                maxLength={120}
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                placeholder="Token Akses Rahasia"
                className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-xs"
              />
              <button
                type="button"
                disabled={unlocking}
                onClick={() => void unlockWithCredentials(regCode, accessToken)}
                className="rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {unlocking ? "Membuka..." : "Buka E-Book Penuh"}
              </button>
            </div>

            {unlockError && (
              <p className="mt-2 text-xs font-medium text-red-600">
                {unlockError}
              </p>
            )}
            {pendingNotice && (
              <p className="mt-2 text-xs font-medium text-amber-800">
                {pendingNotice}
              </p>
            )}
          </div>
        )}
      </section>

      {/* INTERACTIVE READER (WEB) + FULL PRINT BODY (PDF) */}
      <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8 print:mt-0 print:max-w-none print:px-0">
        <div className="grid gap-8 lg:grid-cols-12 print:block">
          {/* Sidebar Daftar Isi (Hidden in print) */}
          <aside className="no-print lg:col-span-4">
            <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <BookOpen className="h-4 w-4 text-brand-600" />
                Daftar Isi Modul (5 Bab)
              </p>

              <div className="mt-4 space-y-2">
                {chapters.map((ch) => {
                  const selected = ch.id === activeChapter?.id;
                  const accessible = unlocked || ch.isPublicPreview;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setActiveChapterId(ch.id)}
                      className={`w-full rounded-xl border p-3 text-left transition ${
                        selected
                          ? "border-brand-600 bg-brand-50/70"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase text-brand-700">
                          {ch.number}
                        </span>
                        {accessible ? (
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                            {ch.isPublicPreview && !unlocked
                              ? "Preview Gratis"
                              : "Terbuka"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                            <Lock className="h-3 w-3" /> Peserta
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs font-bold text-slate-900">
                        {ch.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        ~{ch.readingMinutes} menit baca
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Main Reader Screen (Shows activeChapter interactively on screen) */}
          <div className="no-print lg:col-span-8">
            {activeChapter && (
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="border-b border-slate-100 pb-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                      {activeChapter.number} · ~{activeChapter.readingMinutes}{" "}
                      menit baca
                    </span>
                    {unlocked && (
                      <span className="font-mono text-[11px] text-slate-500">
                        {participantName} ({unlockedRegCode})
                      </span>
                    )}
                  </div>
                  <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
                    {activeChapter.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600">
                    {activeChapter.subtitle}
                  </p>
                </div>

                {/* Tujuan Belajar */}
                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Target Penguasaan Bab Ini
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-700 sm:text-sm">
                    {activeChapter.objectives.map((obj) => (
                      <li key={obj} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {canReadActiveChapter ? (
                  <div className="mt-6 space-y-6">
                    {activeChapter.concepts.map((concept) => (
                      <div
                        key={concept.title}
                        className="rounded-2xl border border-slate-200 p-5"
                      >
                        <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                          {concept.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                          {concept.summary}
                        </p>
                        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
                          {concept.bullets.map((b) => (
                            <li key={b} className="flex items-start gap-2.5">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>

                        {concept.example && (
                          <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:text-sm">
                            <p className="text-red-700">
                              <strong>✗ Salah:</strong>{" "}
                              <span className="italic">
                                {concept.example.incorrect}
                              </span>
                            </p>
                            <p className="text-emerald-800">
                              <strong>✓ Benar:</strong>{" "}
                              <span className="font-medium">
                                {concept.example.correct}
                              </span>
                            </p>
                            <p className="border-t border-slate-200 pt-2 text-xs text-slate-600">
                              <strong>Alasan:</strong>{" "}
                              {concept.example.explanation}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}

                    {activeChapter.drills && activeChapter.drills.length > 0 && (
                      <div className="rounded-2xl border border-brand-200 bg-brand-50/40 p-5">
                        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-800">
                          <FileText className="h-4 w-4" />
                          Latihan Singkat &amp; Pembahasan
                        </p>
                        <div className="mt-3 space-y-4">
                          {activeChapter.drills.map((drill, dIdx) => {
                            const key = `${activeChapter.id}-${dIdx}`;
                            const revealed = Boolean(drillReveal[key]);
                            return (
                              <div
                                key={key}
                                className="rounded-xl border border-slate-200 bg-white p-4"
                              >
                                <p className="text-sm font-semibold text-slate-900">
                                  {drill.question}
                                </p>
                                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                                  {drill.options.map((opt) => (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() =>
                                        setDrillReveal((prev) => ({
                                          ...prev,
                                          [key]: opt,
                                        }))
                                      }
                                      className={`rounded-lg border px-3 py-2 text-left text-xs transition ${
                                        drillReveal[key] === opt
                                          ? "border-brand-600 bg-brand-50 font-semibold text-brand-900"
                                          : "border-slate-200 hover:bg-slate-50"
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                                {revealed && (
                                  <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950">
                                    <strong>
                                      Jawaban Tepat ({drill.answerLabel}):
                                    </strong>{" "}
                                    {drill.analysis}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Bab 05 Vocabulary & Idioms Table */}
                    {unlocked &&
                      activeChapter.id === "bab-5-kosakata-checklist" && (
                        <div className="space-y-6">
                          <div className="overflow-x-auto rounded-2xl border border-slate-200">
                            <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
                              <h3 className="text-sm font-bold text-slate-900">
                                30 Academic Vocabulary TOEFL Berfrekuensi Tinggi
                              </h3>
                            </div>
                            <table className="w-full text-left text-xs">
                              <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                  <th className="px-4 py-2.5">Kosakata</th>
                                  <th className="px-4 py-2.5">Sinonim TOEFL</th>
                                  <th className="px-4 py-2.5">Arti</th>
                                  <th className="px-4 py-2.5">Bidang</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {vocab.map((v) => (
                                  <tr key={v.word}>
                                    <td className="px-4 py-2 font-bold text-brand-800">
                                      {v.word}
                                    </td>
                                    <td className="px-4 py-2 text-slate-700">
                                      {v.synonym}
                                    </td>
                                    <td className="px-4 py-2 text-slate-700">
                                      {v.meaningId}
                                    </td>
                                    <td className="px-4 py-2 text-slate-500">
                                      {v.domain}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          <div className="overflow-x-auto rounded-2xl border border-slate-200">
                            <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
                              <h3 className="text-sm font-bold text-slate-900">
                                12 Idiom Wajib Listening Part A
                              </h3>
                            </div>
                            <table className="w-full text-left text-xs">
                              <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                  <th className="px-4 py-2.5">Idiom</th>
                                  <th className="px-4 py-2.5">Makna</th>
                                  <th className="px-4 py-2.5">Contoh Kalimat</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {idioms.map((idItem) => (
                                  <tr key={idItem.idiom}>
                                    <td className="px-4 py-2 font-bold text-slate-900">
                                      {idItem.idiom}
                                    </td>
                                    <td className="px-4 py-2 text-slate-700">
                                      {idItem.meaning}
                                    </td>
                                    <td className="px-4 py-2 italic text-slate-600">
                                      {idItem.sampleSentence}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                  </div>
                ) : (
                  <div className="mt-6 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-slate-50 p-6 text-center sm:p-8">
                    <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                      <Lock className="h-6 w-6" />
                    </div>
                    <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                      Bab Ini Khusus Peserta Terdaftar
                    </h3>
                    <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-slate-600 sm:text-sm">
                      Dapatkan akses penuh ke seluruh 5 Bab (termasuk{" "}
                      <strong>12 Pola Wajib Structure</strong>,{" "}
                      <strong>Strategi Reading 5 Passages</strong>,{" "}
                      <strong>Bank Kosakata</strong>, dan tombol{" "}
                      <strong>Download PDF</strong>) sekaligus{" "}
                      <strong>2x kesempatan Final Test</strong> hanya{" "}
                      <strong>{formatRupiah(TOEFL_PRICE_DEFAULT)}</strong>.
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                      <Link
                        href="/daftar?serviceType=TOEFL_PREDICTION"
                        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-700"
                      >
                        Daftar Sekarang ({formatRupiah(TOEFL_PRICE_DEFAULT)})
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <a
                        href={waAdminUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Tanya Admin WhatsApp
                      </a>
                    </div>
                  </div>
                )}

                <div className="mt-6 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-[11px] leading-relaxed text-slate-500">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                  <span>{TOEFL_EBOOK_META.trademarkNote}</span>
                </div>
              </article>
            )}
          </div>
        </div>

        {/* PRINT-ONLY FULL BOOK BODY (Mencetak seluruh 5 bab rapi saat PDF diunduh) */}
        {unlocked && (
          <div className="hidden space-y-8 print:block">
            {chapters.map((ch, chIdx) => (
              <section
                key={ch.id}
                className={chIdx > 0 ? "[break-before:page]" : ""}
              >
                <div className="border-b-2 border-brand-700 pb-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
                    {ch.number} · {businessName}
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                    {ch.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">{ch.subtitle}</p>
                </div>

                <div className="mt-4 space-y-4">
                  {ch.concepts.map((concept) => (
                    <div
                      key={concept.title}
                      className="rounded-xl border border-slate-300 p-4 [break-inside:avoid]"
                    >
                      <h3 className="text-sm font-bold text-slate-900">
                        {concept.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-700">
                        {concept.summary}
                      </p>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
                        {concept.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                      {concept.example && (
                        <div className="mt-2.5 rounded-lg bg-slate-50 p-2.5 text-[11px]">
                          <p className="text-red-700">
                            <strong>✗ Salah:</strong> {concept.example.incorrect}
                          </p>
                          <p className="text-emerald-800">
                            <strong>✓ Benar:</strong> {concept.example.correct}
                          </p>
                          <p className="mt-1 text-slate-600">
                            <strong>Alasan:</strong> {concept.example.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {ch.drills && ch.drills.length > 0 && (
                  <div className="mt-4 space-y-3">
                    {ch.drills.map((d) => (
                      <div
                        key={d.question}
                        className="rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-xs [break-inside:avoid]"
                      >
                        <p className="font-bold text-slate-900">{d.question}</p>
                        <p className="mt-1 text-slate-700">
                          {d.options.join("  |  ")}
                        </p>
                        <p className="mt-1.5 text-emerald-900">
                          <strong>Kunci ({d.answerLabel}):</strong> {d.analysis}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {ch.id === "bab-5-kosakata-checklist" && (
                  <div className="mt-5 space-y-4">
                    <div className="[break-inside:avoid]">
                      <h3 className="text-sm font-bold text-slate-900">
                        30 Academic Vocabulary TOEFL Berfrekuensi Tinggi
                      </h3>
                      <table className="mt-2 w-full border-collapse border border-slate-300 text-[11px]">
                        <thead>
                          <tr className="bg-slate-100">
                            <th className="border border-slate-300 px-2 py-1 text-left">
                              Kosakata
                            </th>
                            <th className="border border-slate-300 px-2 py-1 text-left">
                              Sinonim
                            </th>
                            <th className="border border-slate-300 px-2 py-1 text-left">
                              Arti
                            </th>
                            <th className="border border-slate-300 px-2 py-1 text-left">
                              Bidang
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {vocab.map((v) => (
                            <tr key={v.word}>
                              <td className="border border-slate-300 px-2 py-1 font-bold">
                                {v.word}
                              </td>
                              <td className="border border-slate-300 px-2 py-1">
                                {v.synonym}
                              </td>
                              <td className="border border-slate-300 px-2 py-1">
                                {v.meaningId}
                              </td>
                              <td className="border border-slate-300 px-2 py-1">
                                {v.domain}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="[break-inside:avoid]">
                      <h3 className="text-sm font-bold text-slate-900">
                        12 Idiom Wajib Listening Part A
                      </h3>
                      <table className="mt-2 w-full border-collapse border border-slate-300 text-[11px]">
                        <thead>
                          <tr className="bg-slate-100">
                            <th className="border border-slate-300 px-2 py-1 text-left">
                              Idiom
                            </th>
                            <th className="border border-slate-300 px-2 py-1 text-left">
                              Makna
                            </th>
                            <th className="border border-slate-300 px-2 py-1 text-left">
                              Contoh Kalimat
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {idioms.map((idItem) => (
                            <tr key={idItem.idiom}>
                              <td className="border border-slate-300 px-2 py-1 font-bold">
                                {idItem.idiom}
                              </td>
                              <td className="border border-slate-300 px-2 py-1">
                                {idItem.meaning}
                              </td>
                              <td className="border border-slate-300 px-2 py-1 italic">
                                {idItem.sampleSentence}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </section>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
