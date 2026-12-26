"use client";

import { useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Flame,
  GraduationCap,
  Heart,
  Home,
  Layers,
  Menu,
  Play,
  PlayCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
  User,
  Users,
  X,
} from "lucide-react";

const JAKARTA_FONT_FAMILY =
  "'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

type CourseCategory = "Semua" | "Produktivitas" | "Bahasa" | "Desain";
type MobileNavTab = "beranda" | "kursus" | "belajar" | "profil";

interface SampleCourse {
  id: string;
  badge: string;
  badgeTone: string;
  category: Exclude<CourseCategory, "Semua">;
  categoryTone: string;
  title: string;
  mentor: string;
  mentorAvatar: string;
  modules: string;
  duration: string;
  rating: string;
  reviews: string;
  price: string;
  originalPrice: string;
  image: string;
}

const SAMPLE_COURSES: SampleCourse[] = [
  {
    id: "excel-dari-nol",
    badge: "Bestseller",
    badgeTone: "bg-white text-[#1B2A4E] border-[#EFE3D4]",
    category: "Produktivitas",
    categoryTone: "bg-[#DCFCE7] text-[#15803D]",
    title: "Excel dari Nol",
    mentor: "Rina Wijaya, S.Kom.",
    mentorAvatar: "/images/website-cat01/mentor-nadia.jpg",
    modules: "12 modul",
    duration: "4,5 jam",
    rating: "4.9",
    reviews: "2.314",
    price: "Rp99rb",
    originalPrice: "Rp199rb",
    image: "/images/website-cat04/course-excel.jpg",
  },
  {
    id: "bahasa-inggris-percakapan",
    badge: "Favorit",
    badgeTone: "bg-white text-[#1B2A4E] border-[#EFE3D4]",
    category: "Bahasa",
    categoryTone: "bg-[#DBEAFE] text-[#1D4ED8]",
    title: "Bahasa Inggris Percakapan",
    mentor: "Andi Pratama, M.Pd.",
    mentorAvatar: "/images/website-cat01/mentor-rizky.jpg",
    modules: "18 modul",
    duration: "6 jam",
    rating: "4.8",
    reviews: "1.876",
    price: "Rp149rb",
    originalPrice: "Rp249rb",
    image: "/images/website-cat04/course-english.jpg",
  },
  {
    id: "desain-canva-umkm",
    badge: "Baru",
    badgeTone: "bg-white text-[#1B2A4E] border-[#EFE3D4]",
    category: "Desain",
    categoryTone: "bg-[#FFE4DE] text-[#D84527]",
    title: "Desain Canva untuk UMKM",
    mentor: "Sari Larasati",
    mentorAvatar: "/images/website-cat01/kelasku-hero.jpg",
    modules: "10 modul",
    duration: "3,5 jam",
    rating: "4.9",
    reviews: "1.203",
    price: "Rp79rb",
    originalPrice: "Rp149rb",
    image: "/images/website-cat04/course-canva.jpg",
  },
];

const KEUNGGULAN_ITEMS = [
  {
    title: "Mentor Berpengalaman",
    desc: "Dibimbing langsung oleh praktisi industri & pengajar ramah pemula dengan studi kasus nyata.",
    icon: Users,
    iconBox: "bg-[#FFE6DF] text-[#FF6B4A]",
  },
  {
    title: "Belajar Fleksibel",
    desc: "Video pendek 5–10 menit, kuis interaktif, dan streak harian yang nyaman diakses dari laptop atau HP.",
    icon: Clock,
    iconBox: "bg-[#FFF3CC] text-[#B45309]",
  },
  {
    title: "Sertifikat Resmi",
    desc: "Setiap penyelesaian modul membuka sertifikat kelulusan digital contoh untuk melengkapi portofolio.",
    icon: Award,
    iconBox: "bg-[#E0F2FE] text-[#0369A1]",
  },
];

const SAMPLE_MENTORS = [
  {
    name: "Rina Wijaya, S.Kom.",
    role: "Mentor Produktivitas & Data",
    specialty: "Excel, Dashboard Bisnis & Automasi",
    rating: "4.9",
    learners: "42rb+ siswa contoh",
    avatar: "/images/website-cat01/mentor-nadia.jpg",
  },
  {
    name: "Andi Pratama, M.Pd.",
    role: "Mentor Bahasa Inggris",
    specialty: "Daily Conversation & Wawancara Kerja",
    rating: "4.9",
    learners: "36rb+ siswa contoh",
    avatar: "/images/website-cat01/mentor-rizky.jpg",
  },
  {
    name: "Dimas Santoso",
    role: "Mentor Desain & Branding",
    specialty: "Canva UMKM, Konten Sosmed & Promosi",
    rating: "4.8",
    learners: "29rb+ siswa contoh",
    avatar: "/images/website-cat01/mentor-dimas.jpg",
  },
];

const SAMPLE_TESTIMONIALS = [
  {
    name: "Nadia Putri",
    role: "Staf Admin Operasional",
    quote:
      "Tampilannya ringan dan progress bar bikin semangat nyicil 1 modul setiap pulang kerja sampai tuntas.",
    tag: "Contoh tampilan • Excel dari Nol",
  },
  {
    name: "Bagas Kurniawan",
    role: "Pemilik Kedai Kopi Lokal",
    quote:
      "Materi Canva-nya langsung bisa dipakai bikin promo menu mingguan tanpa perlu software desain yang rumit.",
    tag: "Contoh tampilan • Desain Canva",
  },
];

