# Ticket Ops

Pemantauan beban kerja tiket (jatuh tempo, Workload) dan IKU (Assignment, Performance).
Berdiri sendiri, tidak terhubung ke aplikasi tiket utama. Data dimasukkan manual atau lewat impor CSV.

## Privasi data petugas

- Di server (Neon) petugas hanya berupa **kode** (P01, P02, ...). Tidak ada nama asli di database.
- Nama asli hanya ada di **tabel referensi** yang disimpan di browser (IndexedDB) dan dimuat lewat
  Settings > Umum > Referensi nama petugas (CSV: `kode,nama,level`).
- Jangan pernah commit file referensi atau file cadangan ke repo ini (sudah ada di `.gitignore`).
- Judul tiket dan alasan perubahan adalah teks bebas dan ikut tersimpan di server. Jangan menulis nama orang di sana.

## Mode

- **Mode server** (di Vercel): login Admin dan User, data tersimpan di Neon, banyak perangkat.
- **Mode browser**: buka `public/index.html` langsung dari file. Tanpa login, data hanya di browser itu.
  Aplikasi memilih mode otomatis: kalau `/api/me` menjawab, mode server dipakai.

## Menu

- **Dashboard**: ringkasan pekerjaan belum selesai per business process, kartu Overdue, Due Today, Due This Week (Due Next Week saat akhir pekan), In Progress, dan Upcoming, beban kerja, dan panel Need Attention. Tata letaknya bento dan responsif: lima kartu angka, treemap, capaian unit, beban kerja, Need Attention, dan pita triwulan ditata ulang menurut lebar layar (1 sampai 5 kolom). Di layar lebar dan cukup tinggi semuanya muat satu halaman, selain itu halaman bisa digulir. Tidak ada gulir di dalam kartu: Beban kerja memotong baris sesuai tinggi kartu, Need Attention memakai badge Lainnya, dan huruf treemap menyesuaikan ukuran kotak.
- **Workload**: beban per personil per hari, dengan kolom Libur, plus **Rekomendasi** PIC untuk pekerjaan baru (lihat bagian Workload).
- **Issues**: daftar tiket dengan filter, 8 status, tombol Impor, dan diagram rantai tiket.
- **Import** (Admin): impor CSV dengan pratinjau per baris dan ekspor CSV.
- **History**: riwayat perubahan tiket.
- **Report** (desktop saja): realisasi pekerjaan dan PDF.
- **Performance**: capaian IKU per triwulan (unit, BP, personil).
- **Assignment** (Admin): penandaan tiket ke IKU dan penilaian. Di Perencanaan, tanggal selesai tiket User Requirement (dari Issues) tampil di bawah isian Tanggal realisasi sebagai info saja. User Requirement yang Not Proceeded tidak ikut hitungan Perencanaan, sama dengan Performance. Nilai survei (0 sampai 100) hanya untuk Work Package yang AD/RFC induknya target organisasi. Untuk target unit cukup checklist **Berhasil deploy**, yang mengisi elemen Survei di rumus dengan 100% atau 0%. Data lama target unit yang surveinya sudah dilakukan dianggap sudah deploy.
- **Settings** (Admin): business process, personil, tipe tiket, hari libur, aturan pemantauan (Due Soon), IKU, tautan tiket, referensi petugas, cadangan, log impor, hapus atau reset data, setelan awal (tipe tiket dan hari libur yang dipakai saat reset; bawaannya diambil dari instance master di `DEFAULT_TYPES` dan `DEFAULT_HOL` di `src/02-logic.js`, dan tahun libur yang belum ada di sebuah instance diisi otomatis dari sana), dan versi aplikasi.

Detail BP dibuka dari Dashboard dan Performance.

## Peran

| | Admin | User |
|---|---|---|
| Melihat Dashboard, Workload, Issues, History, Report, Performance, Detail BP, dan ekspor CSV | ya | ya |
| Tambah, edit, batalkan/tolak (Not Proceeded), hapus tiket, tandai selesai, impor CSV, halaman Import | ya | tidak |
| Settings (business process, personil, tipe, hari libur, aturan, tautan tiket, IKU, cadangan, versi), Assignment, hapus atau pulihkan data | ya | tidak |
| Cek pembaruan dan Sync fork | ya | tidak |

