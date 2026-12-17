<?php
define('CLI_SCRIPT', true);

require('/var/www/html/config.php');
require_once($CFG->libdir . '/clilib.php');
require_once($CFG->libdir . '/adminlib.php');
require_once($CFG->dirroot . '/course/lib.php');
require_once($CFG->dirroot . '/course/modlib.php');
require_once($CFG->libdir . '/enrollib.php');

echo "=== [1/5] Menerapkan Konfigurasi Tampilan & Brand EduCore ===\n";

$portalUrl = rtrim((string)(getenv('PORTAL_URL') ?: ''), '/');
if ($portalUrl === '' || !filter_var($portalUrl, FILTER_VALIDATE_URL)) {
    fwrite(STDERR, "[ERROR] Environment variable PORTAL_URL wajib diisi URL valid (misal: https://portal.example.com atau http://localhost:3000 untuk dev).\n");
    exit(1);
}

$safePortalUrl = htmlspecialchars($portalUrl, ENT_QUOTES, 'UTF-8');

set_config('brandcolor', '#1d4ed8', 'theme_boost');
set_config('enablecolourmodes', 1, 'theme_boost');
set_config('defaultcolourmode', 'light', 'theme_boost');
set_config('enablemyhome', 1);
set_config('forcelogin', 0);
set_config('defaulthomepage', HOMEPAGE_SITE);
set_config(
    'custommenuitems',
    "Portal EduCore|{$portalUrl}\nKelas Online|{$portalUrl}/kelas\nTOEFL Prediction|{$portalUrl}/toefl\nLayanan LMS|{$portalUrl}/lms"
);

// Raw initial SCSS (variabel Bootstrap sebelum compile)
$scsspre = <<<'SCSS'
$primary: #1d4ed8;
$secondary: #475569;
$success: #059669;
$info: #0284c7;
$warning: #d97706;
$danger: #dc2626;
$border-radius: 0.75rem;
$border-radius-lg: 1rem;
$border-radius-sm: 0.5rem;
$navbar-height: 64px;
SCSS;

// Raw SCSS (styling lengkap dalaman Moodle agar modern & tidak polos putih)
$scss = <<<'SCSS'
// 1. Kanvas latar belakang utama (soft slate-indigo agar kartu menonjol)
body {
    background-color: #eef2f8;
}

#page.drawers {
    background: radial-gradient(circle at 12% 0%, #dbeafe 0%, #eef2f8 42%, #f1f5f9 100%);
    min-height: calc(100vh - 64px);

    .main-inner {
        background-color: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 1.25rem;
        box-shadow: 0 12px 32px rgba(15, 23, 42, 0.06);
        padding: 1.75rem 1.5rem;
        margin-top: 1rem;
        margin-bottom: 2.5rem;
    }
}

