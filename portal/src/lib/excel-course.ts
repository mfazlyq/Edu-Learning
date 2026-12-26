import {
  EXCEL_COURSE_PRICE_DEFAULT,
  buildWhatsAppUrl,
  formatRupiah,
} from "@/lib/constants";

export interface ExcelVideoResource {
  id: string;
  type: "video" | "playlist";
  videoId?: string;
  playlistId?: string;
  title: string;
  channelName: string;
  youtubeUrl: string;
  summaryId: string;
  watchPoints: string[];
}

export interface ExcelTaskSpec {
  number: number;
  label: string;
  description: string;
}

export interface ExcelModuleSpec {
  number: number;
  slug: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  workbookFile: string;
  isFreePreview: boolean;
  topics: string[];
  studyGuideId: string;
  videos: ExcelVideoResource[];
  tasks: ExcelTaskSpec[];
}

export interface ExcelFormulaCategory {
  category: string;
  formulas: { name: string; usage: string }[];
}

export interface ExcelFaqItem {
  question: string;
  answer: string;
}

export const EXCEL_COURSE_PRICE = EXCEL_COURSE_PRICE_DEFAULT;
export const EXCEL_COURSE_PRICE_LABEL = formatRupiah(EXCEL_COURSE_PRICE_DEFAULT);
export const EXCEL_WHATSAPP_PREFILL =
  "Halo Admin, saya mau daftar Kursus Excel untuk Tes Kerja Rp49.999";

export function buildExcelRegistrationWhatsAppUrl(
  whatsappNumber: string,
  finalPrice?: number,
  promoLabel?: string
) {
  if (finalPrice && finalPrice < EXCEL_COURSE_PRICE_DEFAULT && promoLabel) {
    return buildWhatsAppUrl(
      whatsappNumber,
      `Halo Admin, saya mau daftar Kursus Excel untuk Tes Kerja (${promoLabel} - ${formatRupiah(
        finalPrice
      )})`
    );
  }
  return buildWhatsAppUrl(whatsappNumber, EXCEL_WHATSAPP_PREFILL);
}

export const EXCEL_BONUS_WORKBOOK = {
  fileName: "bonus-template-siap-pakai.xlsx",
  title: "Bonus 3 Template Siap Pakai (Rekap Gaji, Absensi, Stok Gudang)",
  description:
    "Template Excel praktis berisi lembar Template Rekap Gaji, Template Absensi Karyawan, dan Template Stok Barang yang bisa langsung dipakai di kantor atau latihan tes kerja.",
};

