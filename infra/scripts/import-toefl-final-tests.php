<?php
define('CLI_SCRIPT', true);

require('/var/www/html/config.php');
require_once($CFG->libdir . '/clilib.php');
require_once($CFG->libdir . '/adminlib.php');
require_once($CFG->dirroot . '/course/lib.php');
require_once($CFG->dirroot . '/course/modlib.php');
require_once($CFG->dirroot . '/mod/scorm/lib.php');
require_once($CFG->dirroot . '/mod/scorm/locallib.php');

$zipDir = rtrim((string)(getenv('FINAL_TEST_ZIP_DIR') ?: '/tmp/final-test-zips'), '/');
$courseShortname = (string)(getenv('TOEFL_COURSE_SHORTNAME') ?: 'ENG-101');

echo "=== [1/4] Memeriksa Kelas TOEFL ({$courseShortname}) & File SCORM ===\n";

$course = $DB->get_record('course', ['shortname' => $courseShortname], '*', MUST_EXIST);
$scormModule = $DB->get_record('modules', ['name' => 'scorm'], '*', MUST_EXIST);
$adminUser = get_admin();
if (!$adminUser) {
    fwrite(STDERR, "[ERROR] Akun admin Moodle tidak ditemukan.\n");
    exit(1);
}
\core\cron::setup_user($adminUser);
$userContext = context_user::instance($adminUser->id);
$fs = get_file_storage();

$tests = [
    [
        'cmidnumber' => 'toefl_final_test_1',
        'file' => 'toefl-itp-practice-test-level-1-test-1.zip',
        'name' => 'Final Test 1 — TOEFL ITP Prediction Test (Level 1)',
        'intro' => '<p><strong>Final Test Paket 1</strong> mencakup <em>Listening Comprehension</em> (dengan audio asli), <em>Structure &amp; Written Expression</em>, dan <em>Reading Comprehension</em>. Nilai target kelulusan (mastery score): <strong>80%</strong>.</p><p><em>Catatan: Ini adalah tes prediksi/simulasi internal EduCore untuk evaluasi belajar, bukan tes atau sertifikasi resmi ETS.</em></p>',
    ],
    [
        'cmidnumber' => 'toefl_final_test_2',
        'file' => 'toefl-itp-practice-test-level-1-test-2.zip',
        'name' => 'Final Test 2 — TOEFL ITP Prediction Test (Level 1)',
        'intro' => '<p><strong>Final Test Paket 2</strong> dengan set soal paralel berbeda untuk pengukuran ulang kemampuan <em>Listening</em>, <em>Structure</em>, dan <em>Reading</em>. Nilai target kelulusan (mastery score): <strong>80%</strong>.</p><p><em>Catatan: Ini adalah tes prediksi/simulasi internal EduCore untuk evaluasi belajar, bukan tes atau sertifikasi resmi ETS.</em></p>',
    ],
    [
        'cmidnumber' => 'toefl_final_test_3',
        'file' => 'toefl-itp-practice-test-level-1-test-3.zip',
        'name' => 'Final Test 3 — TOEFL ITP Prediction Test (Level 1)',
        'intro' => '<p><strong>Final Test Paket 3</strong> sebagai paket evaluasi komprehensif ketiga untuk pemetaan skor akhir persiapan TOEFL ITP. Nilai target kelulusan (mastery score): <strong>80%</strong>.</p><p><em>Catatan: Ini adalah tes prediksi/simulasi internal EduCore untuk evaluasi belajar, bukan tes atau sertifikasi resmi ETS.</em></p>',
    ],
];

foreach ($tests as $spec) {
    $path = $zipDir . '/' . $spec['file'];
    if (!is_file($path)) {
        fwrite(STDERR, "[ERROR] File paket SCORM tidak ditemukan: {$path}\n");
        exit(1);
    }
}

echo "=== [2/4] Menyiapkan Section 'Final Test TOEFL ITP Prediction' di Kelas ENG-101 ===\n";
$targetSectionNum = 3;
$formatOpts = course_get_format($course)->get_format_options();
if ((int)($formatOpts['numsections'] ?? 0) < $targetSectionNum) {
    course_get_format($course)->update_course_format_options(['numsections' => $targetSectionNum]);
}
course_create_sections_if_missing($course, [1, 2, $targetSectionNum]);
$sec = $DB->get_record('course_sections', ['course' => $course->id, 'section' => $targetSectionNum], '*', MUST_EXIST);
$sec->name = 'Final Test: TOEFL ITP Prediction (Test 1, Test 2 & Test 3)';
$sec->summary = '<p>Pilih salah satu atau kerjakan bertahap ketiga tipe <strong>Final Test TOEFL ITP Prediction</strong> di bawah ini (lengkap dengan audio Listening MP3, Structure &amp; Reading). Skor otomatis tercatat ke Gradebook Moodle untuk evaluasi sertifikat simulasi EduCore (bukan skor resmi ETS).</p>';
$sec->summaryformat = FORMAT_HTML;
$sec->visible = 1;
$DB->update_record('course_sections', $sec);