// 2. Top Navbar bergaya modern gradient biru-navy (kompatibel Moodle 5.3 Design System & Boost)
.navbar.fixed-top {
    background: linear-gradient(95deg, #0f172a 0%, #1e3a8a 55%, #1d4ed8 100%) !important;
    border-bottom: 1px solid rgba(255, 255, 255, 0.14) !important;
    box-shadow: 0 4px 20px rgba(15, 23, 42, 0.18);

    // Override token @moodlehq/design-system (MDS) khusus di area navbar gelap
    --mds-text-default: #ffffff;
    --mds-text-subtle: rgba(248, 250, 252, 0.9);
    --mds-text-muted: rgba(226, 232, 240, 0.72);
    --mds-bg-nav-pill-hover: rgba(255, 255, 255, 0.14);
    --mds-bg-nav-pill-pressed: rgba(255, 255, 255, 0.22);
    --mds-bg-nav-pill-selected: rgba(255, 255, 255, 0.22);
    --mds-bg-interactive-primary-default: #38bdf8;
    --mds-bg-switch-track-default: rgba(255, 255, 255, 0.28);
    --mds-bg-switch-track-hover: rgba(255, 255, 255, 0.42);
    --bs-navbar-color: rgba(255, 255, 255, 0.92);
    --bs-navbar-hover-color: #ffffff;
    --bs-navbar-active-color: #ffffff;

    .navbar-brand {
        color: #ffffff !important;
        font-weight: 800;
        letter-spacing: -0.02em;
        .logo {
            max-height: 40px;
            width: auto;
            background-color: #ffffff;
            padding: 3px 10px;
            border-radius: 0.55rem;
            box-shadow: 0 2px 10px rgba(15, 23, 42, 0.22);
            object-fit: contain;
        }
    }

    .primary-navigation .nav-link,
    .primary-navigation .more-nav > .nav-item > .nav-link,
    .primary-navigation .mds-nav-pill,
    .primary-navigation .mds-nav-pill:visited,
    .primary-navigation .mds-nav-pill__label,
    #usernavigation .nav-link,
    #usernavigation .btn,
    .usermenu .dropdown-toggle,
    .usermenu .usertext,
    .login a {
        color: rgba(255, 255, 255, 0.93) !important;
    }

    .primary-navigation .more-nav {
        align-items: center;
        gap: 0.3rem;
    }

    .primary-navigation .nav-item {
        display: flex;
        align-items: center;
    }

    .primary-navigation .nav-link,
    .primary-navigation .mds-nav-pill {
        border-radius: 0.6rem !important;
        margin: 0 0.05rem;
        padding: 0.48rem 0.85rem !important;
        height: auto !important;
        min-height: 36px;
        font-weight: 600;
        font-size: 0.88rem;
        border-top: 0 !important;
        border-bottom: 0 !important;
        transition: background-color 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;

        &:hover,
        &:focus {
            background-color: rgba(255, 255, 255, 0.15) !important;
            color: #ffffff !important;
        }

        &.active,
        &.mds-nav-pill--selected,
        &.mds-nav-pill--selected:visited {
            background-color: rgba(255, 255, 255, 0.22) !important;
            color: #ffffff !important;
            border-bottom: 0 !important;
            box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.34);
        }

        &.active::before,
        .mds-nav-pill__indicator {
            background-color: #38bdf8 !important;
            width: 6px;
            height: 6px;
        }
    }

    .icon,
    .fa {
        color: rgba(255, 255, 255, 0.92) !important;
    }

    .divider {
        background-color: rgba(255, 255, 255, 0.22) !important;
        border-color: rgba(255, 255, 255, 0.22) !important;
    }

    .navbar-toggler-icon {
        filter: invert(1);
    }

    .usermenu .userinitials {
        background-color: #ffffff !important;
        color: #1e3a8a !important;
        font-weight: 700;
    }

    .dropdown-menu {
        --mds-text-default: #1e293b;
        --mds-text-subtle: #475569;
        --mds-text-muted: #64748b;
        --mds-bg-nav-pill-hover: #f1f5f9;
        --mds-bg-nav-pill-selected: #eff6ff;
        border-radius: 0.85rem;
        border: 1px solid #e2e8f0;
        box-shadow: 0 12px 28px rgba(15, 23, 42, 0.14);
        .dropdown-item, .icon, .fa {
            color: #1e293b !important;
        }
        .dropdown-item:hover,
        .dropdown-item:focus {
            background-color: #eff6ff !important;
            color: #1d4ed8 !important;
        }
    }

    .editmode-switch-form label,
    .editmode-switch-form .mds-switch-label {
        color: rgba(255, 255, 255, 0.95) !important;
        font-weight: 500;
    }
}

// 3. Header halaman & navigasi sekunder
#page-header {
    .page-header-headings h1,
    .h2 {
        font-weight: 800;
        color: #0f172a;
        letter-spacing: -0.02em;
    }
}

.secondary-navigation {
    background-color: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 0.9rem;
    padding: 0.35rem 0.65rem;
    margin-bottom: 1.25rem;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);

    .navigation .nav-tabs {
        border-bottom: 0;
        gap: 0.25rem;

        .nav-link {
            border: 0;
            border-radius: 0.6rem;
            padding: 0.55rem 0.95rem;
            font-weight: 600;
            color: #475569;

            &:hover {
                background-color: #f1f5f9;
                color: #0f172a;
            }

            &.active {
                background-color: #eff6ff;
                color: #1d4ed8;
            }
        }
    }
}