export const EXCEL_COURSE_MODULES: ExcelModuleSpec[] = [
  {
    number: 1,
    slug: "modul-1-data-cleaning",
    title: "Modul 1 — Fondasi & Data Cleaning",
    shortTitle: "Fondasi & Data Cleaning",
    subtitle: "Format angka/tanggal, Data Validation, Text-to-Columns, Remove Duplicates, Conditional Formatting.",
    workbookFile: "modul-1-data-cleaning.xlsx",
    isFreePreview: true,
    topics: [
      "Format angka Rupiah & tanggal Indonesia",
      "Data Validation dropdown daftar divisi",
      "Text-to-Columns / pisah Nama Depan & Belakang",
      "Remove Duplicates berdasarkan ID Karyawan",
      "Conditional Formatting highlight nilai ekstrem",
    ],
    studyGuideId:
      "Sebelum masuk ke rumus pencarian, data mentah kantor sering berantakan (huruf kapital semua, tanggal berupa teks, atau ada baris ganda). Modul ini melatih teknik pembersihan data agar siap diolah lebih lanjut.",
    videos: [
      {
        id: "m1-v1",
        type: "video",
        videoId: "Ai0MV7twEBE",
        title: "How to Use Excel for Beginners in 10 Minutes",
        channelName: "Kevin Stratvert",
        youtubeUrl: "https://www.youtube.com/watch?v=Ai0MV7twEBE",
        summaryId:
          "Video pengenalan cepat antarmuka Excel, cara memasukkan data ke sel, navigasi baris/kolom, pemformatan angka dasar, serta pengenalan rumus sederhana dalam 10 menit. Sangat cocok sebagai pemanasan sebelum mengerjakan file latihan Modul 1.",
        watchPoints: [
          "Perhatikan perbedaan format angka biasa vs format mata uang & tanggal di menu Home > Number.",
          "Biasakan memakai shortcut dasar seperti Ctrl+Arrow dan auto-fill handle di pojok kanan bawah sel.",
        ],
      },
      {
        id: "m1-v2",
        type: "video",
        videoId: "ADArCWLz55Y",
        title: "Three EASY Ways to Find and Remove Duplicates in Excel",
        channelName: "Leila Gharani",
        youtubeUrl: "https://www.youtube.com/watch?v=ADArCWLz55Y",
        summaryId:
          "Menjelaskan tiga cara menemukan dan menghapus data duplikat di Excel, mulai dari Conditional Formatting untuk menyorot duplikat hingga fitur Data > Remove Duplicates. Pada file Modul 1, Anda diminta menyisakan 30 karyawan unik berdasarkan kolom ID Karyawan.",
        watchPoints: [
          "Saat memakai Remove Duplicates, pastikan hanya mencentang kolom kunci unik (ID Karyawan) agar baris unik tidak salah terhapus.",
          "Lihat jumlah baris tersisa pada kotak dialog konfirmasi Excel setelah penghapusan selesai.",
        ],
      },
      {
        id: "m1-v3",
        type: "video",
        videoId: "FRiFfKb_B_A",
        title: "Create SMART Drop Down Lists in Excel (Data Validation)",
        channelName: "Leila Gharani",
        youtubeUrl: "https://youtu.be/FRiFfKb_B_A",
        summaryId:
          "Panduan membuat dropdown pilihan di Excel menggunakan fitur Data Validation List agar pengisian kolom kategori atau divisi seragam dan bebas salah ketik. Teknik ini langsung dipraktikkan pada kolom Divisi Tujuan di Modul 1.",
        watchPoints: [
          "Di menu Data > Data Validation > Allow: List, pisahkan daftar pilihan divisi sesuai pemisah regional Excel Anda (koma atau titik koma).",
          "Pastikan seluruh baris pada kolom Divisi Tujuan menerima aturan dropdown yang sama.",
        ],
      },
    ],
    tasks: [
      {
        number: 1,
        label: "Proper Case Kolom Nama",
        description: "Ubah kolom Nama ke format Proper Case (=PROPER(...) atau hasil teks Proper Case).",
      },
      {
        number: 2,
        label: "Konversi Tanggal Masuk ke Date Excel",
        description: "Ubah teks dd/mm/yyyy pada Tanggal Masuk menjadi nilai tanggal Excel asli (=DATE(...) atau Date Serial).",
      },
      {
        number: 3,
        label: "Hapus Duplikat ID Karyawan",
        description: "Lakukan Remove Duplicates berdasarkan ID Karyawan sehingga tersisa 30 baris karyawan unik.",
      },
      {
        number: 4,
        label: "Pisah Nama Depan & Nama Belakang",
        description: "Pisahkan kolom Nama menjadi Nama Depan dan Nama Belakang memakai Text-to-Columns atau rumus LEFT/FIND/MID.",
      },
      {
        number: 5,
        label: "Conditional Formatting Gaji Pokok",
        description: "Tambahkan Conditional Formatting untuk Gaji Pokok (> 9.000.000 dan < 5.500.000).",
      },
      {
        number: 6,
        label: "Data Validation Divisi Tujuan",
        description: "Buat Data Validation bertipe List berisi Admin, HR, Finance, Operasional, Marketing pada kolom Divisi Tujuan.",
      },
    ],
  },
  {
    number: 2,
    slug: "modul-2-rumus-pencarian",
    title: "Modul 2 — Rumus Logika & Pencarian Data",
    shortTitle: "Rumus Logika & Pencarian",
    subtitle: "IF, IFS, AND/OR, VLOOKUP, HLOOKUP, XLOOKUP, INDEX-MATCH.",
    workbookFile: "modul-2-rumus-pencarian.xlsx",
    isFreePreview: false,
    topics: [
      "VLOOKUP & HLOOKUP dengan exact match",
      "XLOOKUP modern dan fallback if_not_found",
      "INDEX-MATCH untuk pencarian fleksibel dua arah",
      "IF bertingkat, IFS, AND/OR untuk kategori nilai",
      "Penanganan error dengan IFNA / IFERROR",
    ],
    studyGuideId:
      "Rumus logika dan pencarian tabel adalah materi paling sering keluar dalam tes Excel masuk kerja Admin, HR, dan Finance. Kuasai referensi sel absolut ($) agar rumus aman saat disalin ke bawah.",
    videos: [
      {
        id: "m2-v1",
        type: "video",
        videoId: "TDphx23AtqM",
        title: "The Only VLOOKUP Guide You'll Ever Need",
        channelName: "Leila Gharani",
        youtubeUrl: "https://youtu.be/TDphx23AtqM",
        summaryId:
          "Penjelasan lengkap VLOOKUP mulai dari konsep lookup value, table array dengan tanda absolut ($), nomor indeks kolom, hingga pentingnya argumen FALSE untuk exact match. Video juga membahas cara membungkus #N/A memakai IFNA.",
        watchPoints: [
          "Selalu kunci tabel referensi (Master Produk) dengan tanda $ sebelum menyalin rumus ke baris transaksi berikutnya.",
          "Gunakan FALSE atau 0 pada argumen keempat VLOOKUP untuk mencocokkan Kode Produk secara persis.",
        ],
      },
      {
        id: "m2-v2",
        type: "video",
        videoId: "xnLvEhXWSas",
        title: "How an Excel Pro Uses XLOOKUP",
        channelName: "Leila Gharani",
        youtubeUrl: "https://www.youtube.com/watch?v=xnLvEhXWSas",
        summaryId:
          "Membahas keunggulan XLOOKUP dibanding VLOOKUP dan INDEX-MATCH, termasuk kemampuan mengisi pesan default jika kode tidak ditemukan tanpa perlu menambah IFNA terpisah. Catatan: jika memakai Excel versi lama, Anda bisa tetap melengkapi tugas memakai INDEX-MATCH atau IFNA.",
        watchPoints: [
          "Manfaatkan parameter keempat XLOOKUP (if_not_found) untuk menampilkan pesan 'Kode tidak ditemukan'.",
          "Bila Excel Anda belum mendukung XLOOKUP (sebelum Excel 2021/365), gunakan Google Sheets gratis atau padukan VLOOKUP + IFNA.",
        ],
      },
      {
        id: "m2-v3",
        type: "playlist",
        playlistId: "PL2KkF4ArZo_vW1BW530CgtpL5jjAD0plg",
        title: "Playlist Lookup (VLOOKUP / HLOOKUP / INDEX-MATCH / XLOOKUP)",
        channelName: "Leila Gharani",
        youtubeUrl:
          "http://www.youtube.com/playlist?list=PL2KkF4ArZo_vW1BW530CgtpL5jjAD0plg",
        summaryId:
          "Kumpulan playlist komprehensif seputar fungsi lookup Excel (VLOOKUP, HLOOKUP, INDEX-MATCH, hingga XLOOKUP) beserta kasus troubleshooting error yang umum ditemui saat bekerja dengan data lintas sheet.",
        watchPoints: [
          "Pilih video INDEX-MATCH di dalam playlist ini untuk mempelajari pencarian saat kolom kunci tidak berada di sisi paling kiri.",
        ],
      },
    ],
    tasks: [
      {
        number: 1,
        label: "VLOOKUP Nama Produk & Harga Satuan",
        description: "Ambil Nama Produk dan Harga Satuan dari sheet Master Produk memakai VLOOKUP.",
      },
      {
        number: 2,
        label: "Hitung Total Transaksi",
        description: "Hitung Total = Qty x Harga Satuan dengan nilai akurat di sheet Transaksi.",
      },
      {
        number: 3,
        label: "Kategori Transaksi (IF / IFS)",
        description: "Klasifikasikan Total menjadi 'Besar' (>=1.000.000), 'Sedang' (>=500.000), atau 'Kecil'.",
      },
      {
        number: 4,
        label: "Kolom Pembanding XLOOKUP & INDEX-MATCH",
        description: "Tambahkan kolom pencarian Nama Produk menggunakan XLOOKUP dan INDEX-MATCH.",
      },
      {
        number: 5,
        label: "Penanganan Kode Tidak Ditemukan (IFNA / if_not_found)",
        description: "Terapkan IFNA(...) atau argumen if_not_found untuk menampilkan pesan 'Kode tidak ditemukan'.",
      },
    ],
  },
  {
    number: 3,
    slug: "modul-3-agregasi-laporan",
    title: "Modul 3 — Agregasi & Analisis Laporan",
    shortTitle: "Agregasi & Analisis",
    subtitle: "SUMIF/SUMIFS, COUNTIF/COUNTIFS, AVERAGEIFS, fungsi teks (LEFT, MID, RIGHT, TRIM), fungsi tanggal.",
    workbookFile: "modul-3-agregasi-laporan.xlsx",
    isFreePreview: false,
    topics: [
      "SUMIF & SUMIFS untuk total bersyarat multi-kriteria",
      "COUNTIF & COUNTIFS untuk menghitung jumlah baris",
      "AVERAGEIFS untuk rata-rata per divisi & kota",
      "Fungsi teks LEFT, MID, RIGHT, FIND, dan TRIM",
      "Fungsi tanggal DATEDIF & YEARFRAC untuk masa kerja",
    ],
    studyGuideId:
      "Bagian pelaporan bulanan membutuhkan ringkasan cepat per divisi dan cabang tanpa memfilter tabel satu per satu secara manual. Modul 3 juga menguji kebersihan teks (spasi berlebih) dan kalkulasi masa kerja.",
    videos: [
      {
        id: "m3-v1",
        type: "video",
        videoId: "ZwiQ0W5lTEg",
        title: "Excel Formulas and Functions Tutorial for Beginners",
        channelName: "Kevin Stratvert",
        youtubeUrl: "https://www.youtube.com/watch?v=ZwiQ0W5lTEg",
        summaryId:
          "Tutorial komprehensif fungsi-fungsi esensial Excel seperti SUM, AVERAGE, COUNT, SUMIF/SUMIFS, COUNTIF, serta fungsi manipulasi teks (LEFT, MID, RIGHT, TRIM) dan tanggal yang dibutuhkan dalam pelaporan administrasi kantor.",
        watchPoints: [
          "Perhatikan urutan argumen pada SUMIF (range kriteria, kriteria, sum_range) vs SUMIFS (sum_range di depan baru kriteria).",
          "Fungsi DATEDIF tidak muncul di autocomplete Excel, tetapi tetap valid saat diketik lengkap seperti =DATEDIF(awal, TODAY(), \"Y\").",
        ],
      },
    ],
    tasks: [
      {
        number: 1,
        label: "SUMIF & COUNTIF Per Divisi",
        description: "Hitung total Gaji Pokok per Divisi dengan SUMIF dan jumlah karyawan dengan COUNTIF.",
      },
      {
        number: 2,
        label: "AVERAGEIFS Bonus Finance Jakarta",
        description: "Hitung rata-rata Bonus karyawan Divisi Finance di Kota Jakarta memakai AVERAGEIFS.",
      },
      {
        number: 3,
        label: "SUMIFS Total Gaji (> Rp8.000.000)",
        description: "Hitung total (Gaji Pokok + Bonus) karyawan yang memiliki Gaji Pokok > 8.000.000 memakai SUMIFS.",
      },
      {
        number: 4,
        label: "Kolom Inisial Nama (LEFT + MID/FIND)",
        description: "Ekstrak inisial nama depan dan nama belakang memakai LEFT serta MID/FIND.",
      },
      {
        number: 5,
        label: "Masa Kerja (DATEDIF / YEARFRAC)",
        description: "Hitung masa kerja karyawan hingga hari ini dengan DATEDIF atau YEARFRAC.",
      },
      {
        number: 6,
        label: "Pembersihan Spasi Berlebih (TRIM)",
        description: "Terapkan rumus TRIM pada kolom pembersihan nama karyawan.",
      },
    ],
  },
  {
    number: 4,
    slug: "modul-4-pivottable-dashboard",
    title: "Modul 4 — PivotTable, PivotChart & Mini Dashboard",
    shortTitle: "PivotTable & Dashboard",
    subtitle: "Rekap ribuan baris menjadi laporan manajerial + grafik ringkas.",
    workbookFile: "modul-4-pivottable-dashboard.xlsx",
    isFreePreview: false,
    topics: [
      "Konversi dataset 300+ baris menjadi Excel Table (Ctrl+T)",
      "PivotTable rekap transaksi per Kota & Kategori",
      "Grouping tanggal per Bulan & % of Grand Total",
      "Slicer interaktif terhubung antar-PivotTable",
      "PivotChart & penyusunan sheet Dashboard ringkas",
    ],
    studyGuideId:
      "Dalam posisi Admin Senior, Data Analyst pemula, hingga Finance, kemampuan merangkum ratusan hingga ribuan transaksi menjadi PivotTable dan visualisasi grafik dalam hitungan menit adalah nilai jual utama.",
    videos: [
      {
        id: "m4-v1",
        type: "video",
        videoId: "K3KqOTdypyw",
        title: "Excel PivotTables: How to Analyze Data in Seconds",
        channelName: "MyOnlineTrainingHub",
        youtubeUrl: "https://www.youtube.com/watch?v=K3KqOTdypyw",
        summaryId:
          "Panduan langkah demi langkah mengubah tabel penjualan mentah menjadi Excel Table lalu membuat PivotTable yang rapi, menampilkan persentase dari total (% of Grand Total), serta menambahkan grafik ringkas.",
        watchPoints: [
          "Selalu ubah data menjadi Excel Table (Ctrl+T) sebelum Insert PivotTable agar tabel otomatis berkembang bila ada data baru.",
          "Klik kanan nilai di PivotTable > Show Values As > % of Grand Total untuk melihat kontribusi tiap kategori/kota.",
        ],
      },
      {
        id: "m4-v2",
        type: "video",
        videoId: "187xEPVg1Gc",
        title: "Advanced Excel PivotTable Tips & Tricks",
        channelName: "MyOnlineTrainingHub",
        youtubeUrl: "https://www.youtube.com/watch?v=187xEPVg1Gc",
        summaryId:
          "Mengajarkan fitur lanjutan PivotTable seperti grouping tanggal per bulan/kuartal, menyisipkan Slicer, menghubungkan satu Slicer ke lebih dari satu PivotTable (Report Connections), serta menata PivotChart menjadi mini dashboard profesional.",
        watchPoints: [
          "Untuk tugas Slicer, gunakan menu Report Connections agar Slicer Kota memfilter kedua PivotTable sekaligus.",
          "Pindahkan PivotChart dan Slicer ke sheet baru bernama 'Dashboard' agar tampil bersih seperti laporan manajerial.",
        ],
      },
    ],
    tasks: [
      {
        number: 1,
        label: "Excel Table & PivotTable Per Kota",
        description: "Konversi Data Penjualan menjadi Excel Table (Ctrl+T) dan buat PivotTable Nilai Transaksi per Kota.",
      },
      {
        number: 2,
        label: "PivotTable Kategori Per Bulan + % Total",
        description: "Buat PivotTable kedua per Kategori/Bulan dengan tampilan % of Grand Total.",
      },
      {
        number: 3,
        label: "Slicer Kota",
        description: "Tambahkan Slicer untuk kolom Kota yang terhubung ke PivotTable.",
      },
      {
        number: 4,
        label: "PivotChart & Sheet Dashboard",
        description: "Buat PivotChart kolom dari rekap PivotTable dan susun di sheet baru bernama 'Dashboard'.",
      },
    ],
  },
  {
    number: 5,
    slug: "modul-5-studi-kasus-tes-kerja",
    title: "Modul 5 — Simulasi Studi Kasus Tes Kerja Admin/HR/Finance",
    shortTitle: "Simulasi Tes Kerja",
    subtitle: "Rekap gaji, komisi, absensi, stok gudang; file latihan .xlsx + kunci pembahasan.",
    workbookFile: "modul-5-studi-kasus-tes-kerja.xlsx",
    isFreePreview: false,
    topics: [
      "Simulasi HR/Payroll: tunjangan transport & potongan izin",
      "Perhitungan Gaji Bersih & flag status Lembur Layak",
      "Rekap total gaji per divisi (SUMIF) & rata-rata (AVERAGE)",
      "Simulasi Gudang/Operasional: deteksi status Reorder vs Aman",
      "COUNTIF item Reorder & Conditional Formatting otomatis",
    ],
    studyGuideId:
      "Tanpa video eksternal — modul ini adalah simulasi studi kasus tes masuk kerja khas Digilearn. Kerjakan kedua sheet kasus (Kasus Gaji dan Kasus Stok) secara mandiri terlebih dahulu, lalu unggah untuk diperiksa sistem sebelum melihat Kunci Pembahasan.",
    videos: [],
    tasks: [
      {
        number: 1,
        label: "Tunjangan Transport & Potongan Izin",
        description: "Hitung Tunjangan = Hari Hadir x Rp25.000 dan Potongan = Hari Izin x Rp100.000 di Kasus Gaji.",
      },
      {
        number: 2,
        label: "Gaji Bersih & Status Lembur Layak",
        description: "Hitung Gaji Bersih dan beri status 'Lembur Layak' jika Hari Hadir = 22.",
      },
      {
        number: 3,
        label: "Rekap Divisi (SUMIF) & Rata-rata (AVERAGE)",
        description: "Buat rekap total Gaji Bersih per Divisi dengan SUMIF serta rata-rata seluruh karyawan dengan AVERAGE.",
      },
      {
        number: 4,
        label: "Status Stok Gudang (IF Reorder / Aman)",
        description: "Pada sheet Kasus Stok, tampilkan 'Reorder' bila Stok Saat Ini < Stok Minimum, selain itu 'Aman'.",
      },
      {
        number: 5,
        label: "Hitung Item Reorder (COUNTIF) & Sorot Baris",
        description: "Hitung jumlah barang berstatus Reorder memakai COUNTIF dan tambahkan Conditional Formatting.",
      },
    ],
  },
];