User hanya bisa melihat. Semua perubahan data (tiket, master data, penandaan, hapus/pulihkan) hanya untuk Admin:
tombol dan isian ubahnya dinonaktifkan untuk User (detail tiket tetap bisa dibuka untuk dilihat), dan server menolak permintaan simpan dari akun User (403).
Menu Settings dan Assignment juga tidak tampil untuk User.

## Workload dan rekomendasi

Pilih durasi pekerjaan (hari kerja) untuk melihat rekomendasi PIC. Tiap PIC diambil satu jendela dengan rata-rata beban terendah (kalau sama, yang paling awal). Urutan daftar: level (Lead Specialist, Specialist, Staff), lalu tanggal mulai, lalu beban. PIC yang jendelanya mulai lebih dari satu durasi setelah yang paling awal ditaruh di bawah. Hari libur tidak dihitung, dan personil Eksternal tidak ikut.

## Report (desktop saja)

Menu **Report** menampilkan realisasi pekerjaan dari seluruh tiket (bukan penilaian IKU; tiket yang dihapus tidak dihitung, tiket Not Proceeded ikut dihitung di status tetapi tidak di penyelesaian dan completion rate).

**Filter** (semua isi halaman, termasuk PDF, mengikuti pilihan ini): rentang 3, 6, atau 12 bulan atau semua data, periode di dalam rentang itu, tahun, dan sakelar **Bandingkan dengan tahun sebelumnya**.

Isi halaman:

- Kartu angka: Total tiket, Completed On Time, Completed Late, Active, Overdue, Not Proceeded, **On-Time Rate**, dan **Average Delay** (Hari Kerja).
- **Penyelesaian per bulan**: di atas sumbu, batang **Recorded** (semua tiket yang direkam, tanggal rekam) dan batang bertumpuk **Completed Within Period** (selesai di bulan rekamnya), **Completed Beyond Period** (selesai di bulan itu untuk tiket bulan sebelumnya), dan **Not Proceeded** (tanggal keputusan). Di bawah sumbu, dua batang berdampingan tanpa tanda minus: **Outstanding** (tiket yang direkam bulan itu dan belum selesai di akhir bulan) dan **Cumulative Outstanding** (semua tiket yang belum selesai dan belum Not Proceeded di akhir bulan, bulan berjalan per hari ini). Angka yang tidak muat di bagian batang yang tipis muncul saat hover; tooltip merinci Not Proceeded dan Cumulative Outstanding menurut bulan asal tiket. Semua bulan dalam periode tetap ditampilkan, dan tinggi grafiknya sama dengan Completion rate per bulan. Penjelasan tiap istilah muncul saat kursor diarahkan ke legenda (di PDF ditulis di bawah grafik). PDF menambahkan tabel angka per bulan di bawah grafik. Bagian batang bisa diklik untuk membuka daftar tiketnya di Issues. Tanggal keputusan Not Proceeded diisi saat membatalkan tiket di panel detail Issues (bawaannya hari ini) dan bisa diubah kemudian; anak yang ikut dibatalkan ikut berubah. Impor memakai kolom Resolved sebagai tanggal itu, dan impor ulang dengan kolom Status Not Proceeded dicentang memperbarui tanggal tiket yang sudah Not Proceeded.
- **Klik ke Issues**: batang bulanan, titik Completion rate (per bulan End date, tidak termasuk batal), irisan donat, segmen dan nama BP di Sebaran per BP, serta nama dan angka Total, Completed, Not Proceeded di tabel Performa per BP dan per personil bisa diklik. Issues terbuka dengan filter yang sama persis dengan angka di grafik, lengkap dengan keterangan "Filter Report", tombol Hapus filter, dan Kembali ke Report. Kartu angka di atas tidak dibuat bisa diklik.
- **Completion rate per bulan** (garis, bisa dibandingkan dengan tahun sebelumnya): dari tiket yang end date-nya jatuh di bulan itu, berapa persen selesai tidak melewati end date.
- **Sebaran per business process** dan **Status tiket** (donat). Keduanya memakai lima kelompok: Completed On Time, Completed Late, Active (Not Started, In Progress, Due Today, Due Soon), Overdue, Not Proceeded.
- Performa per BP dan per personil (Completed, On-Time Rate, Average Delay, Not Proceeded), 10 teratas atau semua.
- Rata-rata waktu penyelesaian per jenis tiket (rencana dibanding nyata, dari mulai dan dari rekam).