// 4. Kartu Dashboard, Blok & Daftar Kursus
.card,
.block {
    background-color: #ffffff;
    border: 1px solid #e2e8f0 !important;
    border-radius: 1rem !important;
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
}

.block .card-title {
    font-weight: 700;
    color: #0f172a;
    font-size: 1rem;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid #f1f5f9;
}

.dashboard-card {
    overflow: hidden;
    transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;

    &:hover {
        transform: translateY(-3px);
        box-shadow: 0 12px 26px rgba(29, 78, 216, 0.12);
        border-color: #93c5fd !important;
    }

    .card-img-top,
    .dashboard-card-img {
        border-bottom: 3px solid #2563eb;
        position: relative;
    }

    .coursename {
        font-weight: 700;
        color: #0f172a;
    }
}

.progress {
    height: 0.55rem;
    border-radius: 999px;
    background-color: #e2e8f0;
    .progress-bar {
        background: linear-gradient(90deg, #2563eb 0%, #10b981 100%);
        border-radius: 999px;
    }
}

// 5. Tampilan Dalam Kelas (Course Sections & Activities)
.course-content {
    .section.main {
        background-color: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 1.1rem;
        padding: 1.25rem 1.4rem;
        margin-bottom: 1.25rem;
        box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);

        .sectionname {
            font-weight: 800;
            color: #0f172a;
            border-left: 4px solid #2563eb;
            padding-left: 0.75rem;
        }
    }

    .activity-item {
        background-color: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 0.85rem;
        padding: 0.9rem 1rem;
        margin-bottom: 0.65rem;
        transition: background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;

        &:hover {
            background-color: #ffffff;
            border-color: #93c5fd;
            box-shadow: 0 4px 12px rgba(37, 99, 235, 0.08);
        }

        .activityname a {
            font-weight: 600;
            color: #1e293b;
        }
    }
}

// 6. Side Drawers (Course Index & Block Drawer)
.drawer {
    background-color: #f8fafc !important;
    border-color: #e2e8f0 !important;

    .drawerheader {
        background-color: #ffffff;
        border-bottom: 1px solid #e2e8f0;
    }

    .courseindex .courseindex-item {
        border-radius: 0.55rem;
        margin-bottom: 0.15rem;
        transition: background-color 0.15s ease;

        &:hover {
            background-color: #e2e8f0;
        }

        &.pageitem {
            background-color: #eff6ff !important;
            color: #1d4ed8 !important;
            font-weight: 700;
            box-shadow: inset 3px 0 0 #2563eb;

            a {
                color: #1d4ed8 !important;
            }
        }
    }
}

// 7. Tombol & Form
.btn-primary {
    background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
    border: 0;
    font-weight: 600;
    box-shadow: 0 4px 12px rgba(29, 78, 216, 0.25);

    &:hover, &:focus {
        background: linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%);
        box-shadow: 0 6px 16px rgba(29, 78, 216, 0.35);
    }
}

.form-control,
.custom-select,
.form-select {
    border-radius: 0.65rem;
    border-color: #cbd5e1;
    &:focus {
        border-color: #2563eb;
        box-shadow: 0 0 0 0.2rem rgba(37, 99, 235, 0.18);
    }
}

// 8. Halaman Login Modern Split-Screen
body.pagelayout-login {
    #page {
        background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #1d4ed8 100%) !important;
    }

    #page .login-layout-left {
        background-color: #0f172a !important;
        position: relative;

        &::after {
            content: none !important;
        }
    }

    .login-layout-left-content {
        background: rgba(15, 23, 42, 0.72) !important;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-radius: 1.25rem !important;
        padding: 2rem !important;
        color: #ffffff !important;
        box-shadow: 0 20px 45px rgba(0, 0, 0, 0.35);
    }

    .login-layout-right {
        background: linear-gradient(180deg, #f8fafc 0%, #eef2f8 100%);
    }

    .login-container {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 1.25rem;
        padding: 2.25rem;
        box-shadow: 0 18px 40px rgba(15, 23, 42, 0.08);
    }
}