export const EXCEL_MODUL_5_CASE_PREVIEW = {
  title: "Intip Contoh Studi Kasus Modul 5 (Simulasi Tes Kerja Nyata)",
  subtitle:
    "Peserta akan menghadapi 2 sheet studi kasus terpadu yang umum diujikan pada rekrutmen Staff Admin, HR Payroll, dan Finance/Operasional:",
  cases: [
    {
      sheetName: "Kasus Gaji (20 Karyawan)",
      challenge:
        "Menghitung Tunjangan Transport (Rp25.000 × Hari Hadir), Potongan Izin (Rp100.000 × Hari Izin), Gaji Bersih otomatis, status 'Lembur Layak' bagi karyawan hadir penuh 22 hari, serta rekap total payroll per Divisi (Admin, HR, Finance, Operasional, Marketing).",
      skillsTested: ["Rumus aritmetika", "IF", "SUMIF dengan $ absolut", "AVERAGE"],
    },
    {
      sheetName: "Kasus Stok Gudang (15 SKU)",
      challenge:
        "Membuat sistem deteksi dini barang kritis menggunakan logika IF (jika Stok Saat Ini < Stok Minimum maka 'Reorder', selain itu 'Aman'), menghitung jumlah item yang wajib diorder ulang (COUNTIF), dan memberi penyorotan baris otomatis (Conditional Formatting).",
      skillsTested: ["IF teks kondisi", "COUNTIF", "Conditional Formatting berbasis rumus"],
    },
  ],
};