const SAMPLE_FAQS = [
  {
    q: "Apakah kelas cocok untuk pemula yang baru mulai dari nol?",
    a: "Ya. Materi disusun bertahap dari pengenalan dasar, contoh kasus sehari-hari, hingga latihan singkat di akhir modul.",
  },
  {
    q: "Apakah ada pratinjau progres dan sertifikat setelah lulus?",
    a: "Setiap peserta bisa memantau persentase modul, poin XP, streak mingguan, serta mengunduh sertifikat digital setelah menuntaskan kelas.",
  },
  {
    q: "Bisakah website e-learning ini dihubungkan ke pembayaran & WhatsApp admin?",
    a: "Bisa. DigiLearn menyesuaikan paket kelas, integrasi checkout, serta alur login siswa sesuai kebutuhan lembaga Anda.",
  },
];

function KelasPintarLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2 shrink-0 select-none">
      <div className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF6B4A] to-[#FF8A5B] shadow-sm">
        <BookOpen className="h-4 w-4 text-white" strokeWidth={2.5} />
        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#1B2A4E] ring-2 ring-[#FFFBF5]">
          <GraduationCap className="h-2.5 w-2.5 text-[#FFC94D]" strokeWidth={2.5} />
        </span>
      </div>
      <div className={compact ? "leading-none" : "leading-[1.05]"}>
        <span className="block text-[13px] font-extrabold tracking-tight text-[#1B2A4E]">
          Kelas
        </span>
        <span className="inline-flex items-center gap-0.5 text-[13px] font-extrabold tracking-tight text-[#FF6B4A]">
          Pintar
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#FF6B4A]" />
        </span>
      </div>
    </div>
  );
}

/**
 * Thumbnail kartu Kategori 04 (LMS / E-Learning - KelasPintar V3).
 */