// 9. Footer & Banner EduCore Site Home
#page-footer {
    background-color: #0f172a !important;
    color: #cbd5e1 !important;
    a {
        color: #93c5fd !important;
    }
}

.educore-hero {
    background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 58%, #2563eb 100%);
    color: #ffffff;
    border-radius: 1.25rem;
    padding: 2rem 2.25rem;
    margin-bottom: 1.5rem;
    box-shadow: 0 14px 32px rgba(30, 58, 138, 0.22);

    .educore-pill {
        display: inline-block;
        background: rgba(255, 255, 255, 0.16);
        border: 1px solid rgba(255, 255, 255, 0.25);
        color: #dbeafe;
        font-size: 0.75rem;
        font-weight: 700;
        padding: 0.3rem 0.85rem;
        border-radius: 999px;
        margin-bottom: 0.85rem;
    }

    h2 {
        color: #ffffff;
        font-weight: 800;
        margin-bottom: 0.65rem;
    }

    p {
        color: #e2e8f0;
        max-width: 720px;
        margin-bottom: 1.25rem;
    }

    .educore-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
    }

    .educore-btn-light {
        background: #ffffff;
        color: #1e3a8a !important;
        font-weight: 700;
        padding: 0.6rem 1.15rem;
        border-radius: 0.7rem;
        text-decoration: none;
        display: inline-block;
    }

    .educore-btn-outline {
        background: rgba(255, 255, 255, 0.12);
        border: 1px solid rgba(255, 255, 255, 0.35);
        color: #ffffff !important;
        font-weight: 600;
        padding: 0.6rem 1.15rem;
        border-radius: 0.7rem;
        text-decoration: none;
        display: inline-block;
    }
}

.educore-modes-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 1rem;
    margin-bottom: 1.25rem;

    .educore-mode-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-top: 4px solid #2563eb;
        border-radius: 1rem;
        padding: 1.15rem 1.25rem;
        box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);

        &.mode-green { border-top-color: #059669; }
        &.mode-purple { border-top-color: #7c3aed; }

        h4 {
            font-weight: 700;
            font-size: 1rem;
            color: #0f172a;
            margin-bottom: 0.35rem;
        }

        p {
            font-size: 0.85rem;
            color: #475569;
            margin: 0;
        }
    }
}

// 10. Dukungan Dark Mode Boost 5.3
[data-bs-theme="dark"] {
    body,
    #page.drawers {
        background: #0b1120 !important;
        .main-inner {
            background-color: #0f172a !important;
            border-color: #1e293b !important;
        }
    }
    #page-header .page-header-headings h1,
    #page-header .h2,
    .course-content .section.main .sectionname,
    .educore-mode-card h4 {
        color: #f8fafc !important;
    }
    .card,
    .block,
    .secondary-navigation,
    .course-content .section.main,
    .educore-mode-card {
        background-color: #1e293b !important;
        border-color: #334155 !important;
        color: #e2e8f0 !important;
    }
    .course-content .activity-item {
        background-color: #0f172a !important;
        border-color: #334155 !important;
        .activityname a {
            color: #f1f5f9 !important;
        }
    }
    .drawer {
        background-color: #0f172a !important;
        border-color: #1e293b !important;
        .drawerheader {
            background-color: #1e293b !important;
            border-color: #334155 !important;
        }
    }
}
SCSS;

set_config('scsspre', $scsspre, 'theme_boost');
set_config('scss', $scss, 'theme_boost');

echo "=== [2/5] Memasang Logo PT. Digilearn Technology & Background Login EduCore ===\n";

$syscontext = context_system::instance();
$fs = get_file_storage();