export const EXCEL_50_FORMULAS: ExcelFormulaCategory[] = [
  {
    category: "Logika & Pengambilan Keputusan (8 Rumus)",
    formulas: [
      { name: "IF", usage: "Cabang kondisi tunggal (Lulus / Gagal, Aman / Reorder)" },
      { name: "IFS", usage: "Banyak syarat berurutan tanpa IF bersarang" },
      { name: "AND", usage: "True hanya jika semua kondisi terpenuhi" },
      { name: "OR", usage: "True jika minimal satu kondisi terpenuhi" },
      { name: "NOT", usage: "Membalik logika TRUE menjadi FALSE" },
      { name: "IFERROR", usage: "Mengganti segala jenis error (#DIV/0!, #N/A) dengan pesan aman" },
      { name: "IFNA", usage: "Khusus menangkap error #N/A pada rumus pencarian" },
      { name: "ISBLANK", usage: "Mengecek apakah suatu sel benar-benar kosong" },
    ],
  },
  {
    category: "Pencarian & Referensi Tabel (9 Rumus)",
    formulas: [
      { name: "VLOOKUP", usage: "Mencari data vertikal di kolom kanan berdasarkan kode" },
      { name: "HLOOKUP", usage: "Mencari data horizontal di baris bawah tabel referensi" },
      { name: "XLOOKUP", usage: "Penerus modern VLOOKUP/HLOOKUP ke segala arah + if_not_found" },
      { name: "INDEX", usage: "Mengambil nilai pada baris dan kolom tertentu" },
      { name: "MATCH", usage: "Menemukan posisi urutan sebuah nilai di daftar" },
      { name: "CHOOSE", usage: "Memilih nilai berdasarkan nomor urut indeks" },
      { name: "UNIQUE", usage: "Menghasilkan daftar item unik tanpa duplikat (Excel 365)" },
      { name: "FILTER", usage: "Menyaring tabel dinamis berdasarkan kriteria (Excel 365)" },
      { name: "SORT", usage: "Mengurutkan hasil data secara dinamis (Excel 365)" },
    ],
  },
  {
    category: "Agregasi & Statistik Laporan (11 Rumus)",
    formulas: [
      { name: "SUM", usage: "Menjumlahkan total angka dalam rentang" },
      { name: "SUMIF", usage: "Menjumlahkan angka dengan 1 syarat kriteria" },
      { name: "SUMIFS", usage: "Menjumlahkan angka dengan banyak syarat kriteria" },
      { name: "COUNT", usage: "Menghitung sel yang berisi angka saja" },
      { name: "COUNTA", usage: "Menghitung seluruh sel yang tidak kosong" },
      { name: "COUNTBLANK", usage: "Menghitung sel kosong pada kolom absensi/data" },
      { name: "COUNTIF", usage: "Menghitung baris sesuai 1 syarat" },
      { name: "COUNTIFS", usage: "Menghitung baris sesuai banyak syarat" },
      { name: "AVERAGE", usage: "Menghitung rata-rata nilai" },
      { name: "AVERAGEIFS", usage: "Menghitung rata-rata dengan beberapa filter syarat" },
      { name: "SUBTOTAL", usage: "Menghitung total/rata-rata baris yang sedang terlihat saja saat filter aktif" },
    ],
  },
  {
    category: "Manipulasi Teks & Pembersihan Data (10 Rumus)",
    formulas: [
      { name: "LEFT", usage: "Mengambil sejumlah karakter dari kiri (kode cabang/tahun)" },
      { name: "MID", usage: "Mengambil karakter di tengah teks" },
      { name: "RIGHT", usage: "Mengambil karakter dari sisi kanan" },
      { name: "FIND", usage: "Mencari posisi karakter tertentu (case-sensitive)" },
      { name: "SEARCH", usage: "Mencari posisi kata tanpa membedakan huruf besar/kecil" },
      { name: "LEN", usage: "Menghitung panjang karakter (validasi NIK/No. HP)" },
      { name: "TRIM", usage: "Menghapus spasi berlebih di awal, akhir, dan spasi ganda" },
      { name: "PROPER", usage: "Mengubah format huruf menjadi kapital di setiap awal kata" },
      { name: "UPPER / LOWER", usage: "Menyeragamkan teks ke HURUF BESAR atau huruf kecil" },
      { name: "TEXTJOIN / CONCAT", usage: "Menggabungkan kolom teks dengan pemisah tertentu" },
    ],
  },
  {
    category: "Tanggal, Waktu & Pembulatan/Keuangan (12 Rumus)",
    formulas: [
      { name: "TODAY", usage: "Mengambil tanggal hari ini secara dinamis" },
      { name: "NOW", usage: "Mengambil tanggal dan jam saat ini" },
      { name: "DATE", usage: "Merakit angka Tahun, Bulan, Hari menjadi tanggal Excel valid" },
      { name: "DAY / MONTH / YEAR", usage: "Mengekstrak tanggal, bulan, atau tahun dari sel Date" },
      { name: "DATEDIF", usage: "Menghitung selisih masa kerja/usia dalam tahun, bulan, atau hari" },
      { name: "YEARFRAC", usage: "Menghitung selisih tahun dalam angka desimal" },
      { name: "EOMONTH", usage: "Menemukan tanggal akhir bulan untuk jatuh tempo/payroll" },
      { name: "NETWORKDAYS", usage: "Menghitung hari kerja bersih (Senin–Jumat dikurangi hari libur)" },
      { name: "TEXT", usage: "Memformat angka/tanggal menjadi teks tampilan khusus (Rp / dddd)" },
      { name: "ROUND / ROUNDUP / ROUNDDOWN", usage: "Membulatkan angka desimal pajak, diskon, atau komisi" },
      { name: "MIN / MAX", usage: "Menemukan nilai terendah dan tertinggi dalam laporan" },
      { name: "SUMPRODUCT", usage: "Mengalikan kolom Qty × Harga lalu menjumlahkannya sekaligus" },
    ],
  },
];

