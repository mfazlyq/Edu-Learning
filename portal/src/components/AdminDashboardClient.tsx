"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CONTENT_CATEGORY_LABELS,
  EXCEL_COURSE_PRICE_DEFAULT,
  INSTITUTION_STAGE_LABELS,
  PAYMENT_STATUS_LABELS,
  SERVICE_TYPE_LABELS,
  TOEFL_PRICE_DEFAULT,
  formatDateId,
  formatRupiah,
} from "@/lib/constants";
import {
  buildEnrollmentAccessWaMessage,
  buildEnrollmentAccessWaUrl,
  type WaDispatchResult,
} from "@/lib/whatsapp-gateway";
import {
  PROMO_TARGET_LABELS,
  VALID_PROMO_DISCOUNTS,
  getServicePromoPricing,
  resolvePromoConfig,
} from "@/lib/promo";
import { AnimatedPromoPrice } from "@/components/PromoPriceVisual";
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Database,
  DollarSign,
  ExternalLink,
  HardDrive,
  KeyRound,
  Megaphone,
  MessageCircle,
  Plus,
  RefreshCw,
  Server,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Users,
  X,
} from "lucide-react";

interface OverviewData {
  setting: {
    id: string;
    businessName: string;
    tagline: string;
    whatsappNumber: string;
    supportEmail: string;
    bankName: string;
    bankAccountNumber: string;
    bankAccountName: string;
    qrisLabel: string;
    qrisPayload?: string | null;
    moodleTrademarkNoticeAccepted: boolean;
    enableToefl: boolean;
    enableWebSolutions: boolean;
    enableLmsServices: boolean;
    enableOnlineClasses: boolean;
    enableExcelCourse: boolean;
    enableWebsiteService: boolean;
    targetLeads: number;
    targetTrials: number;
    targetPaid: number;
    targetDemos: number;
    defaultReferralCommissionPct: number;
    promoDiscountPct: number;
    promoTheme: string;
    promoTarget: string;
  };
  kpi: {
    totalLeads: number;
    totalTrials: number;
    totalPaid: number;
    totalDemos: number;
    totalRevenue: number;
  };
  courses: Array<{
    id: string;
    title: string;
    category: string;
    audience: string;
    learningMode: string;
    priceSingle: number;
    pricePackage: number;
    livePlatform: string;
    scheduleNote: string;
    isActive: boolean;
    instructor: { id: string; name: string } | null;
  }>;
  enrollments: Array<{
    id: string;
    registrationCode: string;
    serviceType: string;
    preferredMode: string;
    applicantName: string;
    applicantEmail: string;
    applicantPhone: string;
    applicantRole: string;
    isMinor: boolean;
    guardianName: string | null;
    guardianConsent: boolean;
    referralCodeUsed: string | null;
    amountDue: number;
    promoThemeApplied?: string | null;
    promoDiscountPctApplied?: number;
    paymentMethod: string;
    paymentProofNote: string | null;
    paymentStatus: string;
    adminNotes: string | null;
    moodleEnrolStatus: string;
    moodleSyncError: string | null;
    toeflMaxAttempts?: number;
    assignedToeflPackId?: string | null;
    toeflAttemptsUsed?: number;
    accessToken?: string | null;
    createdAt: string;
    course: { id: string; title: string; category: string } | null;
    referrer: { id: string; name: string; referralCode: string | null } | null;
  }>;
  moodleIntegration?: {
    configured: boolean;
    recentLogs: Array<{
      id: string;
      action: string;
      status: string;
      detail: string;
      createdAt: string;
    }>;
  };
  institutionLeads: Array<{
    id: string;
    institutionName: string;
    institutionType: string;
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    estimatedUsers: number;
    serviceModel: string;
    domainRequested: string | null;
    dbNameIsolated: string | null;
    lmsVersion: string;
    stage: string;
    paymentStatus: string;
    lastBackupAt: string | null;
    lastRestoreTestAt: string | null;
    twoFactorEnabled: boolean;
    httpsEnabled: boolean;
    notes: string | null;
  }>;
  contentPlans: Array<{
    id: string;
    weekLabel: string;
    category: string;
    title: string;
    channel: string;
    status: string;
    leadsGenerated: number;
  }>;
  milestones: Array<{
    id: string;
    track: string;
    period: string;
    title: string;
    doneCriteria: string;
    isDone: boolean;
  }>;
  commissions: Array<{
    id: string;
    amount: number;
    status: string;
    createdAt: string;
    promoter: { name: string; referralCode: string | null };
    enrollment: {
      registrationCode: string;
      applicantName: string;
      amountDue: number;
    };
  }>;
  instructors: Array<{ id: string; name: string; email: string }>;
  toeflTestimonials?: Array<{
    id: string;
    enrollmentCode: string;
    participantName: string;
    displayName: string;
    participantRole: string | null;
    rating: number;
    comment: string;
    totalScoreSnapshot: number | null;
    packId: string;
    isApproved: boolean;
    approvedAt: string | null;
    createdAt: string;
  }>;
  excelTestimonials?: Array<{
    id: string;
    enrollmentCode: string;
    participantName: string;
    displayName: string;
    participantRole: string | null;
    rating: number;
    comment: string;
    isApproved: boolean;
    approvedAt: string | null;
    createdAt: string;
  }>;
}

type TabKey =
  | "ENROLLMENTS"
  | "TESTIMONIALS"
  | "LMS"
  | "COURSES"
  | "MARKETING"
  | "SETTINGS";

const VALID_TABS: TabKey[] = [
  "ENROLLMENTS",
  "TESTIMONIALS",
  "LMS",
  "COURSES",
  "MARKETING",
  "SETTINGS",
];