// Cari file logo PT resmi (JPEG/PNG) dari asset container atau path override
$logoCandidates = array_filter([
    getenv('EDUCORE_LOGO_PATH') ?: null,
    '/opt/educore-assets/digilearn-logo.jpg',
    '/tmp/digilearn-logo.jpg',
]);

$customLogoPath = null;
foreach ($logoCandidates as $candidate) {
    if (is_string($candidate) && $candidate !== '' && is_file($candidate) && is_readable($candidate)) {
        $customLogoPath = $candidate;
        break;
    }
}

// Fallback SVG bila file logo raster tidak tersedia
$logoSvg = <<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" width="220" height="52" viewBox="0 0 220 52" fill="none">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#3b82f6"/>
      <stop offset="100%" stop-color="#1d4ed8"/>
    </linearGradient>
  </defs>
  <rect x="2" y="4" width="44" height="44" rx="12" fill="url(#g)"/>
  <path d="M24 14L10 21L24 28L38 21L24 14Z" fill="#ffffff"/>
  <path d="M15 24.5V32.5C15 35 19 37.5 24 37.5C29 37.5 33 35 33 32.5V24.5L24 29L15 24.5Z" fill="#dbeafe"/>
  <text x="58" y="31" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="22" font-weight="800" fill="#1e3a8a">Digilearn</text>
  <text x="59" y="43" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="9.5" font-weight="600" fill="#64748b">PT. DIGILEARN TECHNOLOGY INDONESIA</text>
</svg>
SVG;

$compactSvg = <<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" width="180" height="40" viewBox="0 0 180 40" fill="none">
  <rect x="2" y="4" width="32" height="32" rx="9" fill="#2563eb"/>
  <path d="M18 11L8 16L18 21L28 16L18 11Z" fill="#ffffff"/>
  <path d="M11.5 18.5V24.5C11.5 26.5 14.5 28.5 18 28.5C21.5 28.5 24.5 26.5 24.5 24.5V18.5L18 22L11.5 18.5Z" fill="#bfdbfe"/>
  <text x="42" y="26" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="17" font-weight="800" fill="#1e3a8a">Digilearn</text>
</svg>
SVG;

$loginBgSvg = <<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200" fill="none">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1200" y2="1200" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="55%" stop-color="#1e3a8a"/>
      <stop offset="100%" stop-color="#2563eb"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="1200" fill="url(#bg)"/>
  <circle cx="220" cy="240" r="280" fill="#3b82f6" fill-opacity="0.18"/>
  <circle cx="980" cy="940" r="340" fill="#10b981" fill-opacity="0.14"/>
  <circle cx="880" cy="260" r="160" fill="#60a5fa" fill-opacity="0.12"/>
  <path d="M0 900 Q 350 760 720 880 T 1200 800 L 1200 1200 L 0 1200 Z" fill="#0f172a" fill-opacity="0.35"/>
</svg>
SVG;

$storeLogo = function(string $component, string $filearea, string $filename, string $content) use ($fs, $syscontext) {
    $fs->delete_area_files($syscontext->id, $component, $filearea, 0);
    $record = [
        'contextid' => $syscontext->id,
        'component' => $component,
        'filearea'  => $filearea,
        'itemid'    => 0,
        'filepath'  => '/',
        'filename'  => $filename,
    ];
    $fs->create_file_from_string($record, $content);
    set_config($filearea, '/' . $filename, $component);
};

if ($customLogoPath !== null) {
    $logoBytes = file_get_contents($customLogoPath);
    if ($logoBytes === false) {
        fwrite(STDERR, "[ERROR] Gagal membaca file logo: {$customLogoPath}\n");
        exit(1);
    }
    $ext = strtolower(pathinfo($customLogoPath, PATHINFO_EXTENSION) ?: 'jpg');
    $logoFilename = 'digilearn-logo.' . $ext;
    $compactFilename = 'digilearn-compact.' . $ext;
    $storeLogo('core_admin', 'logo', $logoFilename, $logoBytes);
    $storeLogo('core_admin', 'logocompact', $compactFilename, $logoBytes);
    echo "  + Logo PT. Digilearn Technology terpasang dari {$customLogoPath}\n";
} else {
    $storeLogo('core_admin', 'logo', 'educore-logo.svg', $logoSvg);
    $storeLogo('core_admin', 'logocompact', 'educore-compact.svg', $compactSvg);
    echo "  ! Asset digilearn-logo.jpg tidak ditemukan; memakai fallback SVG.\n";
}
$storeLogo('theme_boost', 'loginbackgroundimage', 'educore-login-bg.svg', $loginBgSvg);