Tiap grafik punya ringkasan teks otomatis. Tombol **Unduh PDF** langsung mengunduh file PDF (A4 landscape, nama `Report-realisasi-<tanggal>.pdf`) tanpa dialog cetak. PDF dibuat di browser oleh pembuat PDF kecil di `src/05d-pdf.js` (tanpa library) dari data dan grafik yang sama dengan halaman. Menu ini tidak tampil di layar sempit atau mobile.

## Rantai tiket (desktop saja)

Di tabel Issues, tiket yang punya induk, anak, atau tiket terkait memiliki ikon diagram di samping ikon mata. Klik untuk membuka modal berisi
seluruh rantai dari tiket paling atas (induk ke anak dengan garis, tiket terkait dengan garis putus-putus), lengkap dengan tanggal mulai dan end serta warna status.
Klik kartu untuk membuka tiketnya di tab baru (alamat `#tiket/NOMOR`, bisa juga di-bookmark). Tutup dengan tombol ×, klik di luar modal, atau Esc.

## Tiket dan personil dari unit lain (Eksternal)

Tiket induk, anak, atau tiket lain milik unit lain boleh ikut diimpor supaya rantainya utuh. Pemisahannya lewat dua penanda di Settings:

- **Personil dengan centang Eksternal.** Tidak tampil di Workload, tidak ikut capaian dan rata-rata Staff, tidak ada di performa personil Report.
- **Business process dengan centang Eksternal.** Tiketnya tidak masuk sebaran dan capaian per BP (Dashboard, Detail BP, Report).

Kedua sumbu ini berdiri sendiri. Tiket dengan PIC milik unitmu tetap masuk capaian personil walaupun BP-nya eksternal, dan tiket dengan BP milikmu tetap masuk capaian BP walaupun PIC-nya eksternal. Tiket keluar dari angka keseluruhan hanya kalau PIC dan BP-nya sama-sama eksternal.

Tiket yang PIC atau BP-nya eksternal diberi badge kecil **ex** di nomor tiket (Issues, Assignment, diagram rantai), dan Issues punya sakelar "Sembunyikan eksternal". Specialist dan Lead Specialist yang tiketnya berinduk tiket milik personil eksternal dinilai dari tiket miliknya sendiri, bukan dari induk. Impor tidak menandai apa pun otomatis: personil dan BP baru dibuat seperti biasa dan namanya dicatat di log impor, lalu kamu yang menandai Eksternal.

## Hari libur dan hari kerja

Di Settings ada kartu **Hari libur**: daftar tanggal dan keterangan, dipisah per tahun (dropdown tahun berisi tahun depan, tahun ini, dan tahun lalu). Tahun yang belum diisi dianggap tidak ada libur. Sabtu dan Minggu otomatis bukan hari kerja, kecuali opsi "Akhir pekan dihitung sebagai hari kerja" dinyalakan.

- **Keterlambatan dan waktu penyelesaian** dihitung dalam Hari Kerja: jumlah hari kerja setelah tanggal awal sampai tanggal akhir (tanggal awal tidak dihitung, tanggal akhir dihitung). Contoh: end date Jumat dan hari ini Senin berarti "Overdue 1 Hari Kerja". Berlaku untuk label status, Average Delay dan waktu penyelesaian di Report, termasuk PDF.
- **Workload dan Dashboard** menandai hari libur sebagai kolom abu-abu bertulisan "Libur". Kolom libur tidak ikut rata-rata beban dan tidak ikut hitungan rekomendasi (durasi dihitung dalam hari kerja biasa). Sabtu dan Minggu tetap tidak muncul sebagai kolom.
- **Penilaian IKU tidak berubah.** Skor hanya membandingkan tanggal selesai dengan end date, tanpa menghitung hari.
- Daftar libur ikut tersimpan di data meta (sinkron di mode server) dan di cadangan.

## Tahun IKU saat End date berubah

Tahun IKU dihitung otomatis dari tanggal rekam dan End date menurut aturan di Settings IKU. Saat End date berubah (edit atau impor), tahun itu dihitung ulang hanya kalau nilainya memang hasil otomatis atau masih kosong. Tahun yang kamu atur manual di Capaian, termasuk "Tidak diukur", tidak diubah. Kalau hasil hitungan otomatis kosong (misalnya End date pindah ke tahun yang tidak diatur), tahunnya jadi kosong dan tercatat di History.

## Status tiket

