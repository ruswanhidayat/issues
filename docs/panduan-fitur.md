# Panduan fitur

Cara kerja tiap menu dan aturan hitungnya. Informasi umum ada di [README](../README.md), pemasangan di [Panduan pasang dan fork](panduan-fork.md).

- [Tur singkat dan panduan per halaman](#tur-singkat-dan-panduan-per-halaman)
- [Tampilan di HP](#tampilan-di-hp)
- [Status tiket](#status-tiket)
- [Hari libur dan hari kerja](#hari-libur-dan-hari-kerja)
- [Tiket dan personil dari unit lain (Eksternal)](#tiket-dan-personil-dari-unit-lain-eksternal)
- [Nama dan alias petugas](#nama-dan-alias-petugas)
- [Dashboard](#dashboard)
- [Workload dan rekomendasi](#workload-dan-rekomendasi)
- [Issues dan progress proyek](#issues-dan-progress-proyek)
- [Report](#report)
- [Performance](#performance)
- [Import](#import)
- [Assignment dan penilaian IKU](#assignment-dan-penilaian-iku)
- [Settings](#settings)

## Tur singkat dan panduan per halaman

Saat pertama kali masuk, aplikasi menampilkan tur 4 sampai 5 langkah yang menyorot kartu Dashboard dan menu. Isinya mengikuti peran: User tidak diajak ke Import, Settings, atau Assignment. Kalau aplikasi masih kosong, Admin diarahkan mengisi data lebih dulu.

Tur bisa dilewati dengan **Skip tour** atau tombol Esc. Untuk membukanya lagi, pilih tombol **?** di header, atau **Take the tour** di menu pada mobile. Penanda "sudah pernah" disimpan di browser, jadi tur muncul sekali lagi di browser atau perangkat lain. User yang kemudian masuk sebagai Admin melihat tur versi Admin.

**Panduan per halaman** ada di semua menu, termasuk Detail BP dan tiap tab Settings, dan hanya di desktop. Saat sebuah halaman pertama kali dibuka, di kanan atas muncul tawaran **Show me around**. Panduannya menyorot bagian halaman itu satu per satu, dan bila perlu membuka panel sebagai contoh. Panduan tidak mengubah data, dan panel yang tadinya terbuka dikembalikan setelah selesai.

- Isinya mengikuti peran dan isi halaman. Bagian yang tidak tampil, misalnya grafik yang dimatikan di **Sections** Report, dilewati.
- Import punya dua panduan: sebelum file dipilih, dan di layar pratinjau.
- Menutup tawaran dengan tanda silang berlaku untuk semua halaman. Sesudahnya panduan tetap bisa dibuka lewat tombol **? Guide** di tempat yang sama.
- Di Issues, panduan tidak bisa dimulai saat form tambah atau edit terbuka, supaya isiannya tidak hilang.

## Tampilan di HP

Semua menu bisa dibuka di HP kecuali Import. Bedanya dengan desktop:

- Panel detail dan edit memenuhi layar, dengan tombol **Back** di bawah.
- Tombol atau gestur kembali di HP menutup yang sedang terbuka lebih dulu (daftar pilihan, panel, menu, atau filter), baru pindah halaman.
- Urutan tiket di Issues diatur lewat **Sort by** dan **Order** di panel filter. Di desktop, klik judul kolom tabel.
- Akun, **Sign out**, Data as of, versi aplikasi, dan **Take the tour** ada di bagian bawah menu.
- Panduan per halaman dan pengubahan rumus Work Package hanya ada di desktop.

## Status tiket

Delapan status yang sama di semua halaman: Not Started, In Progress, Due Today (end date hari ini), Due Soon (N hari kerja sebelum end date, diatur di Settings, tidak termasuk hari ini), Overdue, Completed On Time, Completed Late, dan Not Proceeded. Badge diberi warna per status. Status tambahan **Completed (no end date)** hanya muncul kalau [impor data tidak lengkap](#impor-data-tidak-lengkap) dipakai. Report dan PDF mengelompokkan Not Started, In Progress, Due Today, dan Due Soon sebagai Active.

Dashboard hanya mengganti label kartunya, cara hitungnya tetap. Kartu **Overdue** dan In Progress di Dashboard hanya menghitung tipe tiket yang dicentang **On Dashboard** di Settings > Tickets > Ticket types, sedangkan panel Need Attention dan filter Issues menghitung semua tipe, jadi angkanya bisa berbeda. Kartu In Progress juga masih mencakup tiket Due Today dan Due Soon.

**Tanggal keputusan Not Proceeded** diisi saat membatalkan tiket di panel detail Issues (bawaannya hari ini) dan bisa diubah kemudian; anak yang ikut dibatalkan ikut berubah. Impor memakai kolom Resolved sebagai tanggal itu, dan impor ulang dengan kolom Status Not Proceeded dicentang memperbarui tanggal tiket yang sudah Not Proceeded.

## Hari libur dan hari kerja

Di Settings > Tickets ada kartu **Holidays**: daftar tanggal dan keterangan, dipisah per tahun (dropdown tahun berisi tahun depan, tahun ini, dan tahun lalu). Tahun yang belum diisi dianggap tidak ada libur. Sabtu dan Minggu otomatis bukan hari kerja, kecuali opsi **Count weekends as working days** dinyalakan.

- **Keterlambatan dan waktu penyelesaian** dihitung dalam hari kerja: jumlah hari kerja setelah tanggal awal sampai tanggal akhir (tanggal awal tidak dihitung, tanggal akhir dihitung). Contoh: end date Jumat dan hari ini Senin berarti "Overdue 1d". Berlaku untuk label status, Average Delay dan waktu penyelesaian di Report, termasuk PDF.
- **Workload dan Dashboard** menandai hari libur sebagai kolom abu-abu bergaris bertulisan "Off". Kolom libur tidak ikut rata-rata beban dan tidak ikut hitungan rekomendasi (durasi dihitung dalam hari kerja biasa). Sabtu dan Minggu tetap tidak muncul sebagai kolom.
- **Penilaian IKU tidak memakai hari kerja.** Skor hanya membandingkan tanggal selesai dengan end date, tanpa menghitung hari.
- Daftar libur ikut tersimpan di data meta (sinkron di mode server) dan di cadangan.

## Tiket dan personil dari unit lain (Eksternal)

Tiket induk, anak, atau tiket lain milik unit lain boleh ikut diimpor supaya rantainya utuh. Pemisahannya lewat dua penanda di Settings > People:

- **Personil bertanda External.** Tidak tampil di Workload, tidak ikut capaian dan rata-rata Staff, tidak ada di performa personil Report.
- **Business process bertanda External.** Tiketnya tidak masuk sebaran dan capaian per BP (Dashboard, Detail BP, Report).

Kedua sumbu ini berdiri sendiri. Tiket dengan PIC milik unitmu tetap masuk capaian personil walaupun BP-nya eksternal, dan tiket dengan BP milikmu tetap masuk capaian BP walaupun PIC-nya eksternal. Tiket keluar dari angka keseluruhan hanya kalau PIC dan BP-nya sama-sama eksternal.

Tiket yang PIC atau BP-nya eksternal diberi badge kecil **ex** di nomor tiket (Issues, Assignment, popup progress), dan Issues punya filter **Hide external** untuk menyembunyikannya. Specialist dan Lead Specialist yang tiketnya berinduk tiket milik personil eksternal dinilai dari tiket miliknya sendiri, bukan dari induk. Impor tidak menandai apa pun otomatis: personil dan BP baru dibuat seperti biasa dan namanya dicatat di log impor, lalu kamu yang menandai External.

### Status eksternal per periode

Status External berlaku mulai tanggal tertentu, bukan untuk semua waktu. Pilih personil atau BP di Settings > People, lalu nyalakan atau matikan **External** di panel edit. Tanggal berlakunya diisi hari ini di isian **External from** dan bisa diubah, misalnya kalau orangnya pindah 1 Maret tapi baru ditandai 10 Maret. Kosongkan tanggal untuk memberlakukan status itu sejak awal (hanya untuk perubahan pertama). Personil bisa keluar masuk berkali-kali, dan tiap perubahan tercatat di History.

Tiap tiket dinilai menurut status PIC dan BP-nya pada tanggal selesai tiket itu, atau tanggal Not Proceeded. Tiket yang belum selesai mengikuti status hari ini. Satu tiket selalu dihitung atau tidak dihitung secara utuh, jadi di Report tiket itu juga ikut atau tidak ikut di bulan rekamnya. Contoh: personil eksternal mulai 1 Maret. Tiketnya yang selesai Januari dan Februari tetap masuk Triwulan I dan angka tahunan, sedangkan tiket yang selesai mulai Maret dan tiket yang masih terbuka tidak dihitung. Di Performance, personil ikut dihitung di sebuah triwulan (atau sejak awal tahun untuk mode akumulatif) kalau pernah internal di dalamnya. Workload dan rekomendasi PIC memakai status hari ini.

Status External lama yang belum punya tanggal tetap berlaku sejak awal, jadi angka yang sudah ada tidak berubah.

## Nama dan alias petugas

Nama asli dan alias hanya disimpan di browser (lihat [Privasi data petugas](../README.md#privasi-data-petugas)), jadi perlu dimuat di tiap browser.

- **Admin:** Settings > People > Names.
- **User:** Akun User tidak punya akses Settings, jadi di header (dan di menu pada mobile) ada tombol **Load names**. Pilih file CSV referensi (kolom kode, nama, dan alias; boleh file unduhan dari Settings). Hanya kode yang sudah ada yang dimuat. Nama dan alias disimpan di browser itu saja (IndexedDB), sedangkan level dan kapasitas diabaikan karena itu data bersama. Jadi setelah login sebagai Admin di browser yang sama, alias sudah ada dan tidak perlu unggah ulang.

Kode pengguna yang tampil sebagai JIRAUSERxxxxx diisi di **Alias** pada panel edit personil (Settings > People). Satu personil boleh punya beberapa alias (pisahkan dengan titik koma), dan satu alias hanya boleh milik satu kode. Alias juga bisa ikut diunggah lewat kolom `alias` di file referensi petugas. Seperti nama, alias hanya tersimpan di browser dan tidak masuk server atau cadangan.

## Dashboard

Isinya pekerjaan yang belum selesai untuk tipe tiket yang dicentang **On Dashboard** di Settings > Tickets > Ticket types.

- **Kartu angka:** Overdue (merah kalau ada isinya), Due Today, Due This Week (Due Next Week saat akhir pekan), In Progress, dan Upcoming. Baris kecil di bawah angka membandingkannya dengan kondisi 7 hari sebelumnya, misalnya "5 more than last week". Angka minggu lalu dihitung ulang dari tanggal tiket (rekam, mulai, end, selesai, Not Proceeded); tanggal mulai dan End date yang berubah setelah itu dikembalikan ke nilai lama dari History. Perubahan tipe, PIC, dan BP tidak dikembalikan. Arahkan kursor ke baris itu untuk melihat angka minggu lalu.
- **Open work by business process:** ukuran kotak mengikuti jumlah pekerjaan, warna makin tua makin banyak, bulatan merah adalah jumlah yang overdue. Klik kotak untuk membuka Gantt atau Kalender.
- **Unit achievement:** realisasi akumulatif sampai triwulan berjalan. Garis berlabel di luar busur adalah target triwulan. Teks di bawah angka adalah selisihnya dalam poin persen (pp): Gap to Target kalau masih kurang, Exceeded by kalau sudah lebih.
- **Workload** (5 hari kerja ke depan) dan **Need Attention**.
- **IKU per triwulan:** pita Q1 sampai Q4 di bawah, capaian akumulatif unit.

Tata letaknya menyesuaikan lebar layar. Di layar lebar dan cukup tinggi semuanya muat satu halaman, selain itu halaman bisa digulir. Tidak ada gulir di dalam kartu: baris Workload menyusut mengikuti tinggi kartu, Need Attention memakai badge More, dan huruf treemap menyesuaikan ukuran kotak.

## Workload dan rekomendasi

Tabel **Load per person per day** berupa kotak per personil per hari: angkanya jumlah tiket terbuka, warnanya persentase dari kapasitas, dan hari libur diarsir. Arahkan kursor (atau tap di HP) ke kotak yang ada tiketnya untuk melihat jumlah tiket dan persentasenya, lalu klik jumlah tiketnya untuk membuka Issues yang sudah difilter ke PIC dan tanggal itu. Rata-rata beban per orang (Average) hanya tampil di layar lebar, tidak di HP.

Pilih durasi pekerjaan (hari kerja) untuk melihat rekomendasi PIC (**Best picks**). Tiap PIC diambil satu jendela dengan rata-rata beban terendah (kalau sama, yang paling awal). Urutan daftar: level (Lead Specialist, Specialist, Staff), lalu tanggal mulai, lalu beban. PIC yang jendelanya mulai lebih dari satu durasi setelah yang paling awal ditaruh di bawah. Hari libur tidak dihitung, dan personil Eksternal tidak ikut. Arahkan kursor ke baris rekomendasi untuk melihat beban di seluruh rentang. **Days to avoid** berisi hari dengan PIC yang sudah penuh. Tiap PIC punya warna avatar tetap, dan namanya muncul saat kursor diarahkan atau di-tap.

## Issues dan progress proyek

Daftar tiket dengan pencarian dan satu tombol **Filter**. Di desktop tombolnya membuka kartu yang melayang di atas tabel, di HP membuka lembar dari bawah. Isinya status, BP, tipe, PIC, tanggal selesai (**Completed from** dan **Completed to**), **Needs IKU year** (tiket yang tipenya masuk IKU tetapi tahunnya belum ditentukan), dan **Hide external** (menyembunyikan tiket dengan PIC atau BP bertanda ex). Filter berlaku setelah **Apply**, lalu kartunya menutup. Untuk satu hari cukup isi Completed from, dan salah satu tanggal boleh dikosongkan.

Filter yang aktif tampil sebagai chip kecil di bawah pencarian. Hapus satu per satu lewat ✕ atau semuanya lewat **Clear all**. Tautan dari Report, Dashboard, dan Workload memasang filternya sendiri, yang juga tampil sebagai chip. Hasil filter ikut ke Export CSV sesuai filter Issues. Status **Overdue 12d** berarti lewat 12 hari kerja dari end date. Ikon mata membuka detail tiket, dan Admin mengubahnya lewat ikon pensil.

**Nomor tiket sebagai tautan:** di halaman selain Issues (Detail BP, History, Performance, Assignment), nomor tiket membuka tiket itu di Issues beserta panel detailnya. Filter Issues yang sedang aktif dilepas supaya tiketnya pasti terlihat, dan tombol kembali di browser membawa ke halaman asal. Tautan ke aplikasi utama hanya ada di Issues, yaitu nomor tiket di tabel dan di judul panel detail. Polanya diisi di Settings > Tickets > **Ticket links**.

### Progress proyek

Di tabel Issues, tiket yang punya induk, anak, atau tiket terkait memiliki ikon diagram di samping ikon mata. Di HP, buka detail tiketnya lalu pilih **View progress**. Popup-nya menampilkan seluruh proyek dari tiket paling atas, walaupun yang dipilih tiket anaknya.

- **Overall progress:** persentase tiket di bawah tiket teratas yang sudah punya tanggal selesai. Tiket Not Proceeded tidak dihitung, dan jumlahnya ditulis di bagian bawah.
- **IKU marking:** penandaan yang sama dengan menu Assignment. Admin mengisinya langsung dengan memilih salah satu tahap, User hanya melihat. Untuk AD dan RFC Request ada pilihan **Unit** atau **Organization**, lalu Planning, Handover, Testing, dan Survey (Organization) atau Deploy (Unit) milik Work Package-nya. Hotfix dan tipe lain yang dinilai per tiket tidak punya tahap, jadi yang tampil tahun IKU dan skornya.
- **Structure:** bagan bergaris dari induk ke anak. Pilih satu baris untuk membuka tiket anaknya, atau **Expand all**. Satu kotak kecil mewakili satu tiket anak: berisi centang kalau selesai, tanda seru kalau Overdue, kosong kalau belum selesai. Filter **Not completed** dan **Overdue** hanya menyisakan tiket yang cocok beserta induknya. Nomor tiket membuka tiketnya di tab baru (alamat `#tiket/NOMOR`, bisa juga di-bookmark).
- **Related tickets:** tiket terkait di luar struktur itu.

Yang perlu ditandai berwarna oranye:

- **Planning:** User Requirement sudah selesai tetapi tanggal Planning-nya masih kosong.
- **Handover, Testing, lalu Survey atau Deploy:** satu per satu sesuai urutan, setelah semua tiket di bawah Work Package selesai.
- Work Package dengan tahun IKU Not measured tidak ditandai oranye.

Tutup dengan tombol ×, klik di luar popup, atau Esc.

## Report

Menu ini menampilkan realisasi pekerjaan dari seluruh tiket, bukan penilaian IKU. Tiket yang dihapus tidak dihitung, begitu juga tiket yang PIC dan BP-nya sama-sama eksternal.

**Filter** (semua isi halaman, termasuk PDF, mengikuti pilihan ini): **Range** 3, 6, atau 12 bulan atau semua data, **Period** di dalam rentang itu, **Year**, dan sakelar **Compare with last year** (mati di awal).

Tombol **Sections** memilih bagian yang tampil. Pilihannya disimpan di browser dan juga menentukan isi PDF. Kartu angka selalu tampil.

Arti istilah, sama di semua grafik:

- **Completed**: punya tanggal selesai, termasuk yang telat. Masuk ke bulan tanggal selesainya.
- **Not Proceeded**: ditolak atau dibatalkan, menurut tanggal keputusannya. Tidak ikut di persentase mana pun di Monthly rate.
- **Backlog**: tiket yang masih terbuka di akhir bulan (bulan berjalan per hari ini).

Isi halaman:

- Kartu angka: Total tickets, Completed On Time, Completed Late, Active, Overdue, Not Proceeded, **On-Time Rate** (dari tiket Completed), dan **Average Delay** (hari kerja).
- **Completion**: tiap bulan ada batang Recorded, Completed, dan Not Proceeded. Completed dan Not Proceeded dipecah menurut bulan tiketnya direkam, dari gelap ke terang: **This month** (bulan batang itu), **M-1**, **M-2**, dan **M-3+** (tiga bulan sebelumnya atau lebih lama). Di batang November, M-1 berarti Oktober. Tiket batal tanpa tanggal rekam masuk M-3+. Kalau Range 3 bulan, di kartu ini ada pilihan **Monthly**, **Weekly**, dan **Daily**. Weekly menghitung Senin sampai Minggu, dan minggu di ujung periode dipotong supaya totalnya sama dengan bulanan. Daily menampilkan satu bulan yang bisa dipilih, dengan latar abu-abu di akhir pekan dan hari libur. Arti warnanya tetap menurut bulan rekam. Di HP grafiknya bisa digeser ke samping. Di Range lain dan di PDF, grafiknya selalu bulanan.
- **Monthly rate**: batang dan garis pada satu skala 0-100%. Batang **Same month** adalah tiket yang selesai di bulan rekamnya dibagi semua tiket yang direkam bulan itu. Pembaginya tanpa tiket rekaman bulan itu yang akhirnya Not Proceeded, kapan pun dibatalkan, jadi bisa berbeda dari batang Not Proceeded di Completion yang memakai bulan keputusannya. Garis **On-time rate** adalah tiket yang selesai tidak melewati end date dibagi semua tiket yang end date-nya di bulan itu. Tiket yang telat tetapi selesai di bulan rekamnya masuk batang, tidak masuk garis. Kalau perbandingan dinyalakan, tahun sebelumnya tampil sebagai batang pucat dan garis putus-putus. Garisnya lurus antar bulan, dan dihaluskan di titik yang berbalik arah atau yang naik turunnya berubah 10 poin persen atau lebih.
- **Backlog**: tiket yang masih terbuka di akhir tiap bulan, dipecah dengan 4 bagian yang sama.
- **Tickets by business process** dan **Ticket status** (donat). Keduanya memakai lima kelompok: Completed On Time, Completed Late, Active (Not Started, In Progress, Due Today, Due Soon), Overdue, Not Proceeded.
- **Performance** per BP dan per personil (Completed, On-Time Rate, Average Delay, Not Proceeded), 10 teratas atau semua.
- **Time to complete** per jenis tiket (Plan dibanding Actual), dari tanggal mulai dan dari tanggal rekam. Tidak pernah minus: tiket yang selesai sebelum tanggal mulai atau rekamnya dihitung 0 hari kerja.

Garis teratas di Completion dan Backlog mengikuti nilai tertinggi pada periode yang tampil, dibulatkan ke garis terdekat di atasnya. Jarak antar garis: per 20 kalau nilai tertingginya sampai 200, per 50 sampai 500, dan per 100 di atas itu (misalnya 130 jadi 140, 230 jadi 250). Garisnya paling banyak 10, jadi di atas 1.000 jaraknya membesar (200, 500, dan seterusnya). Nilai sampai 20 memakai jarak 1 atau 2. Monthly rate selalu 0-100%.

Tinggi batang sesuai skala, dan tinggi blok di dalamnya sebanding dengan angkanya; hanya blok yang nyaris tidak terlihat ditebalkan sedikit. Di ketiga grafik bulanan, hover di batang (atau tap di mana saja pada kolom bulannya di layar sentuh) membuka kotak info: judul, lalu satu baris per poin dengan kotak warna yang sama dengan legenda. Di desktop, klik batangnya untuk membuka daftar tiketnya di Issues; di layar sentuh, tap baris yang angkanya bergaris bawah. Persentase hanya teks, karena bukan jumlah tiket. Di grafik lain, tap menampilkan nama bagian dan link ke daftar tiketnya. Arti istilah muncul saat kursor diarahkan ke legenda.

**Klik ke Issues**: blok di Completion dan Backlog, batang dan titik di Monthly rate, irisan donat, segmen dan nama BP, serta nama dan angka di tabel Performance bisa diklik. Issues terbuka dengan daftar tiket yang jumlahnya sama dengan angka di grafik. Titik On-time rate membuka semua tiket yang jatuh tempo di bulan itu (penyebutnya). Kartu angka di atas tidak bisa diklik.

Di layar kecil, filter, kartu angka, dan grafik menyesuaikan lebar layar, dan tabel Performance tampil sebagai kartu per baris.

**PDF.** Tombol **Download PDF** langsung mengunduh `Issues-Report-<tanggal>.pdf` tanpa dialog cetak, juga dari layar kecil. Ukurannya 16:9 untuk presentasi: cover, kartu angka satu halaman, lalu halaman untuk tiap bagian yang dipilih di **Sections**. Di bawah Completion, Monthly rate, dan Backlog ada tabel angka per bulan, paling banyak 24 bulan per halaman. Tickets by business process dan tabel Performance memuat semua data dan bersambung ke halaman berikutnya bila perlu. PDF dibuat di browser oleh `src/05d-pdf.js` tanpa library.

## Performance

Pilih Unit atau Organization, lalu Tahun IKU. Seperti di Assignment dan Settings IKU, tahun yang terpilih di awal adalah tahun kalender berjalan.

- **Kartu Q1 sampai Q4 dan Full year:** angka besar adalah capaian akumulatif, dibandingkan dengan target. Klik kartu untuk memilih periodenya. Full year sama dengan akumulatif Q4. Triwulan yang belum mulai bertuliskan Not started dengan hasil sementara (so far), tanpa status target. Full year bertuliskan In progress sampai tahunnya berakhir. Periode tanpa pekerjaan tampil sebagai No data.
- **Quarter only / Cumulative:** menentukan angka di bagian bawah halaman, yaitu triwulan itu saja atau gabungan Q1 sampai triwulan itu. Halaman terbuka di Cumulative.
- **Bar di angka utama** (Unit dan Organization): isian adalah capaian, garis tegak adalah target. Triwulan yang belum mulai memakai bar abu-abu, dan tanpa data bar tidak ditampilkan. Quarter only tampil tanpa target, karena target hanya untuk akumulatif.
- **Unit:** jumlah personil bertiket, proporsi, hasil, dan sumbangan poin tiap level.
- **People:** hasil tiap orang per triwulan dan setahun penuh, dibagi menjadi Staff, Specialist, dan Lead Specialist. Hanya satu bagian yang terbuka, dan judul tiap bagian menunjukkan jumlah orang dan rata-ratanya. Pilih nama untuk melihat tiket dan skornya, di samping (layar lebar) atau di bawah namanya (layar kecil). Skor Work Package membuka penandaannya di Assignment. Orang tanpa tiket di periode yang dipilih diberi keterangan triwulan terdekat yang ada tiketnya, misalnya "No tickets yet · 1 due in Q2".
- **Organization:** daftar Work Package target organisasi dengan nilai tiap tahap.
- **How it is counted:** aturan hitung yang sedang aktif, termasuk patokan triwulan.

### Tiket masuk triwulan mana

Triwulan ditentukan oleh End date tiket, bukan tanggal mulai atau tanggal rekam. Q1 juga memuat End date sebelum 1 Januari Tahun IKU itu, dan Q4 juga memuat End date setelah 31 Desember. Cumulative adalah gabungan Q1 sampai triwulan yang dipilih, jadi di Q1 angkanya sama dengan Quarter only.

Sakelar **Quarter follows the parent target** (Settings > IKU, per Tahun IKU, bawaannya mati) mengubah patokannya untuk tiket personil:

- **Mati:** setiap tiket masuk triwulan End date-nya sendiri, termasuk tiket Specialist.
- **Menyala:** tiket masuk triwulan End date Work Package atau Hotfix induknya, supaya satu kegiatan dihitung di waktu yang sama.

Contoh: Task berakhir Maret dan Work Package-nya berakhir Mei. Kalau menyala masuk Q2, kalau mati masuk Q1. Skor tiketnya tidak berubah, tetapi mengubah sakelar menghitung ulang seluruh Tahun IKU itu. Sakelar ini hanya bisa diubah di aplikasi utama, lihat [Yang dikunci di fork](panduan-fork.md#yang-dikunci-di-fork).

## Import

Header menampilkan **Data as of** (di kiri pill user dan di menu pada mobile; tertulis juga di PDF Report): waktu impor terakhir yang menambah atau memperbarui tiket. Impor yang semuanya dilewati atau gagal tidak mengubahnya. Kalau belum ada impor tertulis "No imports yet".

Hanya untuk Admin, di desktop. Tombol **Import** di Issues juga membuka halaman ini. Ekspor CSV ada di sini (semua tiket atau sesuai filter Issues).

Alur impor:

1. Pilih file CSV (atau tempel isinya). File dibaca di browser dan **belum disimpan** sampai tombol **Import** ditekan.
2. **Opsi dan Columns**. Kolom file dicocokkan otomatis; bagian **Columns** terbuka sendiri kalau ada kolom wajib yang belum ketemu. Secara bawaan PIC mengikuti aturan tipe tiket: tiap tipe punya kolom utama dan kolom cadangan di Settings > Tickets > **Ticket types** (bawaan: Project Manager lalu Application Manager untuk AD dan RFC Request; Lead System Analyst lalu System Analyst untuk Work Package, User Requirement, dan Hotfix; Developer untuk Task, Non Code Task, Bugfix, dan Hotfix Task; Nama Pegawai untuk General Task). Nilai None dan - dianggap kosong. Tipe tanpa aturan, misalnya Deploy Task dan Infra Task, tampil Problem sampai aturannya diisi. Kalau aturan dimatikan, PIC dibaca dari satu kolom pilihan. Nama kolom umum dikenali otomatis: Key, Summary, T, Domain / Probis yang Diubah, Parent Issue (Induk), Items Included dan Fix For (Tiket terkait), Created, Start Date, End Date, Resolved.
3. **Preview** per baris dengan status: New, No changes, Different (kolom yang beda ditampilkan lama → baru), Problem (alasan ditulis), dan Skipped (tanpa business process). Baris valid tercentang bawaan dan bisa diubah per baris; kotak centang di judul tabel memilih atau mengosongkan semua baris yang tampil (semua halaman, sesuai tab dan pencarian). Klik di mana saja pada baris untuk mencentang atau menghapus centang, dan **Shift+klik** memilih rentang dari baris yang diklik terakhir sampai baris ini (mengikuti urutan yang tampil). Ada pencarian, filter status, urutan per kolom (klik judul kolom, termasuk Notes), dan paging 50 baris.
4. **Import N tickets** hanya memproses baris yang tercentang. Induk dan Tiket terkait yang nomornya tidak ada dikosongkan dan dilaporkan.
5. Setelah berhasil, halaman langsung siap untuk file berikutnya (file yang sama juga bisa dipilih lagi). Ringkasannya tetap tampil di atas sampai file baru dibaca, termasuk baris yang tidak ikut karena bermasalah. Kalau ada baris yang gagal disimpan, file dan pratinjaunya tetap terbuka supaya bisa dicoba lagi.

Tiket baru dari impor yang induknya ikut ada di file diproses dengan urutan induk lebih dulu. Kalau induknya tidak dicentang, induk dikosongkan.

### Aturan baca file dan pembaruan

- Pemisah kolom dikenali otomatis: koma, titik koma, tab, atau `|`.
- Judul yang mengandung koma (tanpa tanda kutip) otomatis digabung kembali ke kolom Judul.
- Saat impor, BP (untuk AD Request, RFC Request, Work Package), Induk, dan Tiket terkait boleh kosong. Nilai `None`, `-`, `null` dianggap kosong.
  Induk atau tiket terkait yang tidak ditemukan dikosongkan dan dilaporkan, lalu dilengkapi lewat **Edit ticket**.
- Input manual (**Add ticket**) tetap mewajibkan isian itu.
- Tanggal dibaca sebagai `YYYY-MM-DD` atau `hari/bulan/tahun`.
- Tiket yang nomornya sudah ada hanya diperbarui kalau opsi **Update existing tickets** dicentang, dan hanya pada
  kolom yang dicentang (Induk, Tiket terkait, Business process, PIC, Mulai, End date, Tanggal selesai, Status Not Proceeded). **All columns**
  mencentang semuanya. Tanpa kolom tercentang, impor ditolak. ID dan Judul tidak bisa dicentang karena dipakai sebagai pengenal.
- Kolom bercentang yang kosong di file sementara datanya di aplikasi terisi dianggap error: baris itu gagal dan tidak diubah sama sekali.
- Tiket baru dari impor selalu memakai semua kolom.
- **Kolom Resolution** (opsional) menentukan status akhir, ditampilkan di kolom **Ticket status** pada pratinjau:
  `Done` berarti selesai (Completed On Time atau Late menurut End date, tanggalnya dari kolom Resolved);
  `Won't Do`, `Rejected`, `Reject`, `Cancel`, `Cancelled` berarti Not Proceeded; kosong atau `Unresolved` berarti belum selesai (Resolved diabaikan). Huruf besar/kecil tidak berpengaruh.
  Nilai Resolution lain dan `Done` tanpa tanggal Resolved ditandai Problem. Syarat tiket tetap sama (BP, PIC, tanggal lengkap).
  Tiket anak tidak ikut dibatalkan, mengikuti data aslinya. Untuk tiket yang sudah ada, kolom **Not Proceeded** membatalkan tiket aktif;
  tiket yang sudah selesai di aplikasi tidak bisa dibatalkan, dan tiket Not Proceeded tidak bisa ditandai selesai (baris Problem).
- Setiap perubahan lewat impor tercatat di History (alasan "CSV import"), dan ringkasan tiap impor ada di Settings > Data > **Import log** (50 terakhir).

### Impor data tidak lengkap

Sakelar **Import incomplete tickets** di Settings > Tickets > Monitoring, bawaannya mati. Saat mati, impor dan semua menu berjalan seperti biasa. Saat menyala, impor menerima tiket **baru** yang datanya tidak lengkap (tiket lama tetap diperbarui dengan aturan biasa):

- Tanggal rekam kosong diisi dari tanggal mulai atau tanggal selesai. Tanggal mulai kosong diisi dari tanggal rekam atau tanggal selesai.
- End date kosong dibiarkan kosong. Tiket aktif tanpa End date tidak pernah Overdue, Due Today, atau Due Soon. Tiket selesai tanpa End date berstatus **Completed (no end date)** dan tidak ikut On-Time Rate, Average Delay, maupun garis On-time rate. Di Report kelompok ini tampil terpisah di Ticket status dan Tickets by business process, hanya kalau ada datanya.
- BP kosong dibiarkan kosong dan tampil sebagai "(No BP)" di Report.
- PIC kosong diisi personil **Unknown** (kode `UNK`, bertanda External), jadi tidak masuk Workload, rekomendasi, dan performa personil.
- Yang wajib hanya kolom ID, Judul, dan Tipe. Pratinjau menandai barisnya **New, incomplete** beserta apa saja yang diisi otomatis, dan catatannya ikut tercatat di History.
- Filter Status di Issues punya pilihan **Incomplete data** (tanpa End date, tanpa BP, atau PIC Unknown). Untuk melengkapinya, buka **Edit ticket**. Form edit tetap mewajibkan semua isian.

## Assignment dan penilaian IKU

Isinya tiga daftar:

- **Organization targets:** AD atau RFC Request yang punya Work Package. Centang Organization berlaku untuk semua Work Package di bawahnya, selain itu target unit.
- **Work Packages:** pilih satu baris untuk membuka panel penandaan tahap (Planning, Handover, Testing, Survey atau Deploy).
- **Hotfix, Infra Change Request, and standalone tickets:** tanpa penandaan tahap, hanya Tahun IKU.

Dua daftar pertama memakai urutan yang sama, yaitu nomor tiket Work Package dari kecil ke besar. Request dengan beberapa Work Package memakai nomor terkecil yang lolos filter. ID tanpa angka ada di akhir.

Di Planning, tanggal selesai tiket User Requirement (dari Issues) tampil di bawah isian Actual date sebagai info saja. User Requirement yang Not Proceeded tidak ikut hitungan Planning, sama dengan Performance. Nilai survei (0 sampai 100) hanya untuk Work Package yang AD/RFC induknya target organisasi. Untuk target unit cukup centang **Deployed**, yang mengisi elemen Survey di rumus dengan 100% atau 0%. Data lama target unit yang surveinya sudah dilakukan dianggap sudah deploy.

Cara menilai:

- **Work Package**: nilai kegiatan dihitung dari bobot elemen di Settings > IKU, per Tahun IKU. Specialist mengikuti nilai kegiatannya.
- **Per tiket** (tiket Staff, Hotfix, Infra Change Request, tiket mandiri): skor 1 kalau selesai paling lambat pada End date, 0 kalau terlambat.
- **Specialist pada Hotfix**: pemegang tiket anak dinilai (skor Hotfix + skor tiketnya) ÷ 2. Pemegang Hotfix dinilai rata-rata nilai pasangan itu dari semua anaknya, atau skor Hotfix sendiri kalau tanpa anak. Staff tetap dinilai per tiket.
- **Tiket yang belum selesai** bernilai 0% sampai selesai, sedangkan Work Package memakai tahap yang sudah ditandai. Tiket Not Proceeded tidak dihitung.
- **Unit**: (proporsi Staff × capaian Staff) + (proporsi Specialist × capaian Specialist). Capaian tiap level adalah rata-rata per orang, dan proporsinya hanya menghitung personil yang punya tiket di periode itu. Level tanpa tiket tidak menarik angka unit ke bawah, dan kalau belum ada yang punya tiket hasilnya No data. Lead Specialist hanya tampil sebagai informasi, dan hasil Manager sama dengan hasil unit.

Penjelasan lengkap rumus beserta contohnya ada di aplikasi, Settings > IKU.

### Tahun IKU saat End date berubah

Tahun IKU dihitung otomatis dari tanggal rekam dan End date menurut aturan di Settings IKU. Saat End date berubah (edit atau impor), tahun itu dihitung ulang hanya kalau nilainya memang hasil otomatis atau masih kosong. Tahun yang kamu atur manual di Assignment, termasuk "Not measured", tidak diubah. Kalau hasil hitungan otomatis kosong (misalnya End date pindah ke tahun yang tidak diatur), tahunnya jadi kosong dan tercatat di History.

## Settings

Personil, business process, dan tipe tiket tampil sebagai daftar. Pilih satu baris untuk membuka panel edit, dan setiap perubahan di panel langsung tersimpan.

Tab **People**:

- **People:** level, kapasitas (bawaan per level: Manager 25, Lead Specialist 6, Specialist 4, Staff 2; terisi saat menambah orang dan saat level diganti, lalu bisa diubah manual), business process (hanya untuk filter Workload), nama dan alias (hanya di browser ini), serta status External beserta tanggal mulainya. Yang External diberi badge **ex** di daftar, dan yang dijadwalkan diberi tanda bergaris tepi dengan tanggalnya. Tanggal kosong berarti berlaku sejak awal.
- **Business processes:** nama dan status External.
- **Names:** muat atau unduh file nama. Nama asli hanya tersimpan di browser.

Tab **Tickets**:

- **Ticket types:** aturan induk, hitungan Dashboard, cara penilaian IKU, dan kolom PIC untuk impor.
- **Holidays** dan **Monitoring** (batas Due Soon, akhir pekan, impor data tidak lengkap, dan tautan nomor tiket di Issues ke aplikasi utama).

Tab **Data**:

- **Backup and restore**, termasuk [cadangan otomatis harian](panduan-fork.md#cadangan-otomatis-harian).
- **Import log**, **App version** ([cara mengambil pembaruan](panduan-fork.md#mengambil-pembaruan)), **Test date**, dan data contoh.
- **Delete data:** hapus per jenis, atau **Reset everything** yang mengosongkan data dan mengembalikan semua pengaturan. **Use the current ones** menyimpan tipe tiket dan hari libur yang sekarang untuk dipakai setelah reset. Kalau belum pernah dipakai, yang berlaku adalah bawaan aplikasi (`DEFAULT_TYPES` dan `DEFAULT_HOL` di `src/02-logic.js`). Tahun libur yang belum ada di sebuah instance diisi otomatis dari bawaan itu.

Tab **IKU** (per Tahun IKU): aturan Tahun IKU otomatis (Automatic IKU year), target triwulan dan patokan triwulannya (Quarter targets), status aktif per tahun, rumus Work Package beserta contoh hasilnya, dan aturan skor lain yang tetap (Other scores). Tahun IKU yang sudah lewat otomatis tidak aktif mulai 1 Januari WIB tahun berikutnya, dan bisa diaktifkan lagi secara manual. Tahun yang tidak aktif tidak ditawarkan untuk penandaan baru, tetapi angkanya tetap ada di Performance, tiketnya tidak berubah, dan penandaannya tetap bisa dilengkapi di Assignment: pilih tahun itu di filter.