echo "=== [3/5] Mengisi Beranda LMS (Site Home) & Pengaturan Navigasi ===\n";

$heroHtml = <<<HTML
<div class="educore-hero">
  <span class="educore-pill">PT. Digilearn Technology Indonesia · Moodle 5.3 LTS LMS</span>
  <h2>Selamat Datang di Ruang Belajar EduCore LMS</h2>
  <p>Akses video materi, modul terstruktur, kuis latihan, forum tanya jawab, dan jadwal sesi tatap maya dalam satu tempat yang rapi.</p>
  <div class="educore-actions">
    <a class="educore-btn-light" href="/my/">Buka Dashboard Belajar</a>
    <a class="educore-btn-outline" href="/my/courses.php">Lihat Kelas Saya</a>
    <a class="educore-btn-outline" href="{$safePortalUrl}/kelas">Kembali ke Portal EduCore</a>
  </div>
</div>

<div class="educore-modes-grid">
  <div class="educore-mode-card mode-green">
    <h4>1. Full Self Study</h4>
    <p>Belajar mandiri 24/7 lewat video, modul PDF, kuis otomatis, serta forum tanya jawab pengajar.</p>
  </div>
  <div class="educore-mode-card">
    <h4>2. Mix Tatap Maya &amp; Self Study</h4>
    <p>Kombinasi materi LMS fleksibel ditambah sesi diskusi &amp; pembahasan live via Google Meet / Zoom.</p>
  </div>
  <div class="educore-mode-card mode-purple">
    <h4>3. Full Tatap Maya</h4>
    <p>Pendampingan intensif seluruh pertemuan secara live disertai modul latihan dan evaluasi berkala.</p>
  </div>
</div>
HTML;

$siteCourse = $DB->get_record('course', ['id' => SITEID], '*', MUST_EXIST);
$siteCourse->fullname = 'EduCore Digital Learning & LMS';
$siteCourse->shortname = 'EduCore LMS';
$siteCourse->summaryformat = FORMAT_HTML;
$siteCourse->summary = $heroHtml;
$DB->update_record('course', $siteCourse);

// Aktifkan Include a topic section (section 1 pada SITEID) agar Hero tampil di Beranda
course_get_format($siteCourse)->update_course_format_options(['numsections' => 1]);
course_create_sections_if_missing($siteCourse, [1]);
$siteSec1 = $DB->get_record('course_sections', ['course' => SITEID, 'section' => 1], '*', MUST_EXIST);
$siteSec1->name = '';
$siteSec1->summary = $heroHtml;
$siteSec1->summaryformat = FORMAT_HTML;
$siteSec1->visible = 1;
$DB->update_record('course_sections', $siteSec1);
rebuild_course_cache(SITEID, true);

// Pastikan Frontpage menampilkan ringkasan site & daftar kursus
set_config('frontpage', '6,0'); // 6=courses, 0=none; atau '1,6'
set_config('frontpageloggedin', '6');
set_config('includeuserpicture', 1);

echo "=== [4/5] Membuat Kelas Contoh Sesuai Katalog Portal EduCore ===\n";

$adminUser = $DB->get_record('user', ['username' => 'admin'], '*', MUST_EXIST);
$teacherRole = $DB->get_record('role', ['shortname' => 'editingteacher'], '*', MUST_EXIST);
$manualEnrolPlugin = enrol_get_plugin('manual');