Delapan status yang sama di semua halaman: Not Started, In Progress, Due Today (end date hari ini), Due Soon (N Hari Kerja sebelum end date, diatur di Settings, tidak termasuk hari ini), Overdue, Completed On Time, Completed Late, dan Not Proceeded. Badge diberi warna per status. Report dan PDF mengelompokkan Not Started, In Progress, Due Today, dan Due Soon sebagai Active.

Dashboard hanya mengganti label kartunya, cara hitungnya tetap. Kartu **Overdue** dan In Progress di Dashboard hanya menghitung tipe tiket yang dicentang tampil di Dashboard (bawaan: User Requirement), sedangkan panel Need Attention dan filter Issues menghitung semua tipe, jadi angkanya bisa berbeda. Kartu In Progress juga masih mencakup tiket Due Today dan Due Soon.

## Pasang di Vercel dan Neon

1. **Neon**: buat project dan salin connection string (`postgresql://...?sslmode=require`). Tabel dibuat otomatis saat pertama dipakai.
2. **Vercel**: Add New > Project > impor repo ini. Framework: Other. Biarkan Build Command kosong, Output Directory `public`.
3. Di Settings > Environment Variables isi (lihat `.env.example`):
   - `DATABASE_URL`
   - `ADMIN_PASSWORD`
   - `USER_PASSWORD`
   - `SESSION_SECRET` (acak, minimal 24 karakter, mis. `openssl rand -base64 36`)
4. Deploy. Buka situsnya, masuk sebagai Admin.
5. Muat data awal: Settings > Umum > Referensi nama petugas > unggah referensi, lalu impor tiket (menu Import)
   atau Pulihkan dari file cadangan yang dibuat di mode browser.

Kata sandi gagal 5 kali dari satu alamat dikunci 15 menit. Sesi berlaku 12 jam. Cookie `HttpOnly`, `Secure`, `SameSite=Strict`.

## Cadangan otomatis harian

Di mode server, data di Neon dicadangkan otomatis setiap hari sekitar pukul **02.00 WIB** (Vercel Cron `0 19 * * *` UTC, di paket Hobby waktunya bisa meleset sampai satu jam) ke **Vercel Blob** dengan akses private. Isinya sama dengan file Unduh cadangan (hanya kode petugas, tanpa nama asli), jadi bisa dipulihkan dengan cara yang sama.

Urutannya simpan dulu, baru hapus: file baru disimpan, dibaca ulang dan dicocokkan isinya, setelah itu cadangan lama di luar **7 cadangan terakhir** dihapus (ubah lewat `BACKUP_KEEP`). Kalau ada langkah yang gagal, cadangan lama tidak disentuh dan Settings menampilkan pesan gagalnya.

Di Settings > Umum > Cadangan dan pulihkan data (Admin) ada daftar cadangan otomatis dengan tombol **Unduh**, **Pulihkan** (klik dua kali), **Cadangkan sekarang**, dan status cadangan terakhir.

Pengaturan di Vercel (sekali saja):

1. Project > **Storage** > **Create** > **Blob**. Pilih akses **Private**, beri nama, lalu **Connect** ke project ini (centang Production). Vercel otomatis menambah `BLOB_READ_WRITE_TOKEN`.
2. Project > **Settings** > **Environment Variables** > tambah `CRON_SECRET` berisi teks acak (mis. `openssl rand -base64 32`), environment Production.
3. **Redeploy** supaya variabel terbaca. Jadwal terdaftar otomatis dari `vercel.json` (cek di Settings > **Cron Jobs**).
4. Uji: masuk sebagai Admin > Settings > **Cadangkan sekarang**.

## Fork dan pasang sendiri

1. Di GitHub buka repo ini, klik **Fork** > Create fork. Anda mendapat salinan di akun sendiri.
2. Di Vercel: Add New > Project > pilih repo hasil fork. Isi variabel lingkungan seperti di bagian atas, lalu Deploy.
   Setiap push ke cabang `main` di fork Anda otomatis dideploy.
3. Data dan kata sandi tidak ikut ter-fork. Semuanya ada di Neon dan di Environment Variables Vercel milik Anda.

### Mengambil pembaruan dari repo asli (Sync fork)

- **Lewat GitHub**: buka fork Anda > **Sync fork** > **Update branch**. Bila ada tombol **Compare**/konflik, selesaikan dulu.
  Vercel akan deploy ulang otomatis. Jangan mengubah file di `public/index.html` langsung di fork, karena itu file hasil build
  dan akan konflik saat sinkron. Ubah lewat `src/` lalu jalankan `node build.js`.