echo "=== [3/4] Memasang 3 Paket SCORM 1.2 (Idempotent) ===\n";
$cfgscorm = get_config('scorm');
$createdLinks = [];

foreach ($tests as $spec) {
    $existingCm = $DB->get_record('course_modules', [
        'course' => $course->id,
        'module' => $scormModule->id,
        'idnumber' => $spec['cmidnumber'],
    ]);

    if ($existingCm) {
        echo "  = Aktivitas sudah terpasang: {$spec['name']} (cmid={$existingCm->id})\n";
        $createdLinks[] = [
            'name' => $spec['name'],
            'cmid' => (int)$existingCm->id,
        ];
        continue;
    }

    $zipPath = $zipDir . '/' . $spec['file'];
    $draftItemId = file_get_unused_draft_itemid();
    $fs->create_file_from_pathname([
        'contextid' => $userContext->id,
        'component' => 'user',
        'filearea' => 'draft',
        'itemid' => $draftItemId,
        'filepath' => '/',
        'filename' => $spec['file'],
    ], $zipPath);

    $modinfo = new stdClass();
    $modinfo->modulename = 'scorm';
    $modinfo->module = $scormModule->id;
    $modinfo->course = $course->id;
    $modinfo->section = $targetSectionNum;
    $modinfo->visible = 1;
    $modinfo->visibleoncoursepage = 1;
    $modinfo->cmidnumber = $spec['cmidnumber'];
    $modinfo->name = $spec['name'];
    $modinfo->intro = $spec['intro'];
    $modinfo->introformat = FORMAT_HTML;
    $modinfo->groupmode = 0;
    $modinfo->groupingid = 0;
    $modinfo->completion = COMPLETION_TRACKING_AUTOMATIC;
    $modinfo->completionview = 0;

    // Konfigurasi SCORM 1.2 Player agar nyaman dilihat (langsung buka player tanpa toc sidebar ganda)
    $modinfo->scormtype = SCORM_TYPE_LOCAL;
    $modinfo->packagefile = $draftItemId;
    $modinfo->packageurl = '';
    $modinfo->updatefreq = SCORM_UPDATE_NEVER;
    $modinfo->popup = 0;
    $modinfo->width = '100';
    $modinfo->height = '680';
    $modinfo->skipview = 1;
    $modinfo->hidebrowse = 1;
    $modinfo->displaycoursestructure = 0;
    $modinfo->hidetoc = 3;
    $modinfo->nav = (int)($cfgscorm->nav ?? 1);
    $modinfo->navpositionleft = (int)($cfgscorm->navpositionleft ?? -100);
    $modinfo->navpositiontop = (int)($cfgscorm->navpositiontop ?? -100);
    $modinfo->displayattemptstatus = 1;
    $modinfo->timeopen = 0;
    $modinfo->timeclose = 0;
    $modinfo->grademethod = GRADEHIGHEST;
    $modinfo->maxgrade = 100;
    $modinfo->maxattempt = 0;
    $modinfo->whatgrade = HIGHESTATTEMPT;
    $modinfo->forcenewattempt = 0;
    $modinfo->lastattemptlock = 0;
    $modinfo->forcecompleted = 0;
    $modinfo->masteryoverride = 1;
    $modinfo->auto = (int)($cfgscorm->auto ?? 0);

    $saved = add_moduleinfo($modinfo, $course);
    echo "  + Terpasang: {$spec['name']} (cmid={$saved->coursemodule})\n";
    $createdLinks[] = [
        'name' => $spec['name'],
        'cmid' => (int)$saved->coursemodule,
    ];
}

echo "=== [4/4] Rebuild Course Cache & Ringkasan Tautan ===\n";
rebuild_course_cache($course->id, true);
$wwwroot = rtrim($CFG->wwwroot, '/');
foreach ($createdLinks as $item) {
    echo "  -> {$item['name']}: {$wwwroot}/mod/scorm/view.php?id={$item['cmid']}\n";
}
echo "=== Selesai! Kelas TOEFL ITP: {$wwwroot}/course/view.php?id={$course->id} ===\n";