export function LmsElearningCardThumbnail() {
  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative flex h-full w-full flex-col overflow-hidden bg-[#FFF6EC] text-[#1B2A4E] select-none"
    >
      {/* Mini navbar */}
      <div className="flex items-center justify-between border-b border-[#F2E4D4] bg-[#FFFBF5] px-3 py-1.5">
        <div className="flex items-center gap-1.5">
          <span className="flex h-4 w-4 items-center justify-center rounded-md bg-[#FF6B4A]">
            <BookOpen className="h-2.5 w-2.5 text-white" />
          </span>
          <span className="text-[9px] font-extrabold tracking-tight text-[#1B2A4E]">
            Kelas<span className="text-[#FF6B4A]">Pintar</span>
          </span>
        </div>
        <div className="flex items-center gap-2 text-[7px] font-semibold text-[#64748B]">
          <span>Kursus</span>
          <span>Mentor</span>
          <span className="rounded-full bg-[#FF6B4A] px-2 py-0.5 font-bold text-white">
            Mulai Gratis
          </span>
        </div>
      </div>

      {/* Hero miniature */}
      <div className="relative grid flex-1 grid-cols-12 items-center gap-2 px-3 pt-2.5 pb-1.5">
        <div className="col-span-6 space-y-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[6.5px] font-bold text-[#1B2A4E] shadow-xs ring-1 ring-[#F2E4D4]">
            <Star className="h-2 w-2 fill-[#FFC94D] text-[#FFC94D]" />
            Platform Belajar #1
          </span>
          <h4 className="text-[11px] font-extrabold leading-[1.15] tracking-tight text-[#1B2A4E]">
            Belajar Skill Baru Jadi Semudah{" "}
            <span className="text-[#FF6B4A] underline decoration-[#FF6B4A]/50 decoration-2 underline-offset-2">
              Bermain
            </span>
          </h4>
          <div className="flex items-center gap-1.5 pt-0.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FF6B4A] px-2 py-0.5 text-[6.5px] font-bold text-white">
              <Play className="h-2 w-2 fill-white" /> Coba Gratis
            </span>
            <span className="rounded-full border border-[#E5D5C3] bg-white px-1.5 py-0.5 text-[6.5px] font-bold text-[#1B2A4E]">
              Katalog
            </span>
          </div>
          <p className="text-[6px] font-semibold text-[#64748B]">
            120.000+ pembelajar · 4.9/5 (Contoh)
          </p>
        </div>

        <div className="relative col-span-6 flex h-full items-center justify-center">
          <div className="relative h-24 w-full overflow-hidden rounded-xl border border-[#F2E4D4] bg-[#FFF2E2]">
            <img
              src="/images/website-cat04/hero-students.jpg"
              alt="Ilustrasi siswa KelasPintar"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute right-1.5 top-1.5 rounded-lg bg-white/95 px-1.5 py-0.5 shadow-xs">
              <span className="flex items-center gap-0.5 text-[6px] font-extrabold text-[#1B2A4E]">
                <Flame className="h-2 w-2 fill-[#FF6B4A] text-[#FF6B4A]" /> 12 Hari Streak
              </span>
            </div>
            <div className="absolute bottom-1.5 left-1.5 right-1.5 rounded-lg border border-[#EFE2D2] bg-white/95 px-1.5 py-1 shadow-xs">
              <div className="flex items-center justify-between text-[6px] font-bold text-[#1B2A4E]">
                <span>Halo, Aira · Excel Modul 4</span>
                <span className="text-[#16A34A]">68%</span>
              </div>
              <div className="mt-0.5 h-1 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div className="h-full w-[68%] rounded-full bg-[#16A34A]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 3 colorful courses strip */}
      <div className="grid grid-cols-3 gap-1.5 bg-white/90 px-3 py-2 border-t border-[#F2E4D4]">
        {SAMPLE_COURSES.map((course) => (
          <div
            key={course.id}
            className="overflow-hidden rounded-lg border border-[#EFE2D2] bg-white"
          >
            <div className="relative h-9 w-full overflow-hidden">
              <img
                src={course.image}
                alt={course.title}
                className="h-full w-full object-cover object-center"
              />
              <span className="absolute left-1 top-1 rounded-full bg-white/95 px-1 py-0.2 text-[5px] font-bold text-[#1B2A4E]">
                {course.badge}
              </span>
            </div>
            <div className="p-1">
              <p className="truncate text-[6.5px] font-extrabold text-[#1B2A4E]">
                {course.title}
              </p>
              <div className="mt-0.5 flex items-center justify-between text-[5.5px]">
                <span className="font-bold text-[#FF6B4A]">{course.price}</span>
                <span className="text-[#64748B]">★ {course.rating}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Full-page preview interaktif Kategori 04 (LMS / E-Learning - KelasPintar V3)
 * Mendukung mode Desktop dan Mobile secara responsif.
 */
export function LmsElearningFullPage({
  deviceMode,
}: {
  deviceMode: "desktop" | "mobile";
}) {
  const isMobile = deviceMode === "mobile";

  const [activeCategory, setActiveCategory] = useState<CourseCategory>("Semua");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [likedIds, setLikedIds] = useState<string[]>(["excel-dari-nol"]);
  const [billingCycle, setBillingCycle] = useState<"bulanan" | "tahunan">("bulanan");
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMobileTab, setActiveMobileTab] = useState<MobileNavTab>("beranda");

  const toggleLike = (id: string) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredCourses = SAMPLE_COURSES.filter((course) => {
    const matchCategory =
      activeCategory === "Semua" || course.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      course.title.toLowerCase().includes(q) ||
      course.mentor.toLowerCase().includes(q) ||
      course.category.toLowerCase().includes(q);
    return matchCategory && matchQuery;
  });

  const scrollToSection = (sectionId: string, mobileTab?: MobileNavTab) => {
    if (mobileTab) setActiveMobileTab(mobileTab);
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div
      style={{ fontFamily: JAKARTA_FONT_FAMILY }}
      className="relative flex min-h-full w-full flex-col bg-[#FFF6EC] text-[#1B2A4E] antialiased"
    >
      {/* 1. NAVBAR */}
      <header className="sticky top-0 z-30 border-b border-[#F2E4D4] bg-[#FFFBF5]/95 backdrop-blur-md">
        <div
          className={`mx-auto flex items-center justify-between ${
            isMobile ? "px-4 py-3" : "px-6 py-3.5"
          }`}
        >
          <KelasPintarLogo compact={isMobile} />

          {!isMobile ? (
            <>
              <nav className="flex items-center gap-5 text-[13px] font-bold text-[#1B2A4E]">
                <button
                  type="button"
                  onClick={() => scrollToSection("kp-kursus")}
                  className="inline-flex items-center gap-1 hover:text-[#FF6B4A] transition-colors"
                >
                  Kursus <ChevronDown className="h-3.5 w-3.5 text-[#FF6B4A]" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("kp-mentor")}
                  className="hover:text-[#FF6B4A] transition-colors"
                >
                  Mentor
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("kp-harga")}
                  className="hover:text-[#FF6B4A] transition-colors"
                >
                  Harga
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("kp-keunggulan")}
                  className="hover:text-[#FF6B4A] transition-colors"
                >
                  Tentang
                </button>
              </nav>

              <div className="flex items-center gap-2.5">
                {searchOpen ? (
                  <div className="flex items-center gap-1.5 rounded-full border border-[#E7D8C7] bg-white px-3 py-1 shadow-xs">
                    <Search className="h-3.5 w-3.5 text-[#64748B]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        const el = document.getElementById("kp-kursus");
                        if (el && e.target.value.length === 1) {
                          el.scrollIntoView({ behavior: "smooth", block: "nearest" });
                        }
                      }}
                      placeholder="Cari Excel, Canva..."
                      className="w-28 bg-transparent text-xs font-medium text-[#1B2A4E] outline-none placeholder:text-[#94A3B8]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setSearchOpen(false);
                      }}
                      aria-label="Tutup pencarian"
                      className="text-[#94A3B8] hover:text-[#1B2A4E]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    aria-label="Cari kursus"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#1B2A4E] hover:bg-[#FFF0DF] transition-colors"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => scrollToSection("kp-dashboard-mini")}
                  className="px-2.5 py-1.5 text-[13px] font-bold text-[#1B2A4E] hover:text-[#FF6B4A] transition-colors"
                >
                  Masuk
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("kp-harga")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FF6B4A] px-4 py-2 text-[12.5px] font-extrabold text-white shadow-[0_6px_16px_rgba(255,107,74,0.28)] hover:bg-[#F25A38] transition-colors"
                >
                  Mulai Gratis <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Menu navigasi KelasPintar"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EFE2D2] bg-white text-[#1B2A4E]"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          )}
        </div>

        {/* Mobile dropdown menu */}
        {isMobile && mobileMenuOpen && (
          <div className="border-t border-[#F2E4D4] bg-[#FFFBF5] px-4 py-3 space-y-2.5">
            <div className="flex items-center gap-2 rounded-xl border border-[#E7D8C7] bg-white px-3 py-2">
              <Search className="h-3.5 w-3.5 text-[#64748B]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kursus populer..."
                className="w-full bg-transparent text-xs font-medium text-[#1B2A4E] outline-none placeholder:text-[#94A3B8]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => scrollToSection("kp-kursus", "kursus")}
                className="rounded-xl bg-[#FFF6EC] px-3 py-2 text-left text-[#1B2A4E]"
              >
                Kursus Populer
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("kp-dashboard-mini", "belajar")}
                className="rounded-xl bg-[#FFF6EC] px-3 py-2 text-left text-[#1B2A4E]"
              >
                Dashboard Mini
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("kp-mentor", "profil")}
                className="rounded-xl bg-[#FFF6EC] px-3 py-2 text-left text-[#1B2A4E]"
              >
                Mentor Pilihan
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("kp-harga")}
                className="rounded-xl bg-[#FFF6EC] px-3 py-2 text-left text-[#1B2A4E]"
              >
                Paket & FAQ
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 2. HERO + 3. FLOATING MINI DASHBOARD PREVIEW */}
      <section
        id="kp-hero"
        className={`relative overflow-hidden bg-gradient-to-br from-[#FFF6EC] via-[#FFF9F2] to-[#FCEFD9] ${
          isMobile ? "px-4 pt-4 pb-6" : "px-6 pt-7 pb-10"
        }`}
      >
        {/* Decorative background halo */}
        <div className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-[#DCEEFF]/60 blur-2xl" />
        <div className="pointer-events-none absolute left-1/3 bottom-0 h-44 w-44 rounded-full bg-[#FFE2C6]/60 blur-2xl" />

        <div
          className={`relative mx-auto ${
            isMobile ? "space-y-4" : "grid grid-cols-12 items-start gap-6"
          }`}
        >
          {/* Left Hero Copy */}
          <div className={isMobile ? "space-y-3" : "col-span-6 space-y-4 pt-2"}>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#F3E4D2] bg-white px-3 py-1 shadow-xs">
              <Star className="h-3.5 w-3.5 fill-[#FFC94D] text-[#FFC94D]" />
              <span className="text-[11px] font-bold text-[#1B2A4E]">
                {isMobile
                  ? "Belajar Jadi Lebih Seru!"
                  : "Platform Belajar #1 untuk Generasi Muda"}
              </span>
            </div>

            <h1
              className={`font-extrabold tracking-tight text-[#1B2A4E] ${
                isMobile ? "text-[26px] leading-[1.15]" : "text-[34px] leading-[1.12]"
              }`}
            >
              Belajar Skill Baru Jadi Semudah{" "}
              <span className="relative inline-block text-[#FF6B4A]">
                Bermain
                <svg
                  viewBox="0 0 180 12"
                  fill="none"
                  className="absolute -bottom-1 left-0 w-full"
                  aria-hidden="true"
                >
                  <path
                    d="M3 8.5C45 2.5 135 2.5 177 8.5"
                    stroke="#FF6B4A"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p
              className={`font-medium leading-relaxed text-[#475569] ${
                isMobile ? "text-[12.5px]" : "text-[13.5px]"
              }`}
            >
              {isMobile
                ? "Kelas interaktif, mentor keren, dan sertifikat resmi. Mulai belajar dari nol kapan saja!"
                : "Kuasai Excel, Bahasa Inggris, Desain, dan banyak skill lainnya lewat kelas interaktif, mentor berpengalaman, dan belajar kapan saja dari mana saja."}
            </p>

            {/* CTA Buttons */}
            <div className={`flex flex-wrap items-center gap-2.5 pt-0.5`}>
              <button
                type="button"
                onClick={() => scrollToSection("kp-dashboard-mini", "belajar")}
                className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#FF6B4A] font-extrabold text-white shadow-[0_8px_20px_rgba(255,107,74,0.3)] hover:bg-[#F25A38] transition-colors ${
                  isMobile ? "w-full py-2.5 text-[13px]" : "px-5 py-2.5 text-[13px]"
                }`}
              >
                Coba Kelas Gratis
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#FF6B4A]">
                  <Play className="h-2.5 w-2.5 fill-[#FF6B4A] ml-0.5" />
                </span>
              </button>

              {!isMobile && (
                <button
                  type="button"
                  onClick={() => scrollToSection("kp-kursus")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D5C3] bg-white px-4 py-2.5 text-[13px] font-bold text-[#1B2A4E] hover:border-[#FF6B4A] hover:text-[#FF6B4A] transition-colors"
                >
                  Lihat Katalog <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Trust strip */}
            {!isMobile && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <div className="flex -space-x-2">
                  {[
                    "/images/website-cat01/mentor-rizky.jpg",
                    "/images/website-cat01/mentor-nadia.jpg",
                    "/images/website-cat01/mentor-dimas.jpg",
                  ].map((src, i) => (
                    <img
                      key={src}
                      src={src}
                      alt={`Pembelajar ${i + 1}`}
                      className="h-8 w-8 rounded-full border-2 border-white object-cover object-top shadow-xs"
                    />
                  ))}
                </div>
                <div className="leading-tight">
                  <p className="text-[11.5px] font-bold text-[#1B2A4E]">
                    Dipercaya 120.000+ pembelajar{" "}
                    <span className="font-semibold text-[#94A3B8]">(Contoh tampilan)</span>
                  </p>
                  <div className="mt-0.5 flex items-center gap-1">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="h-3 w-3 fill-[#FFC94D] text-[#FFC94D]"
                        />
                      ))}
                    </div>
                    <span className="text-[10.5px] font-bold text-[#475569]">
                      4.9/5 dari 12rb ulasan
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Hero Illustration + Floating Achievement Cards */}
          <div className={isMobile ? "relative" : "relative col-span-6"}>
            <div className="relative overflow-hidden rounded-3xl border border-[#F2E3D0] bg-[#FCEFD9] shadow-sm">
              <img
                src="/images/website-cat04/hero-students.jpg"
                alt="Siswa belajar ceria bersama di KelasPintar"
                className={`w-full object-cover object-center ${
                  isMobile ? "h-44" : "h-[248px]"
                }`}
              />

              {/* Floating Card 1: Sertifikat Selesai */}
              <div className="absolute left-2.5 top-2.5 flex items-center gap-2 rounded-2xl border border-[#EFE2D2] bg-white/95 px-2.5 py-1.5 shadow-md backdrop-blur-xs">
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#6D28D9]">
                  <Trophy className="h-3.5 w-3.5" />
                </span>
                <div className="leading-tight">
                  <p className="text-[10px] font-extrabold text-[#1B2A4E]">
                    Sertifikat Selesai
                  </p>
                  <p className="text-[9px] font-semibold text-[#64748B]">
                    Kelas Excel dari Nol
                  </p>
                </div>
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#FF6B4A] text-white">
                  <Check className="h-2.5 w-2.5" strokeWidth={3} />
                </span>
              </div>

              {/* Floating Card 2: 12 Hari Streak! */}
              <div className="absolute right-2.5 top-2.5 rounded-2xl border border-[#EFE2D2] bg-white/95 px-2.5 py-1.5 shadow-md backdrop-blur-xs">
                <div className="flex items-center gap-1.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FFE6DF] text-[#FF6B4A]">
                    <Flame className="h-3.5 w-3.5 fill-[#FF6B4A]" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-[10px] font-extrabold text-[#1B2A4E]">
                      12 Hari Streak!
                    </p>
                    <p className="text-[8.5px] font-semibold text-[#64748B]">
                      Contoh tampilan
                    </p>
                  </div>
                </div>
              </div>

              {/* Floating Card 3: Skill Level Naik */}
              {!isMobile && (
                <div className="absolute right-2.5 bottom-3 flex items-center gap-2 rounded-2xl border border-[#EFE2D2] bg-white/95 px-2.5 py-1.5 shadow-md backdrop-blur-xs">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#15803D]">
                    <TrendingUp className="h-3.5 w-3.5" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-[9.5px] font-extrabold text-[#1B2A4E]">
                      Skill Level Naik
                    </p>
                    <p className="text-[8.5px] font-semibold text-[#15803D]">
                      +250 XP minggu ini
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 3. PRATINJAU DASHBOARD MINI MELAYANG */}
        <div
          id="kp-dashboard-mini"
          className={`relative z-10 mx-auto ${
            isMobile ? "mt-4" : "-mt-2 max-w-[680px] ml-auto"
          }`}
        >
          <div className="rounded-2xl border border-[#EFE2D2] bg-white p-4 shadow-[0_18px_40px_rgba(27,42,78,0.09)]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-[14px] font-extrabold text-[#1B2A4E]">
                    Halo, Aira! 👋
                  </h2>
                  <span className="rounded-full bg-[#FFF6EC] px-2 py-0.5 text-[9.5px] font-bold text-[#9A3412] ring-1 ring-[#F2DFCA]">
                    Pratinjau Dashboard (Contoh tampilan)
                  </span>
                </div>
                <p className="text-[11px] font-medium text-[#64748B]">
                  Lanjutkan belajarmu hari ini tanpa kehilangan ritme
                </p>
              </div>
              <span className="rounded-lg bg-[#FFF6EC] px-2 py-1 text-[10px] font-bold text-[#1B2A4E]">
                Aktif
              </span>
            </div>

            {/* Active Course Progress Row */}
            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#F3E6D8] bg-[#FFFBF5] p-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#16804B] text-white font-extrabold text-base shadow-xs">
                  X
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-extrabold text-[#1B2A4E]">
                    Excel dari Nol
                  </p>
                  <p className="truncate text-[10.5px] font-medium text-[#64748B]">
                    Modul 4 · Tabel & Rumus
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E2E8F0]">
                      <div className="h-full w-[68%] rounded-full bg-[#16A34A]" />
                    </div>
                    <span className="text-[10.5px] font-extrabold text-[#1B2A4E]">
                      68%
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                aria-label="Lanjutkan modul Excel dari Nol"
                onClick={() => scrollToSection("kp-kursus")}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1B2A4E] text-white shadow-sm hover:bg-[#FF6B4A] transition-colors"
              >
                <Play className="h-4 w-4 fill-white ml-0.5" />
              </button>
            </div>

            {/* XP + Total Belajar + Weekly Days */}
            <div
              className={`mt-3 flex ${
                isMobile ? "flex-col gap-2.5" : "items-center justify-between gap-4"
              } border-t border-[#F4EAE0] pt-3`}
            >
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FEF3C7] text-[#D97706]">
                    <Clock className="h-3.5 w-3.5" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-[11px] font-extrabold text-[#1B2A4E]">6 jam</p>
                    <p className="text-[9.5px] font-medium text-[#64748B]">
                      Total Belajar
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#DBEAFE] text-[#2563EB]">
                    <Star className="h-3.5 w-3.5 fill-[#2563EB]" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-[11px] font-extrabold text-[#1B2A4E]">1.250 XP</p>
                    <p className="text-[9.5px] font-medium text-[#64748B]">
                      Poin Saya
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {["S", "S", "R", "K", "J", "S", "M"].map((day, idx) => {
                  const active = idx < 5;
                  return (
                    <div key={`${day}-${idx}`} className="flex flex-col items-center gap-1">
                      <span className="text-[9px] font-bold text-[#64748B]">{day}</span>
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full ${
                          active
                            ? idx === 4
                              ? "bg-[#FF6B4A] text-white"
                              : "bg-[#1B2A4E] text-white"
                            : "bg-[#F1F5F9] text-[#94A3B8]"
                        }`}
                      >
                        {active && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. KURSUS POPULER + 5. FILTER KATEGORI */}
      <section
        id="kp-kursus"
        className={`bg-white ${isMobile ? "px-4 py-5" : "px-6 py-8"}`}
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <h2
                className={`font-extrabold tracking-tight text-[#1B2A4E] ${
                  isMobile ? "text-[17px]" : "text-[21px]"
                }`}
              >
                Kursus Populer
              </h2>
              <Sparkles className="h-4 w-4 text-[#FF6B4A]" />
            </div>
            <p className="text-[11.5px] font-medium text-[#64748B]">
              Pilihan kelas favorit minggu ini ·{" "}
              <span className="font-semibold text-[#94A3B8]">Harga contoh tampilan</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveCategory("Semua");
              setSearchQuery("");
            }}
            className="inline-flex items-center gap-1 text-[11.5px] font-extrabold text-[#FF6B4A] hover:underline"
          >
            Lihat Semua <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {(["Semua", "Produktivitas", "Bahasa", "Desain"] as CourseCategory[]).map(
            (cat) => {
              const selected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-[11.5px] font-bold transition-all ${
                    selected
                      ? "bg-[#1B2A4E] text-white shadow-xs"
                      : "bg-[#FFF6EC] text-[#475569] hover:bg-[#FFE6DF] hover:text-[#1B2A4E]"
                  }`}
                >
                  {cat}
                </button>
              );
            }
          )}
        </div>

        {/* Courses Grid */}
        {filteredCourses.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-[#E2D4C4] bg-[#FFFBF5] p-6 text-center">
            <p className="text-xs font-bold text-[#1B2A4E]">
              Tidak ada kursus contoh yang cocok dengan pencarian &quot;{searchQuery}&quot;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("Semua");
              }}
              className="mt-2 rounded-full bg-[#FF6B4A] px-3.5 py-1 text-[11px] font-bold text-white"
            >
              Reset Filter
            </button>
          </div>
        ) : isMobile ? (
          <div className="mt-4 space-y-3">
            {filteredCourses.map((course) => (
              <div
                key={course.id}
                className="flex items-center gap-3 rounded-2xl border border-[#EFE3D5] bg-white p-2.5 shadow-xs"
              >
                <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl">
                  <img
                    src={course.image}
                    alt={course.title}
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[9.5px] font-bold ${course.categoryTone}`}
                  >
                    {course.category}
                  </span>
                  <h3 className="mt-0.5 truncate text-[13px] font-extrabold text-[#1B2A4E]">
                    {course.title}
                  </h3>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1B2A4E]">
                      <Star className="h-3 w-3 fill-[#FFC94D] text-[#FFC94D]" />
                      {course.rating}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[12.5px] font-extrabold text-[#FF6B4A]">
                        {course.price}
                      </span>
                      <button
                        type="button"
                        onClick={() => scrollToSection("kp-dashboard-mini", "belajar")}
                        aria-label={`Lihat ${course.title}`}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1B2A4E] text-white"
                      >
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-3 gap-4">
            {filteredCourses.map((course) => {
              const isLiked = likedIds.includes(course.id);
              return (
                <article
                  key={course.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#EFE3D5] bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative h-32 w-full overflow-hidden">
                    <img
                      src={course.image}
                      alt={course.title}
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                    />
                    <span
                      className={`absolute left-2.5 top-2.5 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold shadow-xs ${course.badgeTone}`}
                    >
                      {course.badge}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleLike(course.id)}
                      aria-label={`Sukai ${course.title}`}
                      className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full border border-[#EFE3D5] bg-white/95 text-[#1B2A4E] shadow-xs hover:scale-105 transition-transform"
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          isLiked ? "fill-[#FF6B4A] text-[#FF6B4A]" : "text-[#475569]"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="relative flex flex-1 flex-col justify-between p-3.5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${course.categoryTone}`}
                        >
                          {course.category}
                        </span>
                        <img
                          src={course.mentorAvatar}
                          alt={course.mentor}
                          className="-mt-8 h-9 w-9 rounded-full border-2 border-white object-cover object-top shadow-sm"
                        />
                      </div>

                      <h3 className="mt-1.5 text-[13.5px] font-extrabold leading-snug text-[#1B2A4E]">
                        {course.title}
                      </h3>
                      <p className="mt-0.5 text-[10.5px] font-medium text-[#64748B]">
                        {course.mentor} · {course.modules} · {course.duration}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-[#F4ECE3] pt-2.5">
                      <div className="flex items-center gap-1 text-[11px]">
                        <Star className="h-3.5 w-3.5 fill-[#FFC94D] text-[#FFC94D]" />
                        <span className="font-extrabold text-[#1B2A4E]">
                          {course.rating}
                        </span>
                        <span className="text-[#94A3B8]">({course.reviews})</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <div className="text-right leading-none">
                          <span className="text-[13px] font-extrabold text-[#FF6B4A]">
                            {course.price}
                          </span>
                          <span className="ml-1 text-[10px] font-semibold text-[#94A3B8] line-through">
                            {course.originalPrice}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => scrollToSection("kp-dashboard-mini")}
                          aria-label={`Buka detail ${course.title}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1B2A4E] text-white hover:bg-[#FF6B4A] transition-colors"
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. KEUNGGULAN BELAJAR */}
      <section
        id="kp-keunggulan"
        className={`border-y border-[#F2E4D4] bg-[#FFFBF5] ${
          isMobile ? "px-4 py-5" : "px-6 py-8"
        }`}
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFE6DF] px-2.5 py-0.5 text-[10px] font-extrabold text-[#D84527]">
              <Layers className="h-3 w-3" /> Metode KelasPintar
            </span>
            <h2
              className={`mt-1.5 font-extrabold tracking-tight text-[#1B2A4E] ${
                isMobile ? "text-[17px]" : "text-[20px]"
              }`}
            >
              Belajar Terarah Tanpa Bikin Bosan
            </h2>
          </div>
          <p className="text-[11px] font-medium text-[#64748B]">
            Materi singkat, gamifikasi sehat, dan sertifikat terstruktur
          </p>
        </div>

        <div className={`mt-4 grid gap-3 ${isMobile ? "grid-cols-1" : "grid-cols-3"}`}>
          {KEUNGGULAN_ITEMS.map((item) => {
            const IconComp = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#EFE2D2] bg-white p-4 shadow-xs"
              >
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${item.iconBox}`}
                >
                  <IconComp className="h-5 w-5" />
                </span>
                <h3 className="mt-2.5 text-[13.5px] font-extrabold text-[#1B2A4E]">
                  {item.title}
                </h3>
                <p className="mt-1 text-[11.5px] font-medium leading-relaxed text-[#64748B]">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. MENTOR PILIHAN CONTOH + TESTIMONI PEMBELAJAR CONTOH */}
      <section
        id="kp-mentor"
        className={`bg-[#FFF6EC] ${isMobile ? "px-4 py-5" : "px-6 py-8"}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h2
                className={`font-extrabold tracking-tight text-[#1B2A4E] ${
                  isMobile ? "text-[17px]" : "text-[20px]"
                }`}
              >
                Mentor Pilihan
              </h2>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#64748B] ring-1 ring-[#EFE2D2]">
                Contoh tampilan
              </span>
            </div>
            <p className="text-[11.5px] font-medium text-[#64748B]">
              Pengajar pilihan dengan penyampaian santai dan mudah dipraktikkan
            </p>
          </div>
        </div>

        <div className={`mt-4 grid gap-3 ${isMobile ? "grid-cols-1" : "grid-cols-3"}`}>
          {SAMPLE_MENTORS.map((mentor) => (
            <div
              key={mentor.name}
              className="flex items-center gap-3 rounded-2xl border border-[#EFE2D2] bg-white p-3.5 shadow-xs"
            >
              <img
                src={mentor.avatar}
                alt={mentor.name}
                className="h-12 w-12 shrink-0 rounded-full border-2 border-[#FFF6EC] object-cover object-top"
              />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-extrabold text-[#1B2A4E]">
                  {mentor.name}
                </p>
                <p className="truncate text-[10.5px] font-bold text-[#FF6B4A]">
                  {mentor.role}
                </p>
                <p className="mt-0.5 truncate text-[10px] font-medium text-[#64748B]">
                  {mentor.specialty}
                </p>
                <p className="mt-1 flex items-center gap-1 text-[10px] font-bold text-[#1B2A4E]">
                  <Star className="h-3 w-3 fill-[#FFC94D] text-[#FFC94D]" />
                  {mentor.rating} · {mentor.learners}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Testimoni */}
        <div className="mt-6">
          <div className="flex items-center gap-2">
            <h3 className="text-[15px] font-extrabold text-[#1B2A4E]">
              Cerita Pembelajar
            </h3>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#64748B] ring-1 ring-[#EFE2D2]">
              Contoh tampilan
            </span>
          </div>
          <div className={`mt-3 grid gap-3 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
            {SAMPLE_TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="rounded-2xl border border-[#EFE2D2] bg-white p-4 shadow-xs"
              >
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-3 w-3 fill-[#FFC94D] text-[#FFC94D]"
                    />
                  ))}
                </div>
                <p className="mt-2 text-[12px] font-medium leading-relaxed text-[#334155]">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-2.5 flex items-center justify-between border-t border-[#F6ECE1] pt-2">
                  <div>
                    <p className="text-[11.5px] font-extrabold text-[#1B2A4E]">{t.name}</p>
                    <p className="text-[10px] font-medium text-[#64748B]">{t.role}</p>
                  </div>
                  <span className="text-[9.5px] font-bold text-[#FF6B4A]">{t.tag}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. PAKET HARGA CONTOH + FAQ + CTA PENUTUP */}
      <section
        id="kp-harga"
        className={`bg-white ${isMobile ? "px-4 py-5" : "px-6 py-8"}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h2
                className={`font-extrabold tracking-tight text-[#1B2A4E] ${
                  isMobile ? "text-[17px]" : "text-[20px]"
                }`}
              >
                Pilih Paket Belajar
              </h2>
              <span className="rounded-full bg-[#FFF6EC] px-2.5 py-0.5 text-[10px] font-bold text-[#9A3412] ring-1 ring-[#F2DFCA]">
                Harga contoh tampilan
              </span>
            </div>
            <p className="text-[11.5px] font-medium text-[#64748B]">
              Fleksibel beli per kelas atau langganan akses seluruh katalog
            </p>
          </div>

          <div className="inline-flex rounded-full bg-[#FFF6EC] p-1 ring-1 ring-[#EFE2D2]">
            <button
              type="button"
              onClick={() => setBillingCycle("bulanan")}
              className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                billingCycle === "bulanan"
                  ? "bg-[#1B2A4E] text-white"
                  : "text-[#64748B]"
              }`}
            >
              Bulanan
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("tahunan")}
              className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                billingCycle === "tahunan"
                  ? "bg-[#1B2A4E] text-white"
                  : "text-[#64748B]"
              }`}
            >
              Tahunan
            </button>
          </div>
        </div>

        <div className={`mt-4 grid gap-4 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
          {/* Plan 1 */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#EFE2D2] bg-[#FFFBF5] p-4">
            <div>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold text-[#1B2A4E] ring-1 ring-[#EFE2D2]">
                Akses Satuan
              </span>
              <p className="mt-2.5 text-[22px] font-extrabold text-[#1B2A4E]">
                Rp79rb – Rp149rb{" "}
                <span className="text-[11px] font-semibold text-[#64748B]">/kelas contoh</span>
              </p>
              <ul className="mt-3 space-y-1.5 text-[11.5px] font-medium text-[#475569]">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#16A34A]" /> Akses materi selamanya
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#16A34A]" /> File latihan & kuis bab
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#16A34A]" /> Sertifikat penyelesaian digital
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => scrollToSection("kp-kursus")}
              className="mt-4 w-full rounded-full border border-[#1B2A4E] bg-white py-2 text-[12px] font-extrabold text-[#1B2A4E] hover:bg-[#1B2A4E] hover:text-white transition-colors"
            >
              Pilih Kelas Satuan
            </button>
          </div>

          {/* Plan 2 */}
          <div className="relative flex flex-col justify-between rounded-2xl border-2 border-[#FF6B4A] bg-white p-4 shadow-sm">
            <span className="absolute -top-2.5 right-4 rounded-full bg-[#FF6B4A] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
              Paling Hemat
            </span>
            <div>
              <span className="rounded-full bg-[#FFE6DF] px-2.5 py-0.5 text-[10px] font-extrabold text-[#D84527]">
                KelasPintar Plus
              </span>
              <p className="mt-2.5 text-[22px] font-extrabold text-[#1B2A4E]">
                {billingCycle === "bulanan" ? "Rp129rb" : "Rp99rb"}{" "}
                <span className="text-[11px] font-semibold text-[#64748B]">
                  /bulan (Contoh)
                </span>
              </p>
              <ul className="mt-3 space-y-1.5 text-[11.5px] font-medium text-[#475569]">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#FF6B4A]" /> Akses semua katalog kursus
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#FF6B4A]" /> Tracker XP, streak & badge gamifikasi
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#FF6B4A]" /> Sesi tanya jawab mentor mingguan
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => scrollToSection("kp-dashboard-mini", "belajar")}
              className="mt-4 w-full rounded-full bg-[#FF6B4A] py-2 text-[12px] font-extrabold text-white shadow-sm hover:bg-[#F25A38] transition-colors"
            >
              Mulai Gratis 7 Hari
            </button>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-7">
          <h3 className="text-[15px] font-extrabold text-[#1B2A4E]">
            Pertanyaan Umum
          </h3>
          <div className="mt-3 space-y-2">
            {SAMPLE_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl border border-[#EFE2D2] bg-[#FFFBF5]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left"
                  >
                    <span className="text-[12px] font-extrabold text-[#1B2A4E]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#FF6B4A] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="border-t border-[#F3E7D8] px-3.5 py-2.5 text-[11.5px] font-medium leading-relaxed text-[#475569]">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Closing Banner */}
        <div className="mt-7 rounded-2xl bg-[#1B2A4E] p-5 text-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-md">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-[#FFC94D]">
                <Sparkles className="h-3 w-3" /> Belajar Jadi Lebih Seru
              </span>
              <h3 className="mt-2 text-[17px] font-extrabold leading-snug">
                Siap Bangun Platform LMS Ramah Pemula Seperti KelasPintar?
              </h3>
              <p className="mt-1 text-[11.5px] text-slate-300">
                Desain ini siap dikustomisasi dengan katalog kursus, sertifikat, dan domain lembaga Anda.
              </p>
            </div>
            <button
              type="button"
              onClick={() => scrollToSection("kp-hero")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FF6B4A] px-5 py-2.5 text-[12.5px] font-extrabold text-white shadow-sm hover:bg-[#F25A38] transition-colors"
            >
              Mulai Gratis <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        className={`border-t border-[#F2E4D4] bg-[#FFF6EC] text-[#475569] ${
          isMobile ? "px-4 py-4 pb-24" : "px-6 py-5"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <KelasPintarLogo compact />
          <p className="text-[11px] font-semibold">
            Contoh tata letak LMS / E-Learning — KelasPintar (Simulasi DigiLearn Web Studio)
          </p>
        </div>
      </footer>

      {/* STICKY MOBILE CTA + 4-TAB BOTTOM NAVIGATION */}
      {isMobile && (
        <div className="sticky bottom-0 z-30 border-t border-[#EFE2D2] bg-white/95 px-3 pt-2 pb-2 backdrop-blur-md">
          <button
            type="button"
            onClick={() => scrollToSection("kp-harga")}
            className="mb-2 flex w-full items-center justify-center gap-1.5 rounded-full bg-[#FF6B4A] py-2 text-[12.5px] font-extrabold text-white shadow-[0_6px_16px_rgba(255,107,74,0.28)]"
          >
            Mulai Gratis <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <div className="grid grid-cols-4 gap-1 text-center">
            {[
              { id: "beranda" as const, label: "Beranda", icon: Home, target: "kp-hero" },
              { id: "kursus" as const, label: "Kursus", icon: BookOpen, target: "kp-kursus" },
              {
                id: "belajar" as const,
                label: "Belajar Saya",
                icon: PlayCircle,
                target: "kp-dashboard-mini",
              },
              { id: "profil" as const, label: "Profil", icon: User, target: "kp-mentor" },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeMobileTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => scrollToSection(tab.target, tab.id)}
                  className={`flex flex-col items-center gap-0.5 rounded-lg py-1 text-[10px] font-bold transition-colors ${
                    active ? "text-[#FF6B4A]" : "text-[#64748B]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