- **Lewat terminal**:

```
git remote add upstream https://github.com/ruswanhidayat/issues.git   # sekali saja
git fetch upstream
git merge upstream/main
git push origin main
```

Sebelum sinkron, ekspor cadangan dari Settings > Umum bila perlu. Sinkron hanya mengubah kode, bukan data di Neon.

### Versi dan sync dari dalam aplikasi

Versi aplikasi berbentuk tanggal rilis, `rel.YYYYMMDD` (mis. `rel.20261208`, rilis kedua di hari yang sama `rel.20261208.2`), tertulis di `version.json` bersama catatan singkat. Untuk rilis baru jalankan `node build.js --release` (mengisi versi dengan tanggal hari ini lalu membangun ulang), lalu perbarui `notes` bila perlu dan tampil di halaman masuk
serta di Settings > Umum > **Versi aplikasi**. Admin otomatis mengecek `version.json` di repo asli saat masuk. Kalau ada versi
yang lebih baru, muncul titik merah di menu Settings dan kartu Versi menampilkan catatan pembaruannya.
Pengecekan dilakukan server (bukan browser), jadi repo asli harus **public**.

Tombol **Sync dari repo asli** menggabungkan repo asli ke cabang `main` fork Anda, lalu Vercel deploy ulang otomatis (sekitar 1 sampai 2 menit).
Biarkan halaman terbuka: aplikasi memantau `/version.json` di situs Anda, lalu menyegarkan cache halaman dan memuat ulang sendiri begitu versi baru aktif.
Kalau ada isian yang belum disimpan, muat ulang menunggu sampai isian itu selesai. Data di browser tidak dihapus. Kalau setelah 10 menit belum aktif, muncul pesan untuk mengecek Deployments di Vercel.
Tombol ini butuh token GitHub milik Anda sendiri. Token dibuat sekali:

1. GitHub > foto profil > **Settings** > **Developer settings** > **Personal access tokens** > **Fine-grained tokens** > **Generate new token**.
2. Isi nama (mis. `ticket-ops-sync`) dan masa berlaku (maksimal 1 tahun).
3. Di **Repository access** pilih **Only select repositories**, lalu pilih **hanya repo fork Anda**.
4. Di **Permissions** > **Repository permissions** atur **Contents** ke **Read and write**. Biarkan izin lain kosong.
5. **Generate token** lalu salin tokennya (hanya tampil sekali).
6. Di Vercel: project fork Anda > **Settings** > **Environment Variables** > tambah `GITHUB_TOKEN` berisi token tadi (Production) > simpan.
7. **Redeploy** supaya variabel terbaca.

Catatan:

- Token hanya dipakai server untuk memanggil GitHub dan tidak dikirim ke browser. Hanya Admin aplikasi yang bisa menjalankan sync.
- Token dibatasi ke satu repo dan satu izin, jadi dampaknya kecil kalau bocor. Kalau bocor atau kedaluwarsa, cabut di GitHub lalu buat yang baru dan ganti nilainya di Vercel.
- Nama repo fork dibaca otomatis dari variabel sistem Vercel. Kalau tidak terbaca, isi `SYNC_REPO` (`pemilik/nama-repo`).
- Kalau fork Anda punya perubahan sendiri yang bentrok, GitHub menolak (konflik). Selesaikan lewat GitHub > Sync fork.
- Tanpa `GITHUB_TOKEN`, aplikasi tetap menampilkan "Update tersedia" dan tombol ke repo GitHub Anda untuk sync manual.
- Repo utama tidak butuh token. Repo asal bisa diganti lewat `UPSTREAM_REPO` bila perlu.

## Setelan awal setelah deploy

- Settings > Umum > **Tautan tiket**: isi pola tautan tiket aplikasi utama Anda
  (alamat internal tidak disimpan di repo ini, jadi tiap pemasang mengisinya sendiri).
- Ganti kata sandi dengan mengubah `ADMIN_PASSWORD` / `USER_PASSWORD` di Vercel lalu Redeploy.

## Import

Header menampilkan **Data per** (di kiri pill user, di menu pada mobile, dan di PDF Report): waktu impor terakhir yang menambah atau memperbarui tiket. Impor yang semuanya dilewati atau gagal tidak mengubahnya. Kalau belum ada impor tertulis "Belum ada impor".

