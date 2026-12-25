"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  Headphones,
  KeyRound,
  Layers,
  Lock,
  MessageCircle,
  Printer,
  Search,
  ShieldCheck,
  Volume2,
} from "lucide-react";
import DigilearnCertificate from "@/components/DigilearnCertificate";
import PaymentFlowAndSlaSection from "@/components/PaymentFlowAndSlaSection";
import ToeflDetailsAndFaqSection from "@/components/ToeflDetailsAndFaqSection";
import ToeflSampleAndTestimonials from "@/components/ToeflSampleAndTestimonials";
import ToeflTestimonialGateCard from "@/components/ToeflTestimonialGateCard";
import ToeflEbookClient from "@/components/ToeflEbookClient";
import type { EbookChapter } from "@/lib/toefl-ebook";
import type { PublicTestimonialDto } from "@/lib/testimonials";
import PaymentInstructionCard, {
  type PublicPaymentInfo,
} from "@/components/PaymentInstructionCard";
import {
  TOEFL_PRICE_DEFAULT,
  buildWhatsAppUrl,
  formatRupiah,
} from "@/lib/constants";
import { getServicePromoPricing, type PromoConfig } from "@/lib/promo";
import { SITE_PROFILE } from "@/lib/site-profile";
import { AnimatedPromoPrice } from "@/components/PromoPriceVisual";

type ToeflSection = "LISTENING" | "STRUCTURE" | "READING";

interface PublicExamPackMeta {
  id: string;
  label: string;
  title: string;
  description: string;
  durationMinutes: number;
  questionCount: number;
  sectionCounts: {
    LISTENING: number;
    STRUCTURE: number;
    READING: number;
  };
}

interface PublicQuestion {
  id: string;
  number?: number;
  section: ToeflSection;
  partLabel?: string;
  audioUrl?: string | null;
  audioGroupId?: string | null;
  passageGroupId?: string;
  passageTitle?: string;
  passageParagraphs?: string[];
  context?: string;
  prompt: string;
  options: string[];
}

interface ToeflAttemptResult {
  certificateCode: string;
  participantName?: string;
  participantNameMasked?: string;
  packId?: string;
  isPreviewOnly?: boolean;
  attemptNumber?: number;
  listeningCorrect?: number;
  structureCorrect?: number;
  readingCorrect?: number;
  listeningScore: number;
  structureScore: number;
  readingScore: number;
  totalScore: number;
  completedAt: string;
}

interface PackSummary {
  packId: string;
  packTitle: string;
  totalQuestions: number;
  listeningTotal: number;
  structureTotal: number;
  readingTotal: number;
}

interface AccessCheckState {
  allowed: boolean;
  registrationCode: string;
  paymentStatus?: string;
  amountDue?: number;
  participantName?: string;
  participantEmailMasked?: string;
  attemptsUsed?: number;
  maxAttempts?: number;
  attemptsRemaining?: number;
  lockedPackId?: string | null;
  attemptsSummary?: Array<{
    attemptNumber: number;
    packId: string;
    listeningScore: number;
    structureScore: number;
    readingScore: number;
    totalScore: number;
    certificateCode: string;
    completedAt: string;
  }>;
  bestAttempt?: ToeflAttemptResult | null;
  bestVerificationToken?: string;
  hasTestimonial?: boolean;
  requiresTestimonial?: boolean;
}

