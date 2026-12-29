# Ticket Ops

Pemantauan beban kerja tiket (jatuh tempo, Workload) dan IKU (Assignment, Performance).
Berdiri sendiri, tidak terhubung ke aplikasi tiket utama. Data dimasukkan manual atau lewat impor CSV.
Tampilan aplikasi berbahasa Inggris, dokumentasinya berbahasa Indonesia.

## Dokumentasi

| Dokumen | Isi |
|---|---|
| README ini | Informasi umum: privasi data, mode, menu, dan peran |
| [Panduan fitur](docs/panduan-fitur.md) | Cara kerja tiap menu, tampilan di HP, status tiket, aturan hitung, dan impor CSV |
| [Panduan pasang dan fork](docs/panduan-fork.md) | Pasang di Vercel dan Neon, variabel lingkungan, `GITHUB_TOKEN`, cadangan otomatis, Sync fork, dan mengubah kode |
| [Riwayat versi](CHANGELOG.md) | Perubahan di setiap versi dan aturan penomorannya |

## Privasi data petugas

- Di server (Neon) petugas hanya berupa **kode** (P01, P02, ...). Tidak ada nama asli di database.
- Nama asli hanya ada di **tabel referensi** yang disimpan di browser (IndexedDB) dan dimuat lewat
  Settings > People > Names (CSV: `kode,nama`; kolom `alias`, `level`, dan `kapasitas` opsional).
- Jangan pernah commit file referensi atau file cadangan ke repo ini (sudah ada di `.gitignore`).
- Judul tiket dan alasan perubahan adalah teks bebas dan ikut tersimpan di server. Jangan menulis nama orang di sana.

## Mode

- **Mode server** (di Vercel): login Admin dan User, data tersimpan di Neon, banyak perangkat.
- **Mode browser**: buka `public/index.html` langsung dari file. Tanpa login, data hanya di browser itu.
  Aplikasi memilih mode otomatis: kalau `/api/me` menjawab, mode server dipakai.

## Menu

Penjelasan rinci tiap menu ada di [Panduan fitur](docs/panduan-fitur.md).

| Menu | Isi |
|---|---|
| **Dashboard** | Ringkasan pekerjaan yang belum selesai dibanding minggu lalu, capaian unit, beban kerja, dan Need Attention |
| **Workload** | Beban per personil per hari dan rekomendasi PIC untuk pekerjaan baru |
| **Issues** | Daftar tiket dengan filter, detail tiket, dan progress proyek (jumlah selesai, penandaan IKU, dan bagan tiket) |
| **History** | Riwayat perubahan tiket, status External, dan kapasitas |
| **Report** | Realisasi pekerjaan dalam angka dan grafik, bisa diunduh sebagai PDF |
| **Import** (Admin, desktop saja) | Impor CSV dengan pratinjau per baris dan ekspor CSV |
| **Settings** (Admin) | Empat tab: People, Tickets, Data (cadangan, log impor, versi aplikasi), dan IKU |
| **Assignment** (Admin) | Target organisasi, penandaan tahap Work Package, dan Tahun IKU tiket |
| **Performance** | Capaian IKU per triwulan dan setahun penuh (unit, organisasi, personil) |

Saat pertama kali masuk, aplikasi menampilkan tur singkat. Di desktop, tiap halaman juga punya panduan langkah demi langkah lewat tombol **Guide**.

Detail business process (BP), berupa Gantt dan kalender, dibuka dari Dashboard. "Desktop" di dokumentasi ini berarti lebar layar di atas 1320 px.

## Peran

| | Admin | User |
|---|---|---|
| Melihat Dashboard, Workload, Issues, History, Report, Performance, Detail BP, dan ekspor CSV | ya | ya |
| Tambah, edit, batalkan/tolak (Not Proceeded), hapus tiket, tandai selesai, impor CSV, halaman Import | ya | tidak |
| Settings, Assignment, hapus atau pulihkan data | ya | tidak |
| Cek pembaruan dan Sync fork | ya | tidak |

User hanya bisa melihat. Semua perubahan data (tiket, master data, penandaan, hapus/pulihkan) hanya untuk Admin:
tombol dan isian ubahnya dinonaktifkan untuk User (detail tiket tetap bisa dibuka untuk dilihat), dan server menolak permintaan simpan dari akun User (403).
Menu Import, Settings, dan Assignment juga tidak tampil untuk User.