**Nama petugas untuk akun User:** akun User tidak punya akses Settings, jadi di header (dan di menu pada mobile) ada tombol **Muat nama**. Pilih file CSV referensi (kolom kode, nama, dan alias; boleh file unduhan dari Settings). Hanya kode yang sudah ada yang dimuat. Nama dan alias disimpan di browser itu saja (IndexedDB), sedangkan level dan kapasitas diabaikan karena itu data bersama. Jadi setelah login sebagai Admin di browser yang sama, alias sudah ada dan tidak perlu unggah ulang.

Menu **Import** (Admin) menggantikan panel impor di Issues; tombol **Impor** di Issues mengarah ke sini, dan Ekspor CSV ada di halaman ini (semua tiket atau sesuai filter Issues).

Alur impor:

1. Pilih file CSV (atau tempel isinya). File dibaca di browser dan **belum disimpan** sampai tombol Impor ditekan.
2. **Cocokkan kolom**. Secara bawaan **PIC mengikuti aturan tipe tiket**: tiap tipe punya kolom utama dan kolom cadangan di Settings > **Tipe tiket** (bagian **Aturan PIC untuk impor**; bawaan: Project Manager untuk AD dan RFC Request; Lead System Analyst lalu System Analyst untuk Work Package, User Requirement, dan Hotfix; Developer untuk Task, Non Code Task, Infra Task, Bugfix, dan Hotfix Task; Nama Pegawai untuk General Task). Nilai None dan - dianggap kosong. Tipe tanpa aturan, misalnya Deploy Task, tampil Bermasalah sampai aturannya diisi. Kalau aturan dimatikan, PIC dibaca dari satu kolom pilihan. Nama kolom umum dikenali otomatis: Key, Summary, T, Domain / Probis yang Diubah, Parent Issue (Induk), Items Included dan Fix For (Tiket terkait), Created, Start Date, End Date, Resolved.
3. **Pratinjau** per baris dengan status: Baru, Sudah ada (tidak berubah), Berbeda (kolom yang beda ditampilkan lama → baru), Bermasalah (alasan ditulis), dan Dilewati (tanpa business process). Baris valid tercentang bawaan dan bisa diubah per baris; kotak centang di judul tabel memilih atau mengosongkan semua baris yang tampil (semua halaman, sesuai tab dan pencarian). Klik di mana saja pada baris untuk mencentang atau menghapus centang, dan **Shift+klik** memilih rentang dari baris yang diklik terakhir sampai baris ini (mengikuti urutan yang tampil). Ada pencarian, filter status, urutan per kolom (klik judul kolom, termasuk Catatan), dan paging 50 baris.
4. **Impor N tiket** hanya memproses baris yang tercentang. Induk, Tiket terkait yang nomornya tidak ada dikosongkan dan dilaporkan.

Kode pengguna yang tampil sebagai JIRAUSERxxxxx diisi di tabel **Personil** (Settings), kolom **Alias** di antara Kode dan Nama. Satu personil boleh punya beberapa alias (pisahkan dengan titik koma), dan satu alias hanya boleh milik satu kode. Alias juga bisa ikut diunggah lewat kolom `alias` di file referensi petugas. Seperti nama, alias hanya tersimpan di browser dan tidak masuk server atau cadangan.

Tiket baru dari impor yang induknya ikut ada di file diproses dengan urutan induk lebih dulu. Kalau induknya tidak dicentang, induk dikosongkan.

## Catatan impor CSV

- Pemisah kolom dikenali otomatis: koma, titik koma, tab, atau `|`.
- Judul yang mengandung koma (tanpa tanda kutip) otomatis digabung kembali ke kolom Judul.
- Saat impor, BP (untuk AD Request, RFC Request, Work Package), Induk, dan Tiket terkait boleh kosong. Nilai `None`, `-`, `null` dianggap kosong.
  Induk atau tiket terkait yang tidak ditemukan dikosongkan dan dilaporkan, lalu dilengkapi lewat Edit tiket.