$sampleCourses = [
    [
        'shortname' => 'AKN-101',
        'fullname' => 'Pendampingan Akuntansi Dasar & Laporan Keuangan',
        'summary' => '<p><strong>Konsep:</strong> Mix Tatap Maya &amp; Self Study · <strong>Jadwal:</strong> Sabtu 10.00 WIB</p><p>Memahami persamaan dasar akuntansi, jurnal umum, buku besar, penyesuaian, hingga penyusunan laporan laba rugi dan neraca.</p>',
        'sections' => [
            'Pertemuan 1: Persamaan Dasar Akuntansi & Siklus Transaksi',
            'Pertemuan 2: Jurnal Umum, Buku Besar & Neraca Saldo',
            'Pertemuan 3: Jurnal Penyesuaian & Laporan Keuangan',
        ],
    ],
    [
        'shortname' => 'MNJ-101',
        'fullname' => 'Manajemen Bisnis, Operasional & Pengantar Keuangan',
        'summary' => '<p><strong>Konsep:</strong> Full Self Study · <strong>Akses:</strong> Mandiri 24/7 + Forum Tanya Jawab</p><p>Studi kasus manajemen strategi, analisis BEP, perencanaan operasional, dan pengantar manajemen keuangan.</p>',
        'sections' => [
            'Modul 1: Fungsi Manajemen & Analisis Lingkungan Bisnis',
            'Modul 2: Perencanaan Kapasitas & Break-Even Point',
        ],
    ],
    [
        'shortname' => 'SI-101',
        'fullname' => 'Sistem Informasi: ERD, UML & Analisis Proses Bisnis',
        'summary' => '<p><strong>Konsep:</strong> Mix Tatap Maya &amp; Self Study · <strong>Platform:</strong> Zoom (Kamis 19.30 WIB)</p><p>Pemodelan proses bisnis BPMN, DFD, Use Case, Activity Diagram, dan perancangan ERD.</p>',
        'sections' => [
            'Pertemuan 1: Pemodelan BPMN & DFD',
            'Pertemuan 2: Diagram UML & Perancangan ERD',
        ],
    ],
    [
        'shortname' => 'TI-101',
        'fullname' => 'Teknik Informatika: Algoritma, Pemrograman & Struktur Data',
        'summary' => '<p><strong>Konsep:</strong> Full Tatap Maya · <strong>Platform:</strong> Google Meet (Selasa &amp; Jumat 19.30 WIB)</p><p>Logika pemrograman, rekursi, array, stack, queue, linked list, sorting, dan tree dasar.</p>',
        'sections' => [
            'Sesi 1: Logika Dasar, Percabangan & Perulangan',
            'Sesi 2: Struktur Data Linear (Array, Stack, Queue, Linked List)',
            'Sesi 3: Pencarian, Pengurutan & Latihan Kasus',
        ],
    ],
    [
        'shortname' => 'MTK-101',
        'fullname' => 'Matematika Terstruktur (SMP/SMA & Kalkulus Dasar)',
        'summary' => '<p><strong>Konsep:</strong> Mix Tatap Maya &amp; Self Study · <strong>Jadwal:</strong> Rabu 16.00 WIB</p><p>Aljabar, trigonometri, limit, turunan, dan integral dengan pembahasan bertahap.</p>',
        'sections' => [
            'Topik 1: Aljabar, Fungsi & Trigonometri',
            'Topik 2: Limit, Turunan & Integral Dasar',
        ],
    ],
    [
        'shortname' => 'ENG-101',
        'fullname' => 'Bahasa Inggris Akademik & Persiapan TOEFL ITP',
        'summary' => '<p><strong>Konsep:</strong> Mix Tatap Maya &amp; Self Study · <strong>Platform:</strong> Zoom (Minggu 10.00 WIB)</p><p>Strategi Listening, Structure &amp; Written Expression, dan Reading Comprehension.</p>',
        'sections' => [
            'Section 1: Listening & Structure Mastery',
            'Section 2: Reading Comprehension & Simulasi',
        ],
    ],
    [
        'shortname' => 'IPA-101',
        'fullname' => 'IPA Terpadu: Konsep Fisika & Kimia Dasar',
        'summary' => '<p><strong>Konsep:</strong> Full Tatap Maya · <strong>Platform:</strong> Google Meet (Senin &amp; Kamis 16.30 WIB)</p><p>Kinematika, hukum Newton, stoikiometri, dan larutan secara konseptual.</p>',
        'sections' => [
            'Bab 1: Kinematika & Hukum Newton',
            'Bab 2: Struktur Atom & Stoikiometri',
        ],
    ],
];