export default function AdminDashboardClient({
  initialTab,
}: {
  initialTab?: string;
}) {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const normalizedInitialTab =
    initialTab && VALID_TABS.includes(initialTab as TabKey)
      ? (initialTab as TabKey)
      : "ENROLLMENTS";
  const [tab, setTab] = useState<TabKey>(normalizedInitialTab);
  const [toast, setToast] = useState("");
  const [copiedRowId, setCopiedRowId] = useState("");
  const [verifiedWaModal, setVerifiedWaModal] = useState<{
    applicantName: string;
    applicantPhone: string;
    serviceType: string;
    registrationCode: string;
    accessToken: string;
    waDispatch: WaDispatchResult | null;
    copied: boolean;
  } | null>(null);

  // Form states
  const [newCourseTitle, setNewCourseTitle] = useState("");
  const [newCourseCat, setNewCourseCat] = useState("Matematika");
  const [newCourseDesc, setNewCourseDesc] = useState("");
  const [newCourseSingle, setNewCourseSingle] = useState("120000");
  const [newCoursePackage, setNewCoursePackage] = useState("390000");

  const [newContentWeek, setNewContentWeek] = useState("Minggu 2 (14–20 Des 2026)");
  const [newContentCat, setNewContentCat] = useState("TIPS_BELAJAR");
  const [newContentTitle, setNewContentTitle] = useState("");
  const [newContentChannel, setNewContentChannel] = useState("Threads");

  const [settingsDraft, setSettingsDraft] = useState<OverviewData["setting"] | null>(
    null
  );

  // Manual Excel participant creator state
  const [showExcelCreator, setShowExcelCreator] = useState(false);
  const [excelName, setExcelName] = useState("");
  const [excelEmail, setExcelEmail] = useState("");
  const [excelPhone, setExcelPhone] = useState("");
  const [excelRole, setExcelRole] = useState("Pencari Kerja");
  const [excelNote, setExcelNote] = useState("");
  const [excelCreating, setExcelCreating] = useState(false);

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as OverviewData;
        setData(json);
        setSettingsDraft(json.setting);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  }

  async function updateEnrollmentStatus(id: string, paymentStatus: string) {
    const res = await fetch(`/api/enrollments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        paymentStatus,
        adminNotes:
          paymentStatus === "VERIFIED"
            ? "Diverifikasi admin — akses aktif."
            : "Perlu konfirmasi ulang bukti bayar.",
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      if (paymentStatus === "VERIFIED" && json.enrollment && json.accessToken) {
        const dispatch = (json.waDispatch as WaDispatchResult | undefined) || null;
        if (dispatch?.status === "SENT") {
          notify(
            `Pembayaran ${json.enrollment.registrationCode} terverifikasi & kode/token otomatis terkirim ke WA peserta.`
          );
        } else {
          notify(
            `Pembayaran ${json.enrollment.registrationCode} terverifikasi. Pesan WA kode & token siap dikirim.`
          );
          setVerifiedWaModal({
            applicantName: json.enrollment.applicantName,
            applicantPhone: json.enrollment.applicantPhone,
            serviceType: json.enrollment.serviceType,
            registrationCode: json.enrollment.registrationCode,
            accessToken: json.accessToken,
            waDispatch: dispatch,
            copied: false,
          });
        }
      } else {
        notify(`Status pendaftaran diperbarui menjadi ${paymentStatus}.`);
      }
      loadData();
    } else {
      notify(json.error || "Gagal memperbarui status pendaftaran.");
    }
  }

  async function regenerateEnrollmentToken(id: string) {
    const res = await fetch(`/api/enrollments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ regenerateAccessToken: true }),
    });
    if (res.ok) {
      notify("Token akses baru berhasil dibuat dan siap dikirim ke peserta.");
      loadData();
    } else {
      const json = await res.json().catch(() => ({}));
      notify(json.error || "Gagal membuat token akses baru.");
    }
  }

  async function updateToeflPackAssignment(
    id: string,
    assignedToeflPackId: string | null
  ) {
    const res = await fetch(`/api/enrollments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assignedToeflPackId }),
    });
    if (res.ok) {
      notify("Paket soal TOEFL peserta diperbarui.");
      loadData();
    } else {
      const json = await res.json().catch(() => ({}));
      notify(json.error || "Gagal memperbarui paket soal.");
    }
  }

  async function syncEnrollmentToMoodle(enrollmentId: string) {
    const res = await fetch("/api/admin/moodle-sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enrollmentId }),
    });
    const json = await res.json();
    if (res.ok) {
      notify(`Moodle sync: ${json.result?.status} — ${json.result?.detail}`);
      loadData();
    } else {
      notify(json.error || "Gagal sinkronisasi ke Moodle.");
    }
  }

  async function updateLead(
    id: string,
    payload: Record<string, string | boolean>
  ) {
    const res = await fetch(`/api/lms/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      notify("Data klien LMS diperbarui.");
      loadData();
    }
  }

  async function handleAddCourse(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newCourseTitle,
        category: newCourseCat,
        description: newCourseDesc,
        priceSingle: Number(newCourseSingle),
        pricePackage: Number(newCoursePackage),
      }),
    });
    if (res.ok) {
      setNewCourseTitle("");
      setNewCourseDesc("");
      notify("Kelas baru berhasil ditambahkan.");
      loadData();
    }
  }

  async function handleAddContent(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        weekLabel: newContentWeek,
        category: newContentCat,
        title: newContentTitle,
        channel: newContentChannel,
      }),
    });
    if (res.ok) {
      setNewContentTitle("");
      notify("Rencana konten mingguan ditambahkan.");
      loadData();
    }
  }

  async function toggleContentStatus(id: string, current: string) {
    const next = current === "PUBLISHED" ? "PLANNED" : "PUBLISHED";
    const res = await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: next }),
    });
    if (res.ok) {
      loadData();
    }
  }

  async function toggleMilestone(id: string, isDone: boolean) {
    const res = await fetch("/api/admin/roadmap", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isDone }),
    });
    if (res.ok) {
      loadData();
    }
  }

  async function moderateTestimonial(
    source: "TOEFL" | "EXCEL",
    id: string,
    payload: { isApproved?: boolean; action?: "DELETE" }
  ) {
    const endpoint =
      source === "EXCEL" ? "/api/excel/testimonials" : "/api/toefl/testimonials";
    const bodyPayload =
      source === "EXCEL" && payload.action === "DELETE"
        ? { id, action: "delete" }
        : { id, ...payload };
    const res = await fetch(endpoint, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bodyPayload),
    });
    const json = await res.json();
    if (!res.ok) {
      notify(json.error || "Gagal memproses moderasi testimoni.");
      return;
    }
    if (payload.action === "DELETE") {
      notify("Testimoni dihapus.");
    } else {
      notify(
        payload.isApproved
          ? `Testimoni disetujui dan tayang di ${
              source === "EXCEL" ? "/kursus-excel" : "/toefl"
            }.`
          : "Testimoni disembunyikan dari tampilan publik."
      );
    }
    loadData(true);
  }

  async function handleCreateManualExcelAccess(e: React.FormEvent) {
    e.preventDefault();
    setExcelCreating(true);
    try {
      const res = await fetch("/api/excel/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicantName: excelName,
          applicantEmail: excelEmail,
          applicantPhone: excelPhone,
          applicantRole: excelRole,
          paymentProofNote: excelNote,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || "Gagal menerbitkan akses Kursus Excel.");
        return;
      }
      setExcelName("");
      setExcelEmail("");
      setExcelPhone("");
      setExcelNote("");
      setShowExcelCreator(false);
      notify(
        `Akses Kursus Excel terbit: ${json.enrollment?.registrationCode} (gunakan tombol Kirim WA).`
      );
      loadData(true);
    } finally {
      setExcelCreating(false);
    }
  }

  async function markCommissionPaid(id: string) {
    const res = await fetch("/api/admin/commissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "PAID" }),
    });
    if (res.ok) {
      notify("Komisi referral ditandai sudah dibayar.");
      loadData();
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settingsDraft) return;
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        businessName: settingsDraft.businessName,
        tagline: settingsDraft.tagline,
        whatsappNumber: settingsDraft.whatsappNumber,
        supportEmail: settingsDraft.supportEmail,
        bankName: settingsDraft.bankName,
        bankAccountNumber: settingsDraft.bankAccountNumber,
        bankAccountName: settingsDraft.bankAccountName,
        qrisLabel: settingsDraft.qrisLabel,
        qrisPayload: settingsDraft.qrisPayload || null,
        moodleTrademarkNoticeAccepted:
          settingsDraft.moodleTrademarkNoticeAccepted,
        enableToefl: settingsDraft.enableToefl,
        enableWebSolutions: settingsDraft.enableWebSolutions,
        enableLmsServices: settingsDraft.enableLmsServices,
        enableOnlineClasses: settingsDraft.enableOnlineClasses,
        enableExcelCourse: settingsDraft.enableExcelCourse,
        enableWebsiteService: settingsDraft.enableWebsiteService,
        targetLeads: settingsDraft.targetLeads,
        targetTrials: settingsDraft.targetTrials,
        targetPaid: settingsDraft.targetPaid,
        targetDemos: settingsDraft.targetDemos,
        defaultReferralCommissionPct:
          settingsDraft.defaultReferralCommissionPct,
        promoDiscountPct: settingsDraft.promoDiscountPct ?? 0,
        promoTheme: settingsDraft.promoTheme || "",
        promoTarget: settingsDraft.promoTarget || "ALL",
      }),
    });
    if (res.ok) {
      notify("Pengaturan bisnis disimpan.");
      router.refresh();
      loadData(true);
    } else {
      const json = await res.json().catch(() => ({}));
      notify(json.error || "Gagal menyimpan pengaturan.");
    }
  }

  async function savePromoCampaign(
    nextPct?: number,
    nextTheme?: string,
    nextTarget?: string
  ) {
    if (!settingsDraft) return;
    const discountPct = nextPct ?? settingsDraft.promoDiscountPct ?? 0;
    const theme = (nextTheme ?? settingsDraft.promoTheme ?? "").trim();
    const target = nextTarget ?? settingsDraft.promoTarget ?? "ALL";

    setSettingsDraft({
      ...settingsDraft,
      promoDiscountPct: discountPct,
      promoTheme: discountPct === 0 ? "" : theme,
      promoTarget: target,
    });

    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        promoDiscountPct: discountPct,
        promoTheme: discountPct === 0 ? "" : theme,
        promoTarget: target,
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      notify(
        discountPct === 0
          ? "Promo dinonaktifkan. Seluruh harga kembali normal."
          : `Promo ${theme || "Spesial"} (-${discountPct}%) aktif otomatis di website!`
      );
      router.refresh();
      loadData(true);
    } else {
      notify(json.error || "Gagal menyimpan kampanye promo.");
    }
  }

  async function toggleMenuVisibility(
    field:
      | "enableToefl"
      | "enableWebSolutions"
      | "enableLmsServices"
      | "enableOnlineClasses"
      | "enableExcelCourse"
      | "enableWebsiteService",
    label: string,
    nextValue: boolean
  ) {
    if (!settingsDraft) return;
    setSettingsDraft({ ...settingsDraft, [field]: nextValue });
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: nextValue }),
    });
    if (res.ok) {
      notify(
        `Menu "${label}" ${
          nextValue ? "DIAKTIFKAN untuk pengunjung umum" : "DINONAKTIFKAN (hanya preview Admin)"
        }.`
      );
      router.refresh();
      loadData(true);
    } else {
      setSettingsDraft({ ...settingsDraft, [field]: !nextValue });
      const json = await res.json().catch(() => ({}));
      notify(json.error || "Gagal mengubah visibilitas menu.");
    }
  }

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">
        Memuat dashboard operasional...
      </div>
    );
  }

  const kpiCards = [
    {
      label: "Calon Peserta Menghubungi",
      value: data.kpi.totalLeads,
      target: data.setting.targetLeads,
      icon: Users,
      color: "text-blue-600",
    },
    {
      label: "Peserta Kelas Percobaan",
      value: data.kpi.totalTrials,
      target: data.setting.targetTrials,
      icon: ClipboardCheck,
      color: "text-emerald-600",
    },
    {
      label: "Peserta Berbayar (Terverifikasi)",
      value: data.kpi.totalPaid,
      target: data.setting.targetPaid,
      icon: DollarSign,
      color: "text-purple-600",
    },
    {
      label: "Demo Sekolah / Kampus",
      value: data.kpi.totalDemos,
      target: data.setting.targetDemos,
      icon: Server,
      color: "text-amber-600",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Dashboard Admin — {data.setting.businessName}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pemantauan target 8 minggu pertama, verifikasi pembayaran manual,
            manajemen klien LMS terisolasi, konten mingguan, dan kepatuhan.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-right">
            <span className="block text-[11px] font-medium text-emerald-700">
              Pendapatan Terverifikasi
            </span>
            <span className="text-base font-extrabold text-emerald-900">
              {formatRupiah(data.kpi.totalRevenue)}
            </span>
          </div>
          <button
            onClick={() => loadData(false)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        </div>
      </div>

      {toast && (
        <div className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
          {toast}
        </div>
      )}

      {/* KPI Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((k) => {
          const Icon = k.icon;
          const pct = Math.min(100, Math.round((k.value / (k.target || 1)) * 100));
          return (
            <div
              key={k.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  {k.label}
                </span>
                <Icon className={`h-5 w-5 ${k.color}`} />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900">
                  {k.value}
                </span>
                <span className="text-xs text-slate-500">
                  / target {k.target} ({pct}%)
                </span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full bg-brand-600"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Menu Visibility Toggles (Langsung Terlihat di Atas Dashboard Admin) */}
      {settingsDraft && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Visibilitas Menu Website (Publik / Non-Admin)
              </h2>
              <p className="text-xs text-slate-500">
                Klik saklar untuk langsung mengaktifkan atau menyembunyikan menu
                di tampilan pengunjung umum.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTab("SETTINGS")}
              className="text-xs font-semibold text-brand-700 hover:text-brand-800"
            >
              Pengaturan Lengkap →
            </button>
          </div>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {(
              [
                { field: "enableToefl", label: "TOEFL ITP Prediction Test" },
                { field: "enableExcelCourse", label: "Kursus Excel untuk Tes Kerja" },
                { field: "enableWebsiteService", label: "Jasa Pembuatan Website" },
                { field: "enableWebSolutions", label: "Sistem Informasi & IT" },
                { field: "enableLmsServices", label: "Layanan LMS" },
                { field: "enableOnlineClasses", label: "Kelas Online" },
              ] as const
            ).map((item) => {
              const active = Boolean(settingsDraft[item.field]);
              return (
                <div
                  key={item.field}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition ${
                    active
                      ? "border-emerald-200 bg-emerald-50/50"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">
                      {item.label}
                    </p>
                    <p
                      className={`text-[10px] font-semibold ${
                        active ? "text-emerald-700" : "text-slate-500"
                      }`}
                    >
                      {active ? "Tampil di Umum" : "Nonaktif (Preview Admin)"}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={active}
                    aria-label={`Saklar ${item.label}`}
                    onClick={() =>
                      toggleMenuVisibility(item.field, item.label, !active)
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand-500 ${
                      active ? "bg-emerald-600" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                        active ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {(() => {
          const pendingTestimonials =
            (data.toeflTestimonials || []).filter((item) => !item.isApproved)
              .length +
            (data.excelTestimonials || []).filter((item) => !item.isApproved)
              .length;
          return [
            { key: "ENROLLMENTS", label: "Verifikasi Pembayaran & Peserta" },
            {
              key: "TESTIMONIALS",
              label:
                pendingTestimonials > 0
                  ? `Testimoni & Rating (${pendingTestimonials} Pending)`
                  : "Testimoni & Rating",
            },
            { key: "LMS", label: "Klien LMS & Backup/Restore" },
            { key: "COURSES", label: "Kelas Online" },
            { key: "MARKETING", label: "Konten Mingguan & Roadmap" },
            { key: "SETTINGS", label: "Komisi & Pengaturan Bisnis" },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key as TabKey)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                tab === t.key
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {t.label}
            </button>
          ));
        })()}
      </div>

      {/* TAB 1: ENROLLMENTS */}
      {tab === "ENROLLMENTS" && (
        <div className="mt-6 space-y-4">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-emerald-950">
                  Aktifkan Akses Peserta Kursus Excel (Transfer WA Manual)
                </h3>
                <p className="text-xs text-emerald-900/80">
                  Terbitkan Kode Akses &amp; Token `/kursus-excel/materi` (Rp 49.999) setelah peserta mengirim bukti transfer ke WhatsApp Admin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowExcelCreator((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
              >
                <Plus className="h-3.5 w-3.5" />
                {showExcelCreator ? "Tutup Form" : "Buat Akses Kursus Excel"}
              </button>
            </div>

            {showExcelCreator && (
              <form
                onSubmit={handleCreateManualExcelAccess}
                className="mt-4 grid gap-3 border-t border-emerald-200 pt-4 sm:grid-cols-2 lg:grid-cols-5"
              >
                <input
                  type="text"
                  required
                  value={excelName}
                  onChange={(e) => setExcelName(e.target.value)}
                  placeholder="Nama Lengkap Peserta"
                  className="rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs text-slate-900"
                />
                <input
                  type="email"
                  required
                  value={excelEmail}
                  onChange={(e) => setExcelEmail(e.target.value)}
                  placeholder="Email Peserta"
                  className="rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs text-slate-900"
                />
                <input
                  type="text"
                  required
                  value={excelPhone}
                  onChange={(e) => setExcelPhone(e.target.value)}
                  placeholder="No. WhatsApp (08...)"
                  className="rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs text-slate-900"
                />
                <select
                  value={excelRole}
                  onChange={(e) => setExcelRole(e.target.value)}
                  className="rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs text-slate-900"
                >
                  <option value="Pencari Kerja">Pencari Kerja</option>
                  <option value="Fresh Graduate">Fresh Graduate</option>
                  <option value="Staff Admin/HR/Finance">Staff Admin/HR/Finance</option>
                  <option value="Mahasiswa">Mahasiswa</option>
                  <option value="Siswa">Siswa</option>
                  <option value="Umum">Umum</option>
                </select>
                <button
                  type="submit"
                  disabled={excelCreating}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
                >
                  {excelCreating ? "Membuat..." : "Terbitkan Kode & Token"}
                </button>
                <input
                  type="text"
                  value={excelNote}
                  onChange={(e) => setExcelNote(e.target.value)}
                  placeholder="Catatan bukti transfer BCA (opsional)"
                  className="sm:col-span-2 lg:col-span-5 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-900"
                />
              </form>
            )}
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">
            Daftar Pendaftaran & Verifikasi Transfer / QRIS Manual
          </h2>
          <table className="mt-4 min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3 py-2.5">Kode / Token / Tanggal</th>
                <th className="px-3 py-2.5">Peserta</th>
                <th className="px-3 py-2.5">Layanan & Kelas</th>
                <th className="px-3 py-2.5">Tagihan & Bukti</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.enrollments.map((en) => {
                const st = PAYMENT_STATUS_LABELS[en.paymentStatus] || {
                  label: en.paymentStatus,
                  color: "bg-slate-100 text-slate-700",
                };
                return (
                  <tr key={en.id} className="align-top">
                    <td className="max-w-[230px] px-3 py-3">
                      <span className="block font-mono font-bold text-slate-900">
                        {en.registrationCode}
                      </span>

                      {en.accessToken ? (
                        <div className="mt-1.5 space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-2">
                          <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-slate-500">
                            <KeyRound className="h-3 w-3 text-brand-600" />
                            Token Akses:
                          </span>
                          <span className="block break-all font-mono text-[10px] font-semibold text-brand-900">
                            {en.accessToken}
                          </span>
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                const textToCopy = `Kode: ${en.registrationCode}\nToken: ${en.accessToken}`;
                                navigator.clipboard?.writeText(textToCopy);
                                setCopiedRowId(en.id);
                                setTimeout(() => setCopiedRowId(""), 1800);
                              }}
                              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-100"
                            >
                              {copiedRowId === en.id ? (
                                <>
                                  <Check className="h-2.5 w-2.5 text-emerald-600" />
                                  Tersalin
                                </>
                              ) : (
                                <>
                                  <Copy className="h-2.5 w-2.5" />
                                  Salin
                                </>
                              )}
                            </button>

                            <a
                              href={buildEnrollmentAccessWaUrl({
                                phone: en.applicantPhone,
                                applicantName: en.applicantName,
                                serviceType: en.serviceType,
                                registrationCode: en.registrationCode,
                                accessToken: en.accessToken!,
                                origin:
                                  typeof window !== "undefined"
                                    ? window.location.origin
                                    : undefined,
                              })}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white hover:bg-emerald-700"
                            >
                              <MessageCircle className="h-2.5 w-2.5" />
                              Kirim WA
                            </a>

                            <button
                              type="button"
                              onClick={() => regenerateEnrollmentToken(en.id)}
                              title="Reset token akses baru"
                              className="inline-flex items-center gap-0.5 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-500 hover:bg-slate-100"
                            >
                              <RefreshCw className="h-2.5 w-2.5" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => regenerateEnrollmentToken(en.id)}
                          className="mt-1.5 inline-flex items-center gap-1 rounded border border-brand-200 bg-brand-50 px-2 py-1 text-[10px] font-bold text-brand-800 hover:bg-brand-100"
                        >
                          <KeyRound className="h-3 w-3" /> Buat Token Akses
                        </button>
                      )}

                      <span className="mt-1.5 block text-[11px] text-slate-500">
                        {formatDateId(en.createdAt)}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span className="block font-bold text-slate-900">
                        {en.applicantName} ({en.applicantRole})
                      </span>
                      <span className="block text-slate-500">
                        {en.applicantPhone} · {en.applicantEmail}
                      </span>
                      {en.isMinor && (
                        <span className="mt-1 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                          Di bawah umur · Wali: {en.guardianName}{" "}
                          {en.guardianConsent ? "(Setuju)" : "(Belum)"}
                        </span>
                      )}
                      {en.referralCodeUsed && (
                        <span className="mt-1 ml-1 inline-block rounded bg-purple-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-purple-800">
                          Ref: {en.referralCodeUsed}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <span className="block font-semibold text-slate-800">
                        {SERVICE_TYPE_LABELS[en.serviceType] || en.serviceType}
                      </span>
                      <span className="text-slate-600">
                        {en.course?.title || "-"}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span className="block font-bold text-slate-900">
                        {en.amountDue === 0
                          ? "GRATIS"
                          : formatRupiah(en.amountDue)}
                      </span>
                      {en.promoDiscountPctApplied &&
                      en.promoDiscountPctApplied > 0 ? (
                        <span className="mt-0.5 inline-block rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
                          Promo {en.promoThemeApplied || "Spesial"} (-
                          {en.promoDiscountPctApplied}%)
                        </span>
                      ) : null}
                      <span className="block text-[11px] text-slate-500">
                        Metode: {en.paymentMethod}
                      </span>
                      {en.paymentProofNote && (
                        <span className="mt-1 block rounded bg-slate-50 p-1.5 text-[11px] text-slate-700">
                          Bukti: {en.paymentProofNote}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold ${st.color}`}
                      >
                        {st.label}
                      </span>
                      <span className="mt-1 block text-[10px] font-mono text-slate-500">
                        {en.serviceType === "TOEFL_PREDICTION"
                          ? `TOEFL: ${en.toeflAttemptsUsed ?? 0}/${en.toeflMaxAttempts ?? 2} · ${en.assignedToeflPackId || "Belum kunci soal"}`
                          : `Moodle: ${en.moodleEnrolStatus}`}
                      </span>
                      {en.serviceType === "TOEFL_PREDICTION" &&
                        (en.toeflAttemptsUsed ?? 0) === 0 && (
                          <select
                            aria-label="Pilih paket soal TOEFL"
                            value={en.assignedToeflPackId || ""}
                            onChange={(e) =>
                              updateToeflPackAssignment(
                                en.id,
                                e.target.value || null
                              )
                            }
                            className="mt-1 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-[10px] text-slate-700"
                          >
                            <option value="">Otomatis saat Tes #1</option>
                            <option value="final-test-1">Kunci: Test 1</option>
                            <option value="final-test-2">Kunci: Test 2</option>
                            <option value="final-test-3">Kunci: Test 3</option>
                          </select>
                        )}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-col gap-1.5">
                        {en.amountDue > 0 && en.paymentStatus !== "VERIFIED" && (
                          <button
                            onClick={() =>
                              updateEnrollmentStatus(en.id, "VERIFIED")
                            }
                            className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700"
                          >
                            Verifikasi
                          </button>
                        )}
                        {en.amountDue > 0 && en.paymentStatus !== "REJECTED" && (
                          <button
                            onClick={() =>
                              updateEnrollmentStatus(en.id, "REJECTED")
                            }
                            className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-100"
                          >
                            Tolak
                          </button>
                        )}
                        {(en.paymentStatus === "VERIFIED" ||
                          en.paymentStatus === "FREE") &&
                          en.course &&
                          en.moodleEnrolStatus !== "SYNCED" && (
                            <button
                              onClick={() => syncEnrollmentToMoodle(en.id)}
                              className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-100"
                            >
                              Sync Moodle
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {/* TAB 2: TESTIMONIALS */}
      {tab === "TESTIMONIALS" &&
        (() => {
          const toeflList = (data.toeflTestimonials || []).map((t) => ({
            ...t,
            source: "TOEFL" as const,
          }));
          const excelList = (data.excelTestimonials || []).map((t) => ({
            ...t,
            totalScoreSnapshot: null as number | null,
            packId: "kursus-excel",
            source: "EXCEL" as const,
          }));
          const allTestimonials = [...excelList, ...toeflList];
          const approvedList = allTestimonials.filter((t) => t.isApproved);
          const pendingList = allTestimonials.filter((t) => !t.isApproved);
          const avgStars =
            allTestimonials.length > 0
              ? (
                  allTestimonials.reduce((acc, t) => acc + t.rating, 0) /
                  allTestimonials.length
                ).toFixed(1)
              : "-";

          return (
            <div className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">
                    Total Testimoni Masuk
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">
                    {allTestimonials.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-sm">
                  <p className="text-xs font-semibold text-amber-800">
                    Menunggu Moderasi
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-amber-950">
                    {pendingList.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm">
                  <p className="text-xs font-semibold text-emerald-800">
                    Tayang di Publik (/toefl)
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-emerald-950">
                    {approvedList.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">
                    Rata-Rata Rating
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-2xl font-extrabold text-slate-900">
                    <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
                    {avgStars} / 5
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-base font-bold text-slate-900">
                  Moderasi Testimoni &amp; Rating Peserta TOEFL
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Hanya testimoni berstatus <strong>Tayang di Publik</strong>{" "}
                  yang tampil di halaman `/toefl` (dengan nama inisial untuk
                  menjaga privasi peserta).
                </p>

                {allTestimonials.length === 0 ? (
                  <p className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-500">
                    Belum ada testimoni peserta yang masuk.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {allTestimonials.map((item) => (
                      <div
                        key={`${item.source}-${item.id}`}
                        className={`flex flex-wrap items-start justify-between gap-4 rounded-xl border p-4 text-xs ${
                          item.isApproved
                            ? "border-emerald-200 bg-emerald-50/30"
                            : "border-amber-200 bg-amber-50/30"
                        }`}
                      >
                        <div className="max-w-2xl space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                                item.source === "EXCEL"
                                  ? "bg-emerald-900 text-white"
                                  : "bg-blue-900 text-white"
                              }`}
                            >
                              {item.source === "EXCEL" ? "EXCEL" : "TOEFL"}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                item.isApproved
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-amber-100 text-amber-900"
                              }`}
                            >
                              {item.isApproved
                                ? "Tayang di Publik"
                                : "Pending Moderasi"}
                            </span>
                            <span className="font-mono font-semibold text-slate-500">
                              {item.enrollmentCode}
                            </span>
                            <span className="inline-flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`h-3.5 w-3.5 ${
                                    star <= item.rating
                                      ? "fill-amber-400 text-amber-500"
                                      : "text-slate-300"
                                  }`}
                                />
                              ))}
                              <strong className="ml-1 text-slate-900">
                                ({item.rating}/5)
                              </strong>
                            </span>
                          </div>
                          <p className="text-sm font-bold text-slate-900">
                            {item.participantName}{" "}
                            <span className="font-normal text-slate-500">
                              → tampil publik sebagai{" "}
                              <strong>{item.displayName}</strong>
                              {item.totalScoreSnapshot
                                ? ` · Skor ${item.totalScoreSnapshot}`
                                : ""}
                            </span>
                          </p>
                          <p className="leading-relaxed text-slate-700">
                            &ldquo;{item.comment}&rdquo;
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Dikirim: {formatDateId(item.createdAt)}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              moderateTestimonial(item.source, item.id, {
                                isApproved: !item.isApproved,
                              })
                            }
                            className={`rounded-lg px-3 py-1.5 font-bold text-white shadow-xs ${
                              item.isApproved
                                ? "bg-slate-700 hover:bg-slate-800"
                                : "bg-emerald-600 hover:bg-emerald-700"
                            }`}
                          >
                            {item.isApproved
                              ? "Sembunyikan"
                              : "Setujui & Tampilkan"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              moderateTestimonial(item.source, item.id, {
                                action: "DELETE",
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 font-semibold text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

      {/* TAB 3: LMS TENANTS */}
      {tab === "LMS" && (
        <div className="mt-6 space-y-4">
          {data.institutionLeads.map((lead) => {
            const slug = (lead.dbNameIsolated || "tenant").replace("moodle_", "");
            const domain = lead.domainRequested || `lms.${slug}.sch.id`;
            return (
              <div
                key={lead.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="rounded bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">
                      {lead.institutionType} · {lead.serviceModel}
                    </span>
                    <h3 className="mt-1 text-lg font-bold text-slate-900">
                      {lead.institutionName}
                    </h3>
                    <p className="text-xs text-slate-600">
                      PIC: {lead.contactName} ({lead.contactPhone} /{" "}
                      {lead.contactEmail}) · Estimasi: {lead.estimatedUsers}{" "}
                      pengguna
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={lead.stage}
                      onChange={(e) =>
                        updateLead(lead.id, { stage: e.target.value })
                      }
                      className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold"
                    >
                      {Object.entries(INSTITUTION_STAGE_LABELS).map(
                        ([val, label]) => (
                          <option key={val} value={val}>
                            {label}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-3">
                  <div>
                    <span className="flex items-center gap-1 font-semibold text-slate-700">
                      <Database className="h-3.5 w-3.5 text-brand-600" />{" "}
                      Database Terisolasi
                    </span>
                    <p className="mt-1 font-mono text-slate-900">
                      {lead.dbNameIsolated} (Moodle {lead.lmsVersion})
                    </p>
                  </div>
                  <div>
                    <span className="flex items-center gap-1 font-semibold text-slate-700">
                      <HardDrive className="h-3.5 w-3.5 text-emerald-600" />{" "}
                      Backup Harian & Uji Pemulihan
                    </span>
                    <p className="mt-1 text-slate-600">
                      Backup: {formatDateId(lead.lastBackupAt)}
                      <br />
                      Restore Drill: {formatDateId(lead.lastRestoreTestAt)}
                    </p>
                  </div>
                  <div>
                    <span className="flex items-center gap-1 font-semibold text-slate-700">
                      <ShieldCheck className="h-3.5 w-3.5 text-purple-600" />{" "}
                      Keamanan (HTTPS & 2FA)
                    </span>
                    <p className="mt-1 text-slate-600">
                      HTTPS: {lead.httpsEnabled ? "Aktif" : "Belum"} · 2FA
                      Admin: {lead.twoFactorEnabled ? "Aktif" : "Belum"}
                    </p>
                  </div>
                </div>

                <div className="mt-3 rounded-lg bg-slate-900 px-3.5 py-2 font-mono text-[11px] text-slate-200">
                  ./infra/scripts/provision-tenant.sh {slug} {domain}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    onClick={() => updateLead(lead.id, { markBackupNow: true })}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Catat Backup Hari Ini
                  </button>
                  <button
                    onClick={() =>
                      updateLead(lead.id, { markRestoreTestNow: true })
                    }
                    className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                  >
                    Catat Uji Pemulihan Bulanan
                  </button>
                  <button
                    onClick={() =>
                      updateLead(lead.id, {
                        twoFactorEnabled: !lead.twoFactorEnabled,
                      })
                    }
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Toggle 2FA
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: COURSES */}
      {tab === "COURSES" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleAddCourse}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h3 className="flex items-center gap-1.5 text-base font-bold text-slate-900">
              <Plus className="h-4 w-4 text-brand-600" /> Tambah Kelas Baru
            </h3>
            <input
              type="text"
              required
              value={newCourseTitle}
              onChange={(e) => setNewCourseTitle(e.target.value)}
              placeholder="Judul kelas"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <select
              value={newCourseCat}
              onChange={(e) => setNewCourseCat(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            >
              <option value="Akuntansi">Akuntansi</option>
              <option value="Manajemen">Manajemen</option>
              <option value="Sistem Informasi">Sistem Informasi</option>
              <option value="Teknik Informatika">Teknik Informatika</option>
              <option value="Matematika">Matematika</option>
              <option value="Bahasa Inggris">Bahasa Inggris</option>
              <option value="IPA">IPA</option>
            </select>
            <textarea
              rows={3}
              required
              value={newCourseDesc}
              onChange={(e) => setNewCourseDesc(e.target.value)}
              placeholder="Deskripsi singkat materi"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={newCourseSingle}
                onChange={(e) => setNewCourseSingle(e.target.value)}
                placeholder="Harga satuan"
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="number"
                value={newCoursePackage}
                onChange={(e) => setNewCoursePackage(e.target.value)}
                placeholder="Harga paket"
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-brand-600 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
            >
              Simpan Kelas
            </button>
          </form>

          <div className="space-y-3 lg:col-span-2">
            {data.courses.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                    {c.category}
                  </span>
                  <h4 className="mt-1 text-sm font-bold text-slate-900">
                    {c.title}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {c.scheduleNote} · Pengajar: {c.instructor?.name || "-"}
                  </p>
                </div>
                <div className="text-right text-xs">
                  <p className="font-bold text-slate-900">
                    {formatRupiah(c.priceSingle)} / {formatRupiah(c.pricePackage)}
                  </p>
                  <p className="text-slate-500">{c.livePlatform}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: MARKETING & ROADMAP */}
      {tab === "MARKETING" && (
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          {/* Content Plan */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Megaphone className="h-5 w-5 text-brand-600" /> Jadwal Konten
              Mingguan (2 Tips, 1 Cuplikan, 1 Soal, 1 Ajakan)
            </h2>

            <form onSubmit={handleAddContent} className="grid gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={newContentWeek}
                onChange={(e) => setNewContentWeek(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <select
                value={newContentCat}
                onChange={(e) => setNewContentCat(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              >
                {Object.entries(CONTENT_CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={newContentTitle}
                onChange={(e) => setNewContentTitle(e.target.value)}
                placeholder="Judul konten mingguan"
                className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <select
                value={newContentChannel}
                onChange={(e) => setNewContentChannel(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              >
                <option value="Threads">Threads</option>
                <option value="Instagram">Instagram</option>
                <option value="TikTok">TikTok</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Email">Email</option>
              </select>
              <button
                type="submit"
                className="rounded-lg bg-brand-600 py-2 text-xs font-bold text-white hover:bg-brand-700"
              >
                Tambah Konten
              </button>
            </form>

            <div className="space-y-2">
              {data.contentPlans.map((cp) => (
                <div
                  key={cp.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 text-xs"
                >
                  <div>
                    <span className="font-semibold text-brand-700">
                      [{cp.channel}] {CONTENT_CATEGORY_LABELS[cp.category] || cp.category}
                    </span>
                    <p className="font-bold text-slate-900">{cp.title}</p>
                    <p className="text-[11px] text-slate-500">{cp.weekLabel}</p>
                  </div>
                  <button
                    onClick={() => toggleContentStatus(cp.id, cp.status)}
                    className={`shrink-0 rounded-full px-3 py-1 font-bold ${
                      cp.status === "PUBLISHED"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {cp.status}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Roadmap Milestones */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" /> Roadmap
              Teknis & Marketing (7 Des 2026 – 31 Jan 2027)
            </h2>
            <div className="space-y-2.5">
              {data.milestones.map((m) => (
                <label
                  key={m.id}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3.5 text-xs hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={m.isDone}
                    onChange={(e) => toggleMilestone(m.id, e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300"
                  />
                  <div>
                    <span
                      className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        m.track === "TECHNICAL"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-purple-100 text-purple-800"
                      }`}
                    >
                      {m.track} · {m.period}
                    </span>
                    <p
                      className={`mt-1 font-bold ${
                        m.isDone
                          ? "text-slate-400 line-through"
                          : "text-slate-900"
                      }`}
                    >
                      {m.title}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Selesai jika: {m.doneCriteria}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: COMMISSIONS & SETTINGS */}
      {tab === "SETTINGS" && settingsDraft && (
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          {/* Menu Feature Toggles (Live Visibilitas Publik) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Kontrol Visibilitas Menu Website (Publik vs Pengembangan)
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Menu yang dinonaktifkan otomatis hilang dari navigasi, beranda,
                  footer, widget WhatsApp, dan pendaftaran publik — sementara
                  Admin tetap dapat membuka tautan preview untuk pengujian.
                </p>
              </div>
              <span className="rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold text-brand-700">
                Perubahan Langsung Aktif (Real-time)
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(
                [
                  {
                    field: "enableToefl",
                    label: "TOEFL ITP Prediction Test",
                    href: "/toefl",
                    desc: "Ujian simulasi, skor, token & verifikasi sertifikat",
                  },
                  {
                    field: "enableExcelCourse",
                    label: "Kursus Excel untuk Tes Kerja",
                    href: "/kursus-excel",
                    desc: "Kursus 5 modul tes kerja, tugas .xlsx & sertifikat",
                  },
                  {
                    field: "enableWebsiteService",
                    label: "Jasa Pembuatan Website",
                    href: "/pembuatan-website",
                    desc: "Katalog template/theme website siap pakai (terpisah dari IT & LMS)",
                  },
                  {
                    field: "enableWebSolutions",
                    label: "Sistem Informasi & IT",
                    href: "/solusi-it",
                    desc: "Aplikasi operasional custom, integrasi API & setup server",
                  },
                  {
                    field: "enableLmsServices",
                    label: "Layanan LMS",
                    href: "/lms",
                    desc: "Paket instalasi & sewa Moodle sekolah/kampus",
                  },
                  {
                    field: "enableOnlineClasses",
                    label: "Kelas Online",
                    href: "/kelas",
                    desc: "Katalog kelas belajar & pendaftaran kelas/trial",
                  },
                ] as const
              ).map((item) => {
                const active = settingsDraft[item.field];
                return (
                  <div
                    key={item.field}
                    className={`flex flex-col justify-between rounded-xl border p-4 transition ${
                      active
                        ? "border-emerald-200 bg-emerald-50/40"
                        : "border-slate-200 bg-slate-50/70"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            active
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {active ? "AKTIF DI UMUM" : "NONAKTIF"}
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={active}
                          aria-label={`Toggle ${item.label}`}
                          onClick={() =>
                            toggleMenuVisibility(item.field, item.label, !active)
                          }
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1 ${
                            active ? "bg-emerald-600" : "bg-slate-300"
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                              active ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>
                      <h3 className="mt-3 text-sm font-bold text-slate-900">
                        {item.label}
                      </h3>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        {item.desc}
                      </p>
                    </div>
                    <div className="mt-3 border-t border-slate-200/70 pt-2.5">
                      <Link
                        href={item.href}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700 hover:text-brand-800"
                      >
                        Buka / Preview {item.href}
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Kampanye Promo & Diskon Otomatis (.999) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            {(() => {
              const previewPromo = resolvePromoConfig({
                promoDiscountPct: settingsDraft.promoDiscountPct ?? 0,
                promoTheme: settingsDraft.promoTheme || "",
                promoTarget: settingsDraft.promoTarget || "ALL",
              });
              const previewToefl = getServicePromoPricing(
                "TOEFL_PREDICTION",
                TOEFL_PRICE_DEFAULT,
                previewPromo
              );
              const previewExcel = getServicePromoPricing(
                "EXCEL_COURSE",
                EXCEL_COURSE_PRICE_DEFAULT,
                previewPromo
              );

              return (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                        <Sparkles className="h-5 w-5 text-rose-500" />
                        Promo Diskon Otomatis (.999) &amp; Tema Spesial
                      </h2>
                      <p className="mt-1 text-xs text-slate-600">
                        Peserta tidak perlu input kode referral — diskon aktif otomatis
                        menampilkan coret harga bergerak, banner atas, dan memotong
                        nominal tagihan resmi di halaman pendaftaran.
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                        previewPromo.isActive
                          ? "bg-rose-100 text-rose-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {previewPromo.isActive
                        ? `AKTIF: ${previewPromo.theme || "Promo Spesial"} (-${previewPromo.discountPct}%)`
                        : "PROMO NONAKTIF (HARGA NORMAL)"}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-6 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-7">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Pilihan Besaran Diskon
                        </label>
                        <div className="mt-2 grid grid-cols-4 gap-2">
                          {Array.from(VALID_PROMO_DISCOUNTS).map((pct) => {
                            const selected =
                              (settingsDraft.promoDiscountPct ?? 0) === pct;
                            return (
                              <button
                                key={pct}
                                type="button"
                                onClick={() =>
                                  setSettingsDraft({
                                    ...settingsDraft,
                                    promoDiscountPct: pct,
                                  })
                                }
                                className={`rounded-xl border px-3 py-2.5 text-xs font-extrabold transition ${
                                  selected
                                    ? pct === 0
                                      ? "border-slate-900 bg-slate-900 text-white"
                                      : "border-rose-600 bg-rose-600 text-white shadow-sm"
                                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                                }`}
                              >
                                {pct === 0 ? "Off (0%)" : `Diskon ${pct}%`}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Tema Promo (Custom Bebas)
                          </label>
                          <input
                            type="text"
                            maxLength={60}
                            value={settingsDraft.promoTheme || ""}
                            onChange={(e) =>
                              setSettingsDraft({
                                ...settingsDraft,
                                promoTheme: e.target.value,
                              })
                            }
                            placeholder="Contoh: Natal, Tahun Baru, Wisuda"
                            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700">
                            Berlaku Untuk Program
                          </label>
                          <select
                            value={settingsDraft.promoTarget || "ALL"}
                            onChange={(e) =>
                              setSettingsDraft({
                                ...settingsDraft,
                                promoTarget: e.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                          >
                            {Object.entries(PROMO_TARGET_LABELS).map(
                              ([key, label]) => (
                                <option key={key} value={key}>
                                  {label}
                                </option>
                              )
                            )}
                          </select>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => savePromoCampaign()}
                          className="rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-rose-700"
                        >
                          Simpan &amp; Terapkan Promo
                        </button>
                        {(settingsDraft.promoDiscountPct ?? 0) > 0 && (
                          <button
                            type="button"
                            onClick={() => savePromoCampaign(0, "", "ALL")}
                            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Matikan Promo (Harga Normal)
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 text-white lg:col-span-5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                        Live Preview Harga Coret (.999)
                      </p>
                      <div className="mt-3 space-y-3">
                        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                          <p className="text-[11px] text-slate-300">
                            TOEFL ITP® Prediction Test
                          </p>
                          <div className="mt-1">
                            <AnimatedPromoPrice
                              pricing={previewToefl}
                              dark
                              size="sm"
                            />
                          </div>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                          <p className="text-[11px] text-slate-300">
                            Kursus Excel untuk Tes Kerja
                          </p>
                          <div className="mt-1">
                            <AnimatedPromoPrice
                              pricing={previewExcel}
                              dark
                              size="sm"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>

          {/* Settings Form */}
          <form
            onSubmit={handleSaveSettings}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Settings className="h-5 w-5 text-brand-600" /> Pengaturan Bisnis
              & Pembayaran
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Nama Usaha
                </label>
                <input
                  type="text"
                  value={settingsDraft.businessName}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      businessName: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  WhatsApp Admin
                </label>
                <input
                  type="text"
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      whatsappNumber: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Nama Bank
                </label>
                <input
                  type="text"
                  value={settingsDraft.bankName}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      bankName: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Nomor Rekening
                </label>
                <input
                  type="text"
                  value={settingsDraft.bankAccountNumber}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      bankAccountNumber: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Atas Nama Rekening
                </label>
                <input
                  type="text"
                  value={settingsDraft.bankAccountName}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      bankAccountName: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Label QRIS
                </label>
                <input
                  type="text"
                  value={settingsDraft.qrisLabel}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      qrisLabel: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  String QRIS Merchant Resmi (Opsional — contoh: 000201010211...)
                </label>
                <input
                  type="text"
                  value={settingsDraft.qrisPayload || ""}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      qrisPayload: e.target.value,
                    })
                  }
                  placeholder="Tempel payload teks QRIS resmi merchant di sini (kosongkan jika QR diarahkan ke WhatsApp Admin)"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Komisi Referral (%)
                </label>
                <input
                  type="number"
                  value={settingsDraft.defaultReferralCommissionPct}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      defaultReferralCommissionPct: Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <label className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-950">
              <input
                type="checkbox"
                checked={settingsDraft.moodleTrademarkNoticeAccepted}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    moodleTrademarkNoticeAccepted: e.target.checked,
                  })
                }
                className="mt-0.5 h-4 w-4 rounded"
              />
              <span>
                Kepatuhan Merek Dagang: Promosikan sebagai &ldquo;Layanan
                Instalasi dan Sewa LMS&rdquo; sebelum memperoleh izin tertulis
                atau kemitraan resmi merek Moodle.
              </span>
            </label>

            <button
              type="submit"
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
            >
              Simpan Pengaturan
            </button>
          </form>

          {/* Commissions */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">
              Buku Besar Komisi Tim Promosi & Referral
            </h2>
            {data.commissions.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">
                Belum ada komisi referral tercatat.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {data.commissions.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">
                        {c.promoter.name} ({c.promoter.referralCode})
                      </p>
                      <p className="text-slate-500">
                        Dari {c.enrollment.registrationCode} ·{" "}
                        {c.enrollment.applicantName}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-slate-900">
                        {formatRupiah(c.amount)}
                      </span>
                      {c.status === "PENDING" ? (
                        <button
                          onClick={() => markCommissionPaid(c.id)}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                        >
                          Tandai Dibayar
                        </button>
                      ) : (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-emerald-800">
                          PAID
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {verifiedWaModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-verify-dispatch-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setVerifiedWaModal(null)}
              aria-label="Tutup pop-up kirim WhatsApp"
              className="absolute right-4 top-4 rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2.5 text-emerald-700">
              <CheckCircle2 className="h-6 w-6 shrink-0" />
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  Pembayaran Terverifikasi
                </span>
                <h3
                  id="wa-verify-dispatch-title"
                  className="text-lg font-extrabold text-slate-900"
                >
                  Kirim Kode &amp; Token ke WA {verifiedWaModal.applicantName}
                </h3>
              </div>
            </div>

            {verifiedWaModal.waDispatch?.detail && (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                {verifiedWaModal.waDispatch.detail}
              </div>
            )}

            <pre className="mt-3 max-h-56 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-[11px] leading-relaxed text-slate-800">
              {buildEnrollmentAccessWaMessage({
                applicantName: verifiedWaModal.applicantName,
                serviceType: verifiedWaModal.serviceType,
                registrationCode: verifiedWaModal.registrationCode,
                accessToken: verifiedWaModal.accessToken,
                origin:
                  typeof window !== "undefined"
                    ? window.location.origin
                    : undefined,
              })}
            </pre>

            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <a
                href={buildEnrollmentAccessWaUrl({
                  phone: verifiedWaModal.applicantPhone,
                  applicantName: verifiedWaModal.applicantName,
                  serviceType: verifiedWaModal.serviceType,
                  registrationCode: verifiedWaModal.registrationCode,
                  accessToken: verifiedWaModal.accessToken,
                  origin:
                    typeof window !== "undefined"
                      ? window.location.origin
                      : undefined,
                })}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setVerifiedWaModal(null)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                Buka &amp; Kirim via WhatsApp
              </a>
              <button
                type="button"
                onClick={() => {
                  const text = buildEnrollmentAccessWaMessage({
                    applicantName: verifiedWaModal.applicantName,
                    serviceType: verifiedWaModal.serviceType,
                    registrationCode: verifiedWaModal.registrationCode,
                    accessToken: verifiedWaModal.accessToken,
                    origin:
                      typeof window !== "undefined"
                        ? window.location.origin
                        : undefined,
                  });
                  navigator.clipboard?.writeText(text);
                  setVerifiedWaModal((prev) =>
                    prev ? { ...prev, copied: true } : null
                  );
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                {verifiedWaModal.copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Salin Pesan
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