- Input manual (Tambah tiket) tetap mewajibkan isian itu.
- Tanggal dibaca sebagai `YYYY-MM-DD` atau `hari/bulan/tahun`.
- Tiket yang nomornya sudah ada hanya diperbarui kalau opsi **Perbarui tiket yang nomornya sudah ada** dicentang, dan hanya pada
  kolom yang dicentang (Induk, Tiket terkait, Business process, PIC, Mulai, End date, Tanggal selesai). **Perbarui semua kolom**
  mencentang semuanya. Tanpa kolom tercentang, impor ditolak. ID dan Judul tidak bisa dicentang karena dipakai sebagai pengenal.
- Kolom bercentang yang kosong di file sementara datanya di aplikasi terisi dianggap error: baris itu gagal dan tidak diubah sama sekali.
- Tiket baru dari impor selalu memakai semua kolom.
- **Kolom Resolution** (opsional) menentukan status akhir, ditampilkan di kolom **Status akhir** pada pratinjau:
  `Done` berarti selesai (Completed On Time atau Late menurut End date, tanggalnya dari kolom Resolved);
  `Won't Do`, `Rejected`, `Reject`, `Cancel`, `Cancelled` berarti Not Proceeded; kosong atau `Unresolved` berarti belum selesai (Resolved diabaikan). Huruf besar/kecil tidak berpengaruh.
  Nilai Resolution lain dan `Done` tanpa tanggal Resolved ditandai Bermasalah. Syarat tiket tetap sama (BP, PIC, tanggal lengkap).
  Tiket anak tidak ikut dibatalkan, mengikuti data aslinya. Untuk tiket yang sudah ada, kolom **Status Not Proceeded** membatalkan tiket aktif;
  tiket yang sudah selesai di aplikasi tidak bisa dibatalkan, dan tiket Not Proceeded tidak bisa ditandai selesai (baris Bermasalah).
- **Impor data tidak lengkap (untuk statistik).** Sakelar di Settings > Aturan pemantauan, bawaannya mati. Saat mati, impor dan semua menu berjalan seperti biasa. Saat menyala, impor menerima tiket **baru** yang datanya tidak lengkap (tiket lama tetap diperbarui dengan aturan biasa):
  - Tanggal rekam kosong diisi dari tanggal mulai atau tanggal selesai. Tanggal mulai kosong diisi dari tanggal rekam atau tanggal selesai.
  - End date kosong dibiarkan kosong. Tiket aktif tanpa End date tidak pernah Overdue, Due Today, atau Due Soon. Tiket selesai tanpa End date berstatus **Completed (tanpa End date)** dan tidak ikut On-Time Rate, Average Delay, maupun Completion rate. Di Report kelompok ini tampil terpisah di donat dan Sebaran per BP, hanya kalau ada datanya.
  - BP kosong dibiarkan kosong dan tampil sebagai "(BP kosong)" di Report.
  - PIC kosong diisi personil **Tidak diketahui** (kode `UNK`, bertanda Eksternal), jadi tidak masuk Workload, Rekomendasi, dan performa personil.
  - Yang wajib hanya kolom ID, Judul, dan Tipe. Pratinjau menandai barisnya **Baru, data tidak lengkap** beserta apa saja yang diisi otomatis, dan catatannya ikut tercatat di History.
  - Filter Status di Issues punya pilihan **Data tidak lengkap** (tanpa End date, tanpa BP, atau PIC Tidak diketahui). Untuk melengkapinya, buka Edit tiket. Form edit tetap mewajibkan semua isian.
- Setiap perubahan lewat impor tercatat di History (alasan "Via impor CSV"), dan ringkasan tiap impor ada di Settings > Umum > **Log impor** (50 terakhir).


Sumber ada di `src/`. Setelah mengubahnya jalankan `node build.js` untuk membuat `public/index.html` dan `public/version.json`
(file hasil build ikut di-commit supaya Vercel tidak perlu build).

```
api/_lib.js     sesi, akses Neon, pembungkus handler
api/login.js    POST masuk
api/logout.js   POST keluar
api/me.js       GET peran sesi
api/state.js    GET seluruh data atau perubahan sejak waktu tertentu
api/update.js   GET cek versi repo asli (admin)
api/sync.js     POST sync fork dari repo asli lewat GITHUB_TOKEN (admin)
api/save.js     POST simpan (upsert tiket, riwayat, meta; hapus semua hanya admin)
```

Sinkronisasi: perubahan dikirim ke server setelah jeda singkat dan diambil ulang tiap 45 detik atau saat tab aktif lagi.
Bila dua orang mengubah tiket yang sama, versi terakhir yang tersimpan menang, dan halaman History mencatat semuanya.