export const EXCEL_COURSE_FAQS: ExcelFaqItem[] = [
  {
    question: "Berapa lama masa akses Kursus Excel ini?",
    answer:
      "Akses materi, video pendamping, file latihan (.xlsx), template siap pakai, dan pembaruan kurikulum berlaku SEUMUR HIDUP (lifetime access) tanpa biaya perpanjangan bulanan.",
  },
  {
    question: "Versi Microsoft Excel apa yang dibutuhkan untuk mengerjakan tugas?",
    answer:
      "Direkomendasikan Microsoft Excel 2019, 2021, atau Microsoft 365 agar semua fitur termasuk XLOOKUP, PivotTable, dan Slicer berjalan lancar. Jika Anda memakai Excel versi lama atau belum berlangganan Office, seluruh file latihan juga dapat dikerjakan di Google Sheets gratis atau LibreOffice Calc (untuk XLOOKUP dapat didampingi VLOOKUP/INDEX-MATCH).",
  },
  {
    question: "Apa saja persiapan yang dibutuhkan untuk mengikuti pelatihan Kursus Excel ini?",
    answer:
      "Siapkan: (1) Perangkat — sangat disarankan menggunakan Laptop/PC agar mengetik rumus, membuat PivotTable, dan menyimpan file .xlsx lebih nyaman (HP/tablet tetap bisa untuk menonton video); (2) Jaringan — koneksi internet stabil minimal sekitar 2 Mbps untuk memutar video pendamping serta mengunduh/mengunggah file latihan; (3) Software — Microsoft Excel 2019/2021/365 (atau alternatif gratis Google Sheets / LibreOffice Calc); serta (4) Browser versi terbaru (Chrome, Edge, atau Safari) dan headset/speaker agar suara video pendamping terdengar jelas.",
  },
  {
    question: "Bagaimana sistem file latihan dan pemeriksaan tugas otomatisnya?",
    answer:
      "Ada 6 file latihan .xlsx resmi (Modul 1 sampai Modul 5 plus Bonus 3 Template Siap Pakai). Di halaman belajar, Anda cukup mengunduh file modul, mengerjakan langsung di Excel/Sheets tanpa batas waktu atau timer, lalu mengunggah ulang file .xlsx hasil kerja Anda. Sistem memeriksa file di memori (file asli tidak disimpan permanen) dan memberi tahu tugas mana yang sudah lolos atau perlu diperbaiki. Anda bebas mengunggah ulang berkali-kali hingga lulus.",
  },
  {
    question: "Bagaimana cara mendapatkan Sertifikat Penyelesaian Digilearn?",
    answer:
      "Setelah seluruh tugas Modul 1 sampai Modul 5 berstatus Lulus, peserta mengisi form testimoni & rating singkat (1–5 bintang), lalu Sertifikat PDF resmi bertanda tangan dan kode verifikasi unik (EXCEL-2026-...) langsung terbit. Keaslian sertifikat dapat dicek kapan saja melalui halaman digilearn.id/cek-sertifikat.",
  },
  {
    question: "Bagaimana cara mendaftar dan membayar Kursus Excel ini?",
    answer:
      `Klik tombol Daftar via WhatsApp Admin (0812-9128-4040). Biaya normalnya hanya ${EXCEL_COURSE_PRICE_LABEL} (satu harga transparan untuk akses seumur hidup). Anda melakukan transfer bank lalu mengirim bukti transfer ke Admin. Setelah dicek Admin, Anda langsung menerima Kode Akses & Token untuk masuk ke halaman materi.`,
  },
];