foreach ($sampleCourses as $idx => $spec) {
    $course = $DB->get_record('course', ['shortname' => $spec['shortname']]);
    if (!$course) {
        $data = (object)[
            'category' => 1,
            'fullname' => $spec['fullname'],
            'shortname' => $spec['shortname'],
            'summary' => $spec['summary'],
            'summaryformat' => FORMAT_HTML,
            'format' => 'topics',
            'numsections' => count($spec['sections']),
            'startdate' => time(),
            'visible' => 1,
            'enablecompletion' => 1,
        ];
        $course = create_course($data);
        echo "  + Membuat kelas: {$course->fullname} (ID={$course->id})\n";

        // Beri nama section sesuai silabus
        foreach ($spec['sections'] as $secIdx => $secTitle) {
            $sectionNum = $secIdx + 1;
            $sec = $DB->get_record('course_sections', ['course' => $course->id, 'section' => $sectionNum]);
            if ($sec) {
                $sec->name = $secTitle;
                $sec->summary = '<p>Materi modul, catatan pembahasan, dan latihan terstruktur untuk sesi ini. <em>(Pendampingan belajar, bukan joki tugas/ujian)</em>.</p>';
                $sec->summaryformat = FORMAT_HTML;
                $DB->update_record('course_sections', $sec);
            }
        }

        // Tambahkan aktivitas contoh di section 0 & 1 untuk 2 kelas utama
        if ($idx < 2) {
            $urlModule = $DB->get_record('modules', ['name' => 'url']);
            if ($urlModule) {
                $modinfo = new stdClass();
                $modinfo->modulename = 'url';
                $modinfo->module = $urlModule->id;
                $modinfo->course = $course->id;
                $modinfo->section = 0;
                $modinfo->visible = 1;
                $modinfo->visibleoncoursepage = 1;
                $modinfo->name = 'Portal EduCore & Jadwal Sesi Live';
                $modinfo->intro = '<p>Akses portal pendaftaran, konfirmasi kelas, atau tautan sesi tatap maya.</p>';
                $modinfo->introformat = FORMAT_HTML;
                $modinfo->externalurl = $portalUrl . '/kelas';
                $modinfo->display = 0;
                $modinfo->cmidnumber = '';
                $modinfo->groupmode = 0;
                $modinfo->groupingid = 0;
                add_moduleinfo($modinfo, $course);
            }
        }
    } else {
        echo "  = Kelas sudah ada: {$course->fullname} (ID={$course->id})\n";
    }

    // Pastikan admin terdaftar agar muncul di Dashboard & My Courses
    $enrolInstances = enrol_get_instances($course->id, true);
    $manualInstance = null;
    foreach ($enrolInstances as $inst) {
        if ($inst->enrol === 'manual') {
            $manualInstance = $inst;
            break;
        }
    }
    if ($manualInstance && $manualEnrolPlugin) {
        $context = context_course::instance($course->id);
        if (!is_enrolled($context, $adminUser->id)) {
            $manualEnrolPlugin->enrol_user($manualInstance, $adminUser->id, $teacherRole->id);
        }
    }
}

echo "=== [5/5] Membersihkan Cache Tema & Kompilasi SCSS ===\n";
theme_reset_all_caches();
purge_all_caches();
$targetWwwRoot = $CFG->wwwroot ?? getenv('MOODLE_WWWROOT') ?: '';
echo "=== Selesai! UI/UX Moodle EduCore aktif di {$targetWwwRoot} ===\n";
