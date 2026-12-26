# Panduan pasang dan fork

Untuk memasang aplikasi sendiri, dari repo ini langsung atau dari fork, dan menjaganya tetap terbaru. Penjelasan aplikasinya ada di [README](../README.md).

- [Fork repo](#fork-repo)
- [Pasang di Vercel dan Neon](#pasang-di-vercel-dan-neon)
- [Variabel lingkungan](#variabel-lingkungan)
- [Setelan awal setelah deploy](#setelan-awal-setelah-deploy)
- [Cadangan otomatis harian](#cadangan-otomatis-harian)
- [Mengambil pembaruan](#mengambil-pembaruan)
- [Yang dikunci di fork](#yang-dikunci-di-fork)
- [Mengubah kode](#mengubah-kode)

## Fork repo

Di GitHub buka repo ini, klik **Fork** > Create fork. Anda mendapat salinan di akun sendiri, lalu lanjutkan ke pemasangan di bawah.

Data dan kata sandi tidak ikut ter-fork. Semuanya ada di Neon dan di Environment Variables Vercel milik Anda.

## Pasang di Vercel dan Neon

1. **Neon**: buat project dan salin connection string (`postgresql://...?sslmode=require`). Tabel dibuat otomatis saat pertama dipakai.
2. **Vercel**: Add New > Project > pilih repo hasil fork. Framework: Other. Biarkan Build Command kosong, Output Directory `public`.
3. Isi empat variabel wajib di [Variabel lingkungan](#variabel-lingkungan) (Settings > Environment Variables).
4. Deploy. Buka situsnya, masuk sebagai Admin.
5. Muat data awal: Settings > People > Names > unggah referensi, lalu impor tiket (menu Import)
   atau pulihkan dari file cadangan yang dibuat di mode browser (Settings > Data > Restore).

Setiap push ke cabang `main` otomatis dideploy oleh Vercel.

Kata sandi gagal 5 kali dari satu alamat dikunci 15 menit. Sesi berlaku 12 jam. Cookie `HttpOnly`, `Secure`, `SameSite=Strict`.

## Variabel lingkungan

Diisi di Vercel: Project > Settings > Environment Variables. Setelah mengubahnya, **Redeploy** supaya terbaca. Contoh isi ada di [`.env.example`](../.env.example).

| Variabel | Wajib | Kegunaan |
|---|---|---|
| `DATABASE_URL` | ya | Connection string Neon |
| `ADMIN_PASSWORD` | ya | Kata sandi Admin |
| `USER_PASSWORD` | ya | Kata sandi User |
| `SESSION_SECRET` | ya | Teks acak minimal 24 karakter, mis. `openssl rand -base64 36` |
| `BLOB_READ_WRITE_TOKEN` | untuk cadangan otomatis | Diisi otomatis oleh Vercel saat Blob store di-Connect |
| `CRON_SECRET` | untuk cadangan otomatis | Teks acak, mis. `openssl rand -base64 32` |
| `BACKUP_KEEP` | tidak | Jumlah cadangan yang disimpan, 1 sampai 60 (bawaan 7) |
| `GITHUB_TOKEN` | untuk tombol Sync di fork | [Cara membuat token](#menyiapkan-github_token) |
| `SYNC_REPO` | tidak | `pemilik/nama-repo` fork Anda, hanya kalau tidak terbaca otomatis |
| `UPSTREAM_REPO` | tidak | Repo asal pembaruan (bawaan `ruswanhidayat/issues`) |

## Setelan awal setelah deploy

- Settings > Tickets > **Ticket links**: isi pola tautan tiket aplikasi utama Anda
  (alamat internal tidak disimpan di repo ini, jadi tiap pemasang mengisinya sendiri).
- Ganti kata sandi dengan mengubah `ADMIN_PASSWORD` / `USER_PASSWORD` di Vercel lalu Redeploy.

## Cadangan otomatis harian

Di mode server, data di Neon dicadangkan otomatis setiap hari sekitar pukul **02.00 WIB** (Vercel Cron `0 19 * * *` UTC, di paket Hobby waktunya bisa meleset sampai satu jam) ke **Vercel Blob** dengan akses private. Isinya sama dengan file **Download backup** (hanya kode petugas, tanpa nama asli), jadi bisa dipulihkan dengan cara yang sama.

Urutannya simpan dulu, baru hapus: file baru disimpan, dibaca ulang dan dicocokkan isinya, setelah itu cadangan lama di luar **7 cadangan terakhir** dihapus (ubah lewat `BACKUP_KEEP`). Kalau ada langkah yang gagal, cadangan lama tidak disentuh dan Settings menampilkan pesan gagalnya.

Di Settings > Data > Backup and restore (Admin) ada daftar cadangan otomatis dengan tombol **Download**, **Restore** (klik dua kali), **Back up now**, dan status cadangan terakhir.

Pengaturan di Vercel (sekali saja):

1. Project > **Storage** > **Create** > **Blob**. Pilih akses **Private**, beri nama, lalu **Connect** ke project ini (centang Production). Vercel otomatis menambah `BLOB_READ_WRITE_TOKEN`.
2. Project > **Settings** > **Environment Variables** > tambah `CRON_SECRET` berisi teks acak (mis. `openssl rand -base64 32`), environment Production.
3. **Redeploy** supaya variabel terbaca. Jadwal terdaftar otomatis dari `vercel.json` (cek di Settings > **Cron Jobs**).
4. Uji: masuk sebagai Admin > Settings > Data > **Back up now**.

## Mengambil pembaruan

Pembaruan hanya mengubah kode, bukan data di Neon. Bila perlu, unduh cadangan dulu dari Settings > Data.

Admin otomatis mengecek versi repo asli saat masuk. Kalau ada versi yang lebih baru, muncul titik oranye di menu Settings (di HP juga ada **Update available** di menu), dan kartu **App version** (Settings > Data) menampilkan catatan tiap versi di antara yang terpasang dan yang terbaru. Pengecekan dilakukan server (bukan browser), jadi repo asli harus **public**.

Ada tiga cara mengambilnya:

| Cara | Butuh token | Halaman dimuat ulang otomatis |
|---|---|---|
| Tombol **Sync from the main app** di aplikasi | ya | ya |
| **Sync fork** di GitHub | tidak | tidak |
| Terminal | tidak | tidak |

### Lewat aplikasi

Tombol **Sync from the main app** menggabungkan repo asli ke cabang `main` fork Anda, lalu Vercel deploy ulang otomatis (sekitar 1 sampai 2 menit).
Biarkan halaman terbuka: aplikasi memantau `/version.json` di situs Anda, lalu menyegarkan cache halaman dan memuat ulang sendiri begitu versi baru aktif.
Kalau ada isian yang belum disimpan, muat ulang menunggu sampai isian itu selesai. Data di browser tidak dihapus. Kalau setelah 10 menit belum aktif, muncul pesan untuk mengecek Deployments di Vercel.

Tanpa `GITHUB_TOKEN`, aplikasi tetap menampilkan **Update available** beserta tombol ke repo GitHub Anda untuk sync manual.

### Menyiapkan GITHUB_TOKEN

Tombol Sync butuh token GitHub milik Anda sendiri. Token dibuat sekali:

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
- Repo utama tidak butuh token.

### Lewat GitHub

Buka fork Anda > **Sync fork** > **Update branch**. Bila ada konflik, selesaikan dulu. Vercel akan deploy ulang otomatis, lalu muat ulang halaman aplikasi.

### Lewat terminal

```
git remote add upstream https://github.com/ruswanhidayat/issues.git   # sekali saja
git fetch upstream
git merge upstream/main
git push origin main
```

## Yang dikunci di fork

Sakelar **Quarter follows the parent target** (Settings > IKU) hanya bisa diubah di aplikasi utama. Di fork sakelarnya terkunci dan mengikuti bawaan aplikasi, yang hanya berubah lewat pembaruan. Server juga mengabaikan nilai lain saat fork menyimpan atau memulihkan data. Aturan hitungnya ada di [Panduan fitur](panduan-fitur.md#tiket-masuk-triwulan-mana).

Pengaturan lain, termasuk target triwulan dan rumus Work Package, tetap bisa diatur sendiri.

## Mengubah kode

Sumber ada di `src/`. Setelah mengubahnya jalankan `node build.js`. File hasil build ikut di-commit supaya Vercel tidak perlu build.
Jangan mengubah `public/index.html`, `public/version.json`, atau `CHANGELOG.md` langsung: ketiganya dibuat oleh `build.js`, jadi perubahan manual akan tertimpa dan bisa bentrok saat sinkron. Cara menaikkan versi ada di [Riwayat versi](../CHANGELOG.md).

```
api/_lib.js     sesi, akses Neon, pembungkus handler
api/login.js    POST masuk
api/logout.js   POST keluar
api/me.js       GET peran sesi
api/state.js    GET seluruh data atau perubahan sejak waktu tertentu
api/backup.js   GET dan POST cadangan otomatis ke Vercel Blob (jadwal Vercel Cron atau admin)
api/update.js   GET cek versi repo asli (admin)
api/sync.js     POST sync fork dari repo asli lewat GITHUB_TOKEN (admin)
api/save.js     POST simpan tiket, riwayat, meta, dan setelan awal (admin)
```

Sinkronisasi: perubahan dikirim ke server setelah jeda singkat dan diambil ulang tiap 45 detik atau saat tab aktif lagi.
Bila dua orang mengubah tiket yang sama, versi terakhir yang tersimpan menang, dan halaman History mencatat semuanya.