function renderFormattedPrompt(text: string) {
  const parts = text.split(/(\[\[u\]\][\s\S]*?\[\[\/u\]\])/g);
  return parts.map((part, idx) => {
    const match = part.match(/^\[\[u\]\]([\s\S]*?)\[\[\/u\]\]$/);
    if (match) {
      return (
        <u
          key={idx}
          className="font-bold text-brand-900 decoration-brand-600 decoration-2 underline-offset-4"
        >
          {match[1]}
        </u>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

interface ToeflExamClientProps {
  paymentSummary?: {
    bankName?: string;
    bankAccountNumber?: string;
    bankAccountName?: string;
    whatsappNumber?: string;
  };
  testimonials?: PublicTestimonialDto[];
  businessName?: string;
  isAdmin?: boolean;
  ebookPreviewChapters?: EbookChapter[];
  promo?: PromoConfig;
}

export default function ToeflPage({
  paymentSummary,
  testimonials = [],
  businessName = "PT. Digilearn Technology Indonesia",
  isAdmin = false,
  ebookPreviewChapters = [],
  promo,
}: ToeflExamClientProps = {}) {
  const effectivePromo: PromoConfig = promo ?? {
    isActive: false,
    discountPct: 0,
    theme: "",
    target: "ALL",
  };
  const toeflPricing = getServicePromoPricing(
    "TOEFL_PREDICTION",
    TOEFL_PRICE_DEFAULT,
    effectivePromo
  );
  const [activeView, setActiveView] = useState<"exam" | "ebook">("exam");
  const [packs, setPacks] = useState<PublicExamPackMeta[]>([]);
  const [selectedPackId, setSelectedPackId] = useState<string>("");
  const [activePack, setActivePack] = useState<PublicExamPackMeta | null>(null);
  const [questions, setQuestions] = useState<PublicQuestion[]>([]);
  const [paymentInfo, setPaymentInfo] = useState<PublicPaymentInfo | null>(null);
  const [loadingPack, setLoadingPack] = useState(true);

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [activeSection, setActiveSection] = useState<ToeflSection>("LISTENING");
  const [participantName, setParticipantName] = useState("");
  const [participantEmail, setParticipantEmail] = useState("");

  // Gate Akses Final Test (2x kesempatan, wajib approval Admin)
  const [regCode, setRegCode] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [checkingAccess, setCheckingAccess] = useState(false);
  const [accessError, setAccessError] = useState("");
  const [accessState, setAccessState] = useState<AccessCheckState | null>(null);

  const [started, setStarted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(130 * 60);
  const [expiresAtMs, setExpiresAtMs] = useState<number | null>(null);
  const [restoredDraftNotice, setRestoredDraftNotice] = useState(false);
  const autoSubmittedRef = useRef(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [result, setResult] = useState<ToeflAttemptResult | null>(null);
  const [latestSubmittedScore, setLatestSubmittedScore] =
    useState<ToeflAttemptResult | null>(null);
  const [quotaAfterSubmit, setQuotaAfterSubmit] = useState<{
    attemptsUsed: number;
    maxAttempts: number;
    attemptsRemaining: number;
    lockedPackId: string;
  } | null>(null);
  const [packSummary, setPackSummary] = useState<PackSummary | null>(null);
  const [issuedVerificationToken, setIssuedVerificationToken] = useState("");
  const [requiresTestimonial, setRequiresTestimonial] = useState(false);
  const [originUrl, setOriginUrl] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  const [certQuery, setCertQuery] = useState("");
  const [certLookupError, setCertLookupError] = useState("");

  const isFreeSimulation = selectedPackId === "quick-sim";

  const draftStorageKey = useMemo(() => {
    const packKey = selectedPackId || "quick-sim";
    if (packKey === "quick-sim") {
      return "dl_toefl_draft:quick-sim";
    }
    const cleanReg = regCode.trim().toUpperCase();
    const attemptNo = (accessState?.attemptsUsed ?? 0) + 1;
    return cleanReg ? `dl_toefl_draft:${cleanReg}:${packKey}:${attemptNo}` : "";
  }, [selectedPackId, regCode, accessState?.attemptsUsed]);

  const loadPack = useCallback(async (packId?: string) => {
    setLoadingPack(true);
    try {
      const url = packId
        ? `/api/toefl?pack=${encodeURIComponent(packId)}`
        : "/api/toefl";
      const res = await fetch(url);
      const data = await res.json();
      if (Array.isArray(data.packs)) {
        setPacks(data.packs);
      }
      if (data.paymentInfo) {
        setPaymentInfo(data.paymentInfo);
      }
      if (data.activePack) {
        setActivePack(data.activePack);
        setSelectedPackId(data.activePack.id);
        setSecondsLeft((data.activePack.durationMinutes || 20) * 60);
      }
      setQuestions(data.questions || []);
    } catch {
      // Abaikan kesalahan sementara
    } finally {
      setLoadingPack(false);
    }
  }, []);

  const checkFinalTestAccess = useCallback(
    async (targetCode: string, targetToken: string) => {
      if (!targetCode.trim()) {
        setAccessError("Masukkan Kode Pendaftaran (EDU-...) Anda.");
        return;
      }
      setCheckingAccess(true);
      setAccessError("");
      try {
        const res = await fetch("/api/toefl/access", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            registrationCode: targetCode.trim().toUpperCase(),
            accessToken: targetToken.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setAccessState(null);
          setAccessError(
            data.error || "Kode pendaftaran atau token akses tidak valid."
          );
        } else {
          setAccessState(data);
          if (data.paymentInfo) {
            setPaymentInfo(data.paymentInfo);
          }
          if (data.allowed) {
            try {
              window.sessionStorage.setItem(
                "dl_toefl_session_access",
                JSON.stringify({
                  registrationCode: targetCode.trim().toUpperCase(),
                  accessToken: targetToken.trim(),
                })
              );
            } catch {
              // Abaikan
            }
          }
          if (data.allowed && data.lockedPackId) {
            await loadPack(data.lockedPackId);
          }
        }
      } catch {
        setAccessError("Gagal memeriksa akses ke server.");
      } finally {
        setCheckingAccess(false);
      }
    },
    [loadPack]
  );

  const handleLookupCertificate = useCallback(
    async (codeToFind: string, tokenToUse = "") => {
      if (!codeToFind.trim()) {
        setCertLookupError(
          "Masukkan kode sertifikat (TOEFL-SIM-...) untuk memverifikasi hasil."
        );
        return;
      }
      if (codeToFind.trim().toUpperCase().startsWith("EDU-")) {
        setCertLookupError(
          "Kode EDU-... adalah Kode Pendaftaran untuk masuk ke sesi ujian (masukkan di kotak Verifikasi Akses Pendaftar di atas). Untuk cek keaslian sertifikat, gunakan Kode Sertifikat TOEFL-SIM-...."
        );
        return;
      }
      setCertLookupError("");
      const qs = new URLSearchParams({
        code: codeToFind.trim(),
        ...(tokenToUse.trim() ? { token: tokenToUse.trim() } : {}),
      });
      const res = await fetch(`/api/toefl?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setCertLookupError(data.error || "Sertifikat tidak ditemukan.");
      } else {
        setResult(data.attempt);
        setLatestSubmittedScore(null);
        setQuotaAfterSubmit(null);
        setPackSummary(null);
        setIssuedVerificationToken("");
      }
    },
    []
  );

  useEffect(() => {
    setOriginUrl(window.location.origin);
    const params = new URLSearchParams(window.location.search);
    const packParam = params.get("pack")?.trim() || "";
    void loadPack(packParam || undefined);

    const codeParam = params.get("code")?.trim() || "";
    const tokenParam = params.get("token")?.trim() || "";
    if (codeParam) {
      setCertQuery(codeParam);
      void handleLookupCertificate(codeParam, tokenParam);
    }

    const regCodeParam = params.get("regCode")?.trim() || "";
    const regTokenParam = params.get("regToken")?.trim() || "";
    if (regCodeParam) {
      setRegCode(regCodeParam.toUpperCase());
      setAccessToken(regTokenParam);
      void checkFinalTestAccess(regCodeParam, regTokenParam);
    }

    const tabParam = params.get("tab")?.trim().toLowerCase() || "";
    const targetHash = window.location.hash?.replace(/^#/, "");
    if (tabParam === "ebook" || targetHash === "ebook-materi") {
      setActiveView("ebook");
    }

    if (targetHash) {
      window.setTimeout(() => {
        document
          .getElementById(targetHash)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 220);
    }
  }, [loadPack, handleLookupCertificate, checkFinalTestAccess]);

  const submitExamAnswers = useCallback(async () => {
    setError("");
    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        packId: selectedPackId || "quick-sim",
        answers,
      };

      if (isFreeSimulation) {
        payload.participantName = participantName;
        payload.participantEmail = participantEmail;
      } else {
        payload.enrollmentCode = regCode.trim().toUpperCase();
        payload.accessToken = accessToken.trim();
        payload.participantName = accessState?.participantName || "";
        payload.participantEmail = "";
      }

      const res = await fetch("/api/toefl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan hasil tes.");
      } else {
        if (draftStorageKey) {
          try {
            window.localStorage.removeItem(draftStorageKey);
          } catch {
            // Abaikan bila storage diblokir
          }
        }
        setExpiresAtMs(null);
        setRestoredDraftNotice(false);
        const displayAttempt: ToeflAttemptResult =
          data.bestAttempt || data.attempt;
        setResult(displayAttempt);
        setLatestSubmittedScore(data.attempt || null);
        setQuotaAfterSubmit(data.attemptQuota || null);
        setPackSummary(data.packSummary || null);
        setIssuedVerificationToken(data.verificationToken || "");
        setRequiresTestimonial(Boolean(data.requiresTestimonial));
        if (!isFreeSimulation && regCode.trim()) {
          void checkFinalTestAccess(regCode, accessToken);
        }
      }
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  }, [
    selectedPackId,
    answers,
    isFreeSimulation,
    participantName,
    participantEmail,
    regCode,
    accessToken,
    accessState?.participantName,
    draftStorageKey,
    checkFinalTestAccess,
  ]);

  useEffect(() => {
    if (!started || result || !expiresAtMs) return;
    const syncRemaining = () => {
      const rem = Math.max(0, Math.ceil((expiresAtMs - Date.now()) / 1000));
      setSecondsLeft(rem);
    };
    syncRemaining();
    const timer = setInterval(syncRemaining, 1000);
    return () => clearInterval(timer);
  }, [started, result, expiresAtMs]);

  useEffect(() => {
    if (!started || result || !draftStorageKey || !expiresAtMs) return;
    try {
      window.localStorage.setItem(
        draftStorageKey,
        JSON.stringify({
          answers,
          expiresAtMs,
          updatedAt: Date.now(),
        })
      );
    } catch {
      // Abaikan bila kuota storage penuh
    }
  }, [started, result, draftStorageKey, expiresAtMs, answers]);

  useEffect(() => {
    if (
      started &&
      !result &&
      !submitting &&
      expiresAtMs !== null &&
      secondsLeft === 0 &&
      !autoSubmittedRef.current
    ) {
      autoSubmittedRef.current = true;
      void submitExamAnswers();
    }
  }, [started, result, submitting, expiresAtMs, secondsLeft, submitExamAnswers]);

  function beginExamSession(durationMinutes: number) {
    let nextExpiresAt = Date.now() + durationMinutes * 60_000;
    let nextAnswers: Record<string, number> = {};
    let restored = false;

    if (draftStorageKey) {
      try {
        const raw = window.localStorage.getItem(draftStorageKey);
        if (raw) {
          const parsed = JSON.parse(raw) as {
            answers?: Record<string, number>;
            expiresAtMs?: number;
          };
          if (
            typeof parsed.expiresAtMs === "number" &&
            parsed.expiresAtMs > Date.now()
          ) {
            nextExpiresAt = parsed.expiresAtMs;
            if (parsed.answers && typeof parsed.answers === "object") {
              nextAnswers = parsed.answers;
              restored = Object.keys(parsed.answers).length > 0;
            }
          } else {
            window.localStorage.removeItem(draftStorageKey);
          }
        }
      } catch {
        // Abaikan bila JSON rusak
      }
    }

    autoSubmittedRef.current = false;
    setAnswers(nextAnswers);
    setRestoredDraftNotice(restored);
    setExpiresAtMs(nextExpiresAt);
    setSecondsLeft(Math.max(1, Math.ceil((nextExpiresAt - Date.now()) / 1000)));
    setError("");
    setActiveSection("LISTENING");
    setStarted(true);
  }

  useEffect(() => {
    if (!result || result.isPreviewOnly) return;
    const previousTitle = document.title;
    const rawName = (
      result.participantName ||
      result.participantNameMasked ||
      "Participant"
    ).trim();
    const safeName = rawName.replace(/[\\/:*?"<>|]/g, "-");
    document.title = `Certificate - ${safeName}`;
    return () => {
      document.title = previousTitle;
    };
  }, [result]);

  const listeningQuestions = useMemo(
    () => questions.filter((q) => q.section === "LISTENING"),
    [questions]
  );
  const structureQuestions = useMemo(
    () => questions.filter((q) => q.section === "STRUCTURE"),
    [questions]
  );
  const readingQuestions = useMemo(
    () => questions.filter((q) => q.section === "READING"),
    [questions]
  );

  const sectionAnswered = useMemo(() => {
    const countFor = (items: PublicQuestion[]) =>
      items.filter((q) => typeof answers[q.id] === "number").length;
    return {
      LISTENING: countFor(listeningQuestions),
      STRUCTURE: countFor(structureQuestions),
      READING: countFor(readingQuestions),
    };
  }, [answers, listeningQuestions, structureQuestions, readingQuestions]);

  const listeningBlocks = useMemo(() => {
    const blocks: Array<{
      key: string;
      partLabel: string;
      sharedAudioUrl?: string | null;
      items: PublicQuestion[];
    }> = [];
    for (const q of listeningQuestions) {
      const groupKey = q.audioGroupId || q.id;
      const prev = blocks[blocks.length - 1];
      if (q.audioGroupId && prev && prev.key === groupKey) {
        prev.items.push(q);
      } else {
        blocks.push({
          key: groupKey,
          partLabel: q.partLabel || "Listening Comprehension",
          sharedAudioUrl: q.audioGroupId ? q.audioUrl : null,
          items: [q],
        });
      }
    }
    return blocks;
  }, [listeningQuestions]);

  const readingGroups = useMemo(() => {
    const groups: Array<{
      key: string;
      title: string;
      paragraphs: string[];
      items: PublicQuestion[];
    }> = [];
    for (const q of readingQuestions) {
      const gKey = q.passageGroupId || q.context || q.id;
      const prev = groups[groups.length - 1];
      if (prev && prev.key === gKey) {
        prev.items.push(q);
      } else {
        groups.push({
          key: gKey,
          title: q.passageTitle || "Reading Passage",
          paragraphs:
            q.passageParagraphs && q.passageParagraphs.length > 0
              ? q.passageParagraphs
              : q.context
                ? [q.context]
                : [],
          items: [q],
        });
      }
    }
    return groups;
  }, [readingQuestions]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  const waAdminUrl = paymentInfo?.whatsappNumber
    ? buildWhatsAppUrl(
        paymentInfo.whatsappNumber,
        `Halo Admin, saya ingin mendaftar / meminta aktivasi TOEFL ITP Prediction Test (${formatRupiah(
          TOEFL_PRICE_DEFAULT
        )}, 2x kesempatan ujian).${
          regCode ? `\nKode Pendaftaran: ${regCode}` : ""
        }`
      )
    : "";

  async function handleSelectPack(packId: string) {
    if (packId === selectedPackId) return;
    if (
      packId !== "quick-sim" &&
      accessState?.allowed &&
      accessState.lockedPackId &&
      accessState.lockedPackId !== packId
    ) {
      setError(
        `Paket Anda terkunci di ${accessState.lockedPackId} agar kesempatan ke-2 tetap memakai soal yang sama.`
      );
      return;
    }
    setAnswers({});
    setError("");
    await loadPack(packId);
  }

  async function handleSubmitTest(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    autoSubmittedRef.current = true;
    await submitExamAnswers();
  }

  function renderQuestionCard(
    q: PublicQuestion,
    displayNo: number,
    hideIndividualAudio = false
  ) {
    return (
      <div
        key={q.id}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-slate-700">
            {q.partLabel || q.section} · Soal {displayNo}
          </span>
          {typeof answers[q.id] === "number" && (
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              Terjawab
            </span>
          )}
        </div>

        {!hideIndividualAudio && q.audioUrl && (
          <div className="mt-3 rounded-xl border border-brand-200 bg-brand-50/70 p-3">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-brand-900">
              <Volume2 className="h-4 w-4 text-brand-700" />
              Putar Audio Soal {displayNo}
            </div>
            <audio controls preload="none" src={q.audioUrl} className="w-full" />
          </div>
        )}

        {q.context && (
          <div className="mt-3 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-700 sm:text-sm">
            {q.context}
          </div>
        )}

        <p className="mt-3 text-sm font-semibold leading-relaxed text-slate-900 sm:text-base">
          {renderFormattedPrompt(q.prompt)}
        </p>

        <div className="mt-3 space-y-2">
          {q.options.map((opt, optIdx) => {
            const optionLetter = String.fromCharCode(65 + optIdx);
            return (
              <label
                key={optIdx}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm transition ${
                  answers[q.id] === optIdx
                    ? "border-brand-600 bg-brand-50 font-medium text-brand-950"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <input
                  type="radio"
                  name={q.id}
                  checked={answers[q.id] === optIdx}
                  onChange={() =>
                    setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                  }
                  className="h-4 w-4 text-brand-600"
                />
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-bold text-slate-700">
                  {optionLetter}
                </span>
                <span>{opt}</span>
              </label>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="print-page-container mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="no-print flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
            <Award className="h-3.5 w-3.5" />
            TOEFL ITP® Prediction Test — PT. Digilearn Technology Indonesia
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Ujian TOEFL ITP® Prediction Test Online (
            {formatRupiah(toeflPricing.finalPrice)})
          </h1>
          {toeflPricing.hasPromo && (
            <div className="mt-2.5">
              <AnimatedPromoPrice pricing={toeflPricing} size="md" />
            </div>
          )}
          <p className="mt-2 text-sm text-slate-600">
            Kerjakan langsung di website (Listening 50, Structure 40, Reading 50)
            — cocok {SITE_PROFILE.targetAudienceLine} Setiap pendaftaran paket
            berbayar yang disetujui Admin mendapat{" "}
            <strong className="text-slate-900">
              2x kesempatan ujian dengan paket soal yang sama
            </strong>{" "}
            dan sertifikat mengambil{" "}
            <strong className="text-slate-900">nilai tertinggi</strong>.{" "}
            Simulasi 15 soal gratis tersedia sebagai preview (skor &amp;
            sertifikat terkunci).
          </p>
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <button
            type="button"
            onClick={() => {
              setActiveView("exam");
              void loadPack("quick-sim");
              window.setTimeout(() => {
                document
                  .getElementById("paket-ujian")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }, 80);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-950 hover:bg-amber-100"
          >
            Simulasi Gratis (15 Soal)
          </button>
          <button
            type="button"
            onClick={() => setActiveView((v) => (v === "ebook" ? "exam" : "ebook"))}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
              activeView === "ebook"
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            E-Book Materi (PDF)
          </button>
          <Link
            href="/daftar?serviceType=TOEFL_PREDICTION"
            className="dl-promo-shimmer inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-700"
          >
            <span>Daftar Test</span>
            {toeflPricing.hasPromo ? (
              <span className="inline-flex items-center gap-1">
                <span className="text-[11px] font-medium text-brand-100/80 line-through decoration-amber-300 decoration-2">
                  {formatRupiah(toeflPricing.basePrice)}
                </span>
                <span>{formatRupiah(toeflPricing.finalPrice)}</span>
              </span>
            ) : (
              <span>({formatRupiah(toeflPricing.finalPrice)})</span>
            )}
          </Link>
          {waAdminUrl && (
            <a
              href={waAdminUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Admin
            </a>
          )}
        </div>
      </div>

      {!started && !result && ebookPreviewChapters.length > 0 && (
        <div
          id="ebook-materi"
          className="no-print mt-6 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3"
        >
          <button
            type="button"
            onClick={() => setActiveView("exam")}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
              activeView === "exam"
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            Ujian &amp; Simulasi TOEFL
          </button>
          <button
            type="button"
            onClick={() => setActiveView("ebook")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
              activeView === "ebook"
                ? "bg-brand-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            E-Book Panduan Belajar 5 Bab (PDF)
          </button>
        </div>
      )}

      {!started && !result && activeView === "ebook" && ebookPreviewChapters.length > 0 && (
        <div className="mt-4">
          <ToeflEbookClient
            businessName={businessName}
            whatsappNumber={paymentSummary?.whatsappNumber || "6281291284040"}
            isAdmin={isAdmin}
            previewChapters={ebookPreviewChapters}
          />
        </div>
      )}

      {!started && !result && activeView === "exam" && (
        <div
          id="paket-ujian"
          className="no-print mt-8 scroll-mt-24 rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50 via-white to-slate-50 p-6 shadow-sm"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-[11px] font-bold text-brand-800">
              <Layers className="h-3.5 w-3.5" />
              Pilih Paket Ujian Online
            </span>
            <h2 className="mt-2 text-lg font-bold text-slate-900">
              Final Test TOEFL Prediction PT. Digilearn (2x Kesempatan · Nilai
              Tertinggi) vs Simulasi Gratis
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Nilai otomatis dikonversi per section (Listening, Structure,
              Reading, Total 310–677). Kunci jawaban tidak ditampilkan saat
              selesai.
            </p>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {packs.map((pack) => {
              const isSelected = pack.id === selectedPackId;
              const isQuick = pack.id === "quick-sim";
              const isLockedElsewhere =
                !isQuick &&
                Boolean(accessState?.allowed) &&
                Boolean(accessState?.lockedPackId) &&
                accessState?.lockedPackId !== pack.id;

              return (
                <button
                  key={pack.id}
                  type="button"
                  disabled={isLockedElsewhere}
                  onClick={() => void handleSelectPack(pack.id)}
                  className={`flex flex-col justify-between rounded-xl border p-4 text-left transition ${
                    isSelected
                      ? "border-brand-600 bg-white ring-2 ring-brand-500/30 shadow-md"
                      : isLockedElsewhere
                        ? "cursor-not-allowed border-slate-200 bg-slate-100 opacity-50"
                        : "border-slate-200 bg-white/80 hover:border-brand-300 hover:bg-white"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-bold ${
                          isQuick
                            ? "bg-amber-100 text-amber-900"
                            : isSelected
                              ? "bg-brand-600 text-white"
                              : "bg-slate-900 text-white"
                        }`}
                      >
                        {pack.label}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {pack.durationMinutes} mnt
                      </span>
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-slate-900">
                      {pack.questionCount} Soal
                    </h3>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                      Listening {pack.sectionCounts.LISTENING} · Structure{" "}
                      {pack.sectionCounts.STRUCTURE} · Reading{" "}
                      {pack.sectionCounts.READING}
                    </p>
                    <p className="mt-1.5 text-[10px] font-semibold text-slate-500">
                      {isQuick
                        ? "Gratis (Preview Terkunci/Blur)"
                        : isLockedElsewhere
                          ? "Terkunci di paket lain"
                          : "Wajib Approved · 2x Kesempatan"}
                    </p>
                  </div>
                  <div className="mt-3 text-xs font-bold text-brand-700">
                    {isSelected ? "✓ Paket Dipilih" : "Pilih Paket →"}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {!started && !result && (
        <div className="no-print mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-slate-900">
            {loadingPack
              ? "Memuat Paket Ujian..."
              : activePack?.title || "Ujian TOEFL ITP Prediction"}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {activePack?.description}
          </p>

          {!isFreeSimulation ? (
            <div className="mt-5 space-y-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-800">
                  <KeyRound className="h-4 w-4 text-brand-600" />
                  Verifikasi Akses Pendaftar ({formatRupiah(TOEFL_PRICE_DEFAULT)} ·
                  2x Kesempatan)
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Masukkan Kode Pendaftaran (`EDU-...`) dan Token Akses yang
                  Anda terima setelah mendaftar &amp; disetujui Admin.
                </p>

                <div className="mt-3 grid gap-2 sm:grid-cols-5">
                  <input
                    type="text"
                    maxLength={40}
                    value={regCode}
                    onChange={(e) => setRegCode(e.target.value)}
                    placeholder="Kode Pendaftaran (EDU-...)"
                    className="sm:col-span-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-mono text-xs uppercase"
                  />
                  <input
                    type="text"
                    maxLength={120}
                    value={accessToken}
                    onChange={(e) => setAccessToken(e.target.value)}
                    placeholder="Token Akses Rahasia"
                    className="sm:col-span-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-mono text-xs"
                  />
                  <button
                    type="button"
                    disabled={checkingAccess}
                    onClick={() =>
                      void checkFinalTestAccess(regCode, accessToken)
                    }
                    className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    {checkingAccess ? "Mengecek..." : "Cek Akses Ujian"}
                  </button>
                </div>

                {accessError && (
                  <p className="mt-2 text-xs font-medium text-red-600">
                    {accessError}
                  </p>
                )}

                {!accessState && (
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span>Belum punya kode pendaftaran?</span>
                    <Link
                      href="/daftar?serviceType=TOEFL_PREDICTION"
                      className="font-bold text-brand-700 underline"
                    >
                      Daftar di sini ({formatRupiah(TOEFL_PRICE_DEFAULT)})
                    </Link>
                    {waAdminUrl && (
                      <a
                        href={waAdminUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-emerald-700 underline"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> Tanya Admin via
                        WhatsApp
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* Belum di-approve Admin -> tampilkan QR Code / Rekening BCA & WA Admin */}
              {accessState && !accessState.allowed && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
                    <p className="flex items-center gap-1.5 font-bold">
                      <Lock className="h-4 w-4 text-amber-700" />
                      Status Pendaftaran ({accessState.registrationCode}):{" "}
                      {accessState.paymentStatus} — Menunggu Approval Admin
                    </p>
                    <p className="mt-1">
                      Setelah pembayaran diverifikasi (Approve) oleh Admin, kuota{" "}
                      <strong>2x kesempatan ujian</strong> akan otomatis terbuka.
                    </p>
                  </div>
                  {paymentInfo && (
                    <PaymentInstructionCard
                      paymentInfo={paymentInfo}
                      amountDue={accessState.amountDue || TOEFL_PRICE_DEFAULT}
                      registrationCode={accessState.registrationCode}
                      applicantName={accessState.participantName}
                    />
                  )}
                </div>
              )}

              {/* Sudah di-approve Admin -> tampilkan kuota 2x, riwayat nilai, dan tombol mulai */}
              {accessState && accessState.allowed && (
                <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
                        <ShieldCheck className="h-4 w-4" />
                        Akses Disetujui Admin · {accessState.registrationCode}
                      </p>
                      <h3 className="mt-1 text-base font-extrabold text-slate-900">
                        Peserta: {accessState.participantName} (
                        {accessState.participantEmailMasked})
                      </h3>
                      <p className="mt-1 text-xs text-slate-700">
                        Kesempatan terpakai:{" "}
                        <strong>
                          {accessState.attemptsUsed}/{accessState.maxAttempts}
                        </strong>{" "}
                        · Sisa kesempatan:{" "}
                        <strong>{accessState.attemptsRemaining}x</strong>
                        {accessState.lockedPackId && (
                          <>
                            {" "}
                            · Soal terkunci:{" "}
                            <strong className="uppercase">
                              {accessState.lockedPackId}
                            </strong>
                          </>
                        )}
                      </p>
                    </div>

                    {accessState.bestAttempt && (
                      <button
                        type="button"
                        onClick={() => {
                          setResult(accessState.bestAttempt || null);
                          setLatestSubmittedScore(null);
                          setIssuedVerificationToken("");
                          setRequiresTestimonial(
                            Boolean(accessState.requiresTestimonial)
                          );
                        }}
                        className="rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white hover:bg-brand-800"
                      >
                        {accessState.requiresTestimonial
                          ? "Isi Testimoni & Buka Sertifikat"
                          : `Lihat & Cetak Sertifikat Nilai Tertinggi (${accessState.bestAttempt.totalScore})`}
                      </button>
                    )}
                  </div>

                  {accessState.attemptsSummary &&
                    accessState.attemptsSummary.length > 0 && (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {accessState.attemptsSummary.map((a) => {
                          const isBest =
                            accessState.bestAttempt?.certificateCode ===
                            a.certificateCode;
                          return (
                            <div
                              key={a.certificateCode}
                              className={`rounded-xl border p-3 text-xs ${
                                isBest
                                  ? "border-amber-300 bg-amber-50"
                                  : "border-slate-200 bg-white"
                              }`}
                            >
                              <div className="flex items-center justify-between font-bold text-slate-900">
                                <span>
                                  Kesempatan #{a.attemptNumber} ({a.packId})
                                </span>
                                <span className="text-sm text-brand-800">
                                  Total: {a.totalScore}
                                </span>
                              </div>
                              <p className="mt-1 text-[11px] text-slate-600">
                                Listening {a.listeningScore} · Structure{" "}
                                {a.structureScore} · Reading {a.readingScore}
                                {isBest && (
                                  <strong className="ml-2 text-amber-800">
                                    ★ Nilai Tertinggi
                                  </strong>
                                )}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}

                  <div className="flex flex-wrap items-center gap-3">
                    {(accessState.attemptsRemaining ?? 0) > 0 ? (
                      <button
                        type="button"
                        disabled={loadingPack || questions.length === 0}
                        onClick={() =>
                          beginExamSession(activePack?.durationMinutes || 130)
                        }
                        className="rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
                      >
                        Mulai Kesempatan ke-{(accessState.attemptsUsed ?? 0) + 1}{" "}
                        ({questions.length} Soal ·{" "}
                        {activePack?.durationMinutes || 130} Menit)
                      </button>
                    ) : (
                      <p className="rounded-lg bg-white p-3 text-xs font-semibold text-slate-700">
                        Kuota 2x kesempatan ujian telah habis. Sertifikat TOEFL
                        Prediction menggunakan nilai tertinggi Anda (
                        <strong>{accessState.bestAttempt?.totalScore}</strong>).
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView("ebook");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-600 bg-white px-4 py-3 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
                    >
                      <BookOpen className="h-4 w-4" />
                      Buka E-Book Materi 5 Bab (PDF)
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-5">
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
                <strong>Mode Simulasi Gratis (Preview):</strong> Anda dapat
                mencoba 15 soal secara gratis, namun{" "}
                <strong>
                  nama, skor, dan sertifikat akan di-blur dan tidak dapat
                  dicetak/diunduh
                </strong>
                . Untuk sertifikat penuh, daftar paket{" "}
                {formatRupiah(toeflPricing.finalPrice)}.
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={participantName}
                    onChange={(e) => setParticipantName(e.target.value)}
                    placeholder="Nama lengkap Anda"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Email Peserta
                  </label>
                  <input
                    type="email"
                    maxLength={160}
                    value={participantEmail}
                    onChange={(e) => setParticipantEmail(e.target.value)}
                    placeholder="email@contoh.com"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={loadingPack || questions.length === 0}
                onClick={() => {
                  if (!participantName.trim() || !participantEmail.trim()) {
                    setError(
                      "Nama lengkap dan email wajib diisi sebelum mulai simulasi."
                    );
                    return;
                  }
                  beginExamSession(activePack?.durationMinutes || 20);
                }}
                className="mt-5 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                Mulai Simulasi Preview ({questions.length} Soal ·{" "}
                {activePack?.durationMinutes || 20} Menit)
              </button>
              {error && <p className="mt-3 text-xs text-red-600">{error}</p>}
            </div>
          )}
        </div>
      )}

      {!started && !result && activeView === "exam" && (
        <div
          id="verifikasi"
          className="no-print mt-6 scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-sm font-bold text-slate-900">
            Verifikasi Sertifikat PT. Digilearn Technology Indonesia
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Masukkan kode sertifikat yang tertera pada PDF (contoh:
            TOEFL-SIM-2026-...) untuk mengecek keaslian hasil tes.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-4">
            <input
              type="text"
              value={certQuery}
              onChange={(e) => setCertQuery(e.target.value)}
              placeholder="Kode sertifikat (TOEFL-SIM-...)"
              className="sm:col-span-3 rounded-xl border border-slate-300 px-3 py-2 font-mono text-xs uppercase"
            />
            <button
              type="button"
              onClick={() => handleLookupCertificate(certQuery)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Search className="h-3.5 w-3.5" /> Cek Sertifikat
            </button>
          </div>
          {certLookupError && (
            <p className="mt-2 text-xs text-red-600">{certLookupError}</p>
          )}
        </div>
      )}

      {!started && !result && activeView === "exam" && (
        <div className="no-print mt-8 space-y-8">
          <PaymentFlowAndSlaSection
            bankName={paymentSummary?.bankName || paymentInfo?.bankName || "BCA"}
            bankAccountNumber={
              paymentSummary?.bankAccountNumber ||
              paymentInfo?.bankAccountNumber ||
              ""
            }
            bankAccountName={
              paymentSummary?.bankAccountName ||
              paymentInfo?.bankAccountName ||
              ""
            }
            priceAmount={toeflPricing.finalPrice}
          />
          <ToeflSampleAndTestimonials testimonials={testimonials} />
          <ToeflDetailsAndFaqSection />
        </div>
      )}

      {started && !result && (
        <form onSubmit={handleSubmitTest} className="mt-8 space-y-6">
          <div className="sticky top-16 z-20 space-y-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs sm:text-sm">
                <span className="font-bold text-brand-700">
                  {activePack?.label}
                </span>{" "}
                · Peserta:{" "}
                <strong>
                  {isFreeSimulation
                    ? participantName
                    : accessState?.participantName || regCode}
                </strong>{" "}
                · Terjawab:{" "}
                <strong>
                  {Object.keys(answers).length}/{questions.length}
                </strong>
                <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  {restoredDraftNotice
                    ? "Progres sebelumnya dipulihkan"
                    : "Auto-save aktif"}
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 font-mono text-xs font-bold text-white">
                <Clock className="h-3.5 w-3.5" />
                {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setActiveSection("LISTENING")}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  activeSection === "LISTENING"
                    ? "border-brand-600 bg-brand-50 text-brand-900"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Headphones className="h-3.5 w-3.5" /> 1. Listening
                </span>
                <span>
                  {sectionAnswered.LISTENING}/{listeningQuestions.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSection("STRUCTURE")}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  activeSection === "STRUCTURE"
                    ? "border-brand-600 bg-brand-50 text-brand-900"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5" /> 2. Structure
                </span>
                <span>
                  {sectionAnswered.STRUCTURE}/{structureQuestions.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveSection("READING")}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  activeSection === "READING"
                    ? "border-brand-600 bg-brand-50 text-brand-900"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5" /> 3. Reading
                </span>
                <span>
                  {sectionAnswered.READING}/{readingQuestions.length}
                </span>
              </button>
            </div>
          </div>

          {activeSection === "LISTENING" && (
            <div className="space-y-5">
              {listeningBlocks.map((block) => (
                <div key={block.key} className="space-y-3">
                  {block.sharedAudioUrl && (
                    <div className="rounded-2xl border-2 border-brand-300 bg-brand-50 p-4 shadow-sm">
                      <p className="text-xs font-bold uppercase tracking-wide text-brand-800">
                        {block.partLabel} · Audio Bersama (Soal{" "}
                        {block.items[0]?.number}–
                        {block.items[block.items.length - 1]?.number})
                      </p>
                      <audio
                        controls
                        preload="none"
                        src={block.sharedAudioUrl}
                        className="mt-2 w-full"
                      />
                    </div>
                  )}
                  {block.items.map((q, idx) =>
                    renderQuestionCard(
                      q,
                      q.number || idx + 1,
                      Boolean(block.sharedAudioUrl)
                    )
                  )}
                </div>
              ))}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setActiveSection("STRUCTURE");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
                >
                  Lanjut ke Section 2: Structure →
                </button>
              </div>
            </div>
          )}

          {activeSection === "STRUCTURE" && (
            <div className="space-y-4">
              {structureQuestions.map((q, idx) =>
                renderQuestionCard(q, q.number || idx + 1)
              )}

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveSection("LISTENING");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  ← Kembali ke Listening
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSection("READING");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
                >
                  Lanjut ke Section 3: Reading →
                </button>
              </div>
            </div>
          )}

          {activeSection === "READING" && (
            <div className="space-y-8">
              {readingGroups.map((group) => (
                <div
                  key={group.key}
                  className="space-y-4 rounded-2xl border border-slate-300 bg-slate-50/70 p-4 sm:p-6"
                >
                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h3 className="text-sm font-extrabold uppercase tracking-wide text-brand-800">
                      {group.title} (Soal {group.items[0]?.number}–
                      {group.items[group.items.length - 1]?.number})
                    </h3>
                    <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-800">
                      {group.paragraphs.map((para, pIdx) => (
                        <p key={pIdx}>{para}</p>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    {group.items.map((q, idx) =>
                      renderQuestionCard(q, q.number || idx + 1)
                    )}
                  </div>
                </div>
              ))}

              <div className="flex items-center justify-start">
                <button
                  type="button"
                  onClick={() => {
                    setActiveSection("STRUCTURE");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  ← Kembali ke Structure
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
          >
            {submitting
              ? "Mengonversi Skor & Memproses Sertifikat..."
              : isFreeSimulation
                ? "Selesaikan Simulasi Preview"
                : "Selesaikan Ujian & Terbitkan Sertifikat"}
          </button>
        </form>
      )}

      {result &&
        (() => {
          const isPreviewCert = Boolean(result.isPreviewOnly);
          if (!isPreviewCert && requiresTestimonial) {
            return (
              <div className="mt-8 space-y-4">
                <ToeflTestimonialGateCard
                  enrollmentCode={regCode}
                  accessToken={accessToken}
                  participantName={
                    result.participantName ||
                    accessState?.participantName ||
                    "Peserta"
                  }
                  onUnlocked={(payload) => {
                    if (payload.bestAttempt) {
                      setResult(payload.bestAttempt);
                    }
                    setIssuedVerificationToken(payload.verificationToken);
                    setRequiresTestimonial(false);
                    if (regCode.trim()) {
                      void checkFinalTestAccess(regCode, accessToken);
                    }
                  }}
                />
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setResult(null);
                      setStarted(false);
                      setRequiresTestimonial(false);
                    }}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    ← Kembali ke Menu Ujian
                  </button>
                </div>
              </div>
            );
          }

          const baseToeflUrl = `${originUrl || ""}/toefl`;
          const verificationQs = new URLSearchParams({
            code: result.certificateCode,
          });
          const verificationLink = `${baseToeflUrl}?${verificationQs.toString()}`;

          const lTotal = packSummary?.listeningTotal ?? 50;
          const sTotal = packSummary?.structureTotal ?? 40;
          const rTotal = packSummary?.readingTotal ?? 50;

          return (
            <div className="print-cert-outer mt-8 space-y-6">
              {!isPreviewCert &&
                latestSubmittedScore &&
                latestSubmittedScore.certificateCode !==
                  result.certificateCode && (
                  <div className="no-print flex items-start gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-xs text-emerald-950">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    <div>
                      <strong>
                        Kesempatan #{latestSubmittedScore.attemptNumber} Selesai
                        (Skor: {latestSubmittedScore.totalScore})
                      </strong>{" "}
                      — Karena nilai sebelumnya lebih tinggi, sertifikat Anda
                      otomatis menampilkan{" "}
                      <strong>
                        Nilai Tertinggi (Skor {result.totalScore} dari
                        Kesempatan #{result.attemptNumber})
                      </strong>
                      .
                    </div>
                  </div>
                )}

              <DigilearnCertificate
                participantName={
                  result.participantName || result.participantNameMasked || "-"
                }
                certificateCode={result.certificateCode}
                listeningScore={result.listeningScore}
                structureScore={result.structureScore}
                readingScore={result.readingScore}
                totalScore={result.totalScore}
                completedAt={result.completedAt}
                verificationLink={verificationLink}
                isPreviewOnly={isPreviewCert}
                onRegisterUrl="/daftar?serviceType=TOEFL_PREDICTION"
                whatsappUrl={waAdminUrl || undefined}
              />

              <div className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1 text-xs text-slate-600">
                    {packSummary?.packTitle && (
                      <p className="font-semibold text-slate-900">
                        Paket: {packSummary.packTitle}
                      </p>
                    )}
                    {quotaAfterSubmit && (
                      <p className="font-semibold text-emerald-800">
                        Kuota Kesempatan Terpakai:{" "}
                        {quotaAfterSubmit.attemptsUsed}/
                        {quotaAfterSubmit.maxAttempts} (Sisa:{" "}
                        {quotaAfterSubmit.attemptsRemaining}x)
                      </p>
                    )}

                    {isPreviewCert ? (
                      <p className="font-semibold text-amber-800">
                        Simulasi gratis 15 soal selesai. Nama, skor, kode
                        sertifikat, dan tombol cetak dikunci/blur.
                      </p>
                    ) : (
                      <>
                        <p>
                          Kode Sertifikat (Nilai Tertinggi):{" "}
                          <span className="font-mono font-bold text-slate-900">
                            {result.certificateCode}
                          </span>
                        </p>
                        {issuedVerificationToken && (
                          <p>
                            Token Verifikasi:{" "}
                            <span className="break-all font-mono font-bold text-brand-700">
                              {issuedVerificationToken}
                            </span>
                          </p>
                        )}
                        {(typeof result.listeningCorrect === "number" ||
                          typeof result.structureCorrect === "number" ||
                          typeof result.readingCorrect === "number") && (
                          <p className="text-slate-500">
                            Benar per bagian: Listening{" "}
                            {result.listeningCorrect ?? 0}/{lTotal} (
                            {result.listeningScore}) · Structure{" "}
                            {result.structureCorrect ?? 0}/{sTotal} (
                            {result.structureScore}) · Reading{" "}
                            {result.readingCorrect ?? 0}/{rTotal} (
                            {result.readingScore}) · Total:{" "}
                            <strong>{result.totalScore}</strong>
                          </p>
                        )}
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {!isPreviewCert && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(verificationLink);
                            setCopiedLink(true);
                            setTimeout(() => setCopiedLink(false), 2000);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          {copiedLink ? (
                            <>
                              <Check className="h-4 w-4 text-emerald-600" />{" "}
                              Link Tersalin
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4" /> Salin Link Verifikasi
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const rawName = (
                              result.participantName ||
                              result.participantNameMasked ||
                              "Participant"
                            ).trim();
                            document.title = `Certificate - ${rawName.replace(
                              /[\\/:*?"<>|]/g,
                              "-"
                            )}`;
                            window.print();
                          }}
                          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          <Printer className="h-4 w-4" /> Cetak / Simpan PDF
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setResult(null);
                        setLatestSubmittedScore(null);
                        setQuotaAfterSubmit(null);
                        setPackSummary(null);
                        setIssuedVerificationToken("");
                        setStarted(false);
                        setAnswers({});
                        setSecondsLeft(
                          (activePack?.durationMinutes || 20) * 60
                        );
                      }}
                      className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Kembali / Menu Ujian
                    </button>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                  {isPreviewCert ? (
                    <div className="flex flex-col gap-3 rounded-xl border border-brand-200 bg-brand-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-bold text-slate-900">
                          Simulasi Gratis Selesai! Siap Ukur Skor Penuh Anda?
                        </p>
                        <p className="mt-1 leading-relaxed text-slate-700">
                          Daftar paket TOEFL ITP® Prediction PT. Digilearn
                          Technology Indonesia (
                          <strong>{formatRupiah(toeflPricing.finalPrice)}</strong>)
                          untuk membuka 140 soal (Listening 50, Structure 40,
                          Reading 50), 2x kesempatan ujian, E-Book 5 Bab, &amp;
                          sertifikat PDF terverifikasi tanpa blur.
                        </p>
                      </div>
                      <Link
                        href="/daftar?serviceType=TOEFL_PREDICTION"
                        className="inline-flex shrink-0 items-center justify-center rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-700"
                      >
                        Daftar Paket Test ({formatRupiah(TOEFL_PRICE_DEFAULT)})
                      </Link>
                    </div>
                  ) : (
                    <span>
                      Sesuai aturan ujian, kunci jawaban dan pembahasan tidak
                      ditampilkan. Gunakan <strong>Cetak / Simpan PDF</strong>{" "}
                      dengan orientasi <strong>Landscape</strong>.
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })()}
    </div>
  );
}
