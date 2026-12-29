# Riwayat versi

<!-- Dibuat otomatis oleh build.js dari version.json. Jangan diubah langsung. -->

Versi terbaru: **rel.20261229.4**. Versi yang terpasang tampil di halaman masuk, di header (di HP: di bagian bawah menu), dan di Settings > Data > App version. Cara mengambil versi baru ada di [Panduan pasang dan fork](docs/panduan-fork.md#mengambil-pembaruan).

## Aturan versi

Versi berbentuk tanggal rilis, `rel.YYYYMMDD`. Rilis kedua dan seterusnya di hari yang sama memakai akhiran, misalnya `rel.20261208.2`.

Untuk membuat rilis baru:

1. Jalankan `node build.js --release`. Versi diisi tanggal hari ini, dan entri kosong ditambahkan di `releases` paling atas `version.json`.
2. Isi `notes` di entri itu dengan catatan singkat. Kolom `notes` di luar `releases` diisi otomatis.
3. Jalankan `node build.js` lagi, lalu commit semua file yang berubah.

Catatan yang sama tampil di file ini dan di kartu App version.

## Daftar versi

Versi tanpa catatan tidak ditulis di sini. Catatan sebelum rel.20261208 digabung ke versi itu.

### rel.20261229.4

29 Desember 2026

- Issues: the diagram icon now opens the progress of the whole project in one place: how many tickets are completed, the IKU marking, and the ticket structure. It also works on phones, from View progress in the ticket details.
- Issues: in the project progress, Admins can fill in IKU marking directly: Unit or Organization, Planning, Handover, Testing, Survey or Deploy, and IKU year. What still needs marking is orange. It is the same data as in Assignment.
- Issues: the ticket structure is now compact and shows every ticket, no longer only the first 40. Select a row to see its child tickets, or show only tickets that are not completed or overdue.

### rel.20261229.3

29 Desember 2026

- Report: the Completion chart is 25% taller. Its title and legend now stay in place when the Monthly, Weekly, and Daily buttons appear. The PDF has not changed.

### rel.20261229.2

29 Desember 2026

- Report: Completion can now also be shown by week or by day. Set Range to 3 months, then select Weekly or Daily in the Completion card. Daily shows one month at a time. The bars, colors, and links to Issues work the same way as in Monthly, and the PDF stays monthly.

### rel.20261229

29 Desember 2026

- Settings IKU: the switch Quarter follows the parent target is no longer locked on forks. Every app, including forks, chooses it per IKU year and keeps its own choice when saving or restoring a backup. The default stays off (each ticket's own End date).

### rel.20261228.2

28 Desember 2026

- Issues: all filters are now in one Filter button, which opens a card over the list, so the list has more room. The filters take effect when you select Apply.
- Issues: active filters are listed below the search box, where you can remove them one by one or all at once. This includes filters set by links from Report, Dashboard, and Workload.
- Links from Dashboard now clear a filter left over from Report, so the list matches the number you selected.

### rel.20261228

28 Desember 2026

- Issues: the new Completed button shows tickets completed on a date or between two dates. Fill in the first date and the second follows, so one day needs only one entry. It works together with the other filters and Export CSV. On phones it is in Filter.

### rel.20261226.8

26 Desember 2026

- Report: gridlines in Completion and Backlog are now 20 apart when the highest value is up to 200, 50 apart up to 500, and 100 apart above that, with at most 10 lines. The top line is the first one at or above the highest value.

### rel.20261226.7

26 Desember 2026

- Report: the top line in Completion and Backlog now follows the highest value, so the bars fill the chart. A highest value of 194 gives a top line of 200, and 230 gives 300. The PDF uses the same scale.

### rel.20261226.6

26 Desember 2026

- Ticket numbers outside Issues now open the ticket in Issues instead of going straight to the main app. The browser's back button returns to the page you came from.
- Links to the main app are now only in Issues: on the ticket numbers in the list and at the top of the ticket details panel.

### rel.20261226.5

26 Desember 2026

- Documentation: the README and guides now cover how the app works on phones and the step by step guide on each page. The app itself has not changed.

### rel.20261226.4

26 Desember 2026

- Every page now has its own step by step guide on desktop, in the same style as Settings: Dashboard, BP details, Workload, Issues, History, Report, Import, Assignment, and Performance.
- The guide is offered the first time you open a page. Closing the offer hides it on every page, and the Guide button always opens it again.
- Assignment is explained in three steps, and Performance shows how the unit result is made with your own numbers.

### rel.20261226.3

26 Desember 2026

- Settings now has a step by step guide for each tab, on desktop. It is offered the first time you open a tab, and the Guide button opens it again.
- The guide highlights one part at a time and opens the edit panel as an example. It does not change your data.

### rel.20261226.2

26 Desember 2026

- Phone menu: the bottom part is tidier. Your account and Sign out come first, with the data date, app version and Take the tour on one small line below.

### rel.20261226

26 Desember 2026

- On phones, the back button or back gesture now closes what is open first: a list, then the panel, menu or filter. With nothing open it goes back a page as before.

### rel.20261225.36

25 Desember 2026

- Phone menu: the app version is now shown at the bottom, with a link when an update is available.
- On phones, tapping outside an open list now only closes the list. The panel behind it stays open and nothing else is tapped.
- Issues filter on phones: new Sort by and Order, with the same columns as the table on desktop. Reset puts the newest ID first again.

### rel.20261225.35

25 Desember 2026

- Edit ticket on phones: the completion date and the Mark completed button now have the same width as the other fields.
- Settings on phones: business processes of a person and allowed parents of a ticket type are now picked from a list, without the keyboard. The list stays open so you can pick several, and picked items have a check mark. On desktop you can still type to search.

### rel.20261225.34

25 Desember 2026

- On phones, the edit panels in Settings and Assignment now fill the whole screen, without a strip of the list showing at the bottom.
- On phones, the Back button is now at the bottom of every full-screen panel, next to Save where there is one, and stays above the keyboard.

### rel.20261225.33

25 Desember 2026

- Phone layout fixes. Page titles are no longer cut off, target badges and the People table in Performance stay inside their cards, and dates in the Workload filter show the full year.
- Issues, History and Assignment on phones: ticket numbers, dates and business processes stay on one line, and longer names wrap instead of being cut off.
- Settings on phones: the fields for adding a person or a holiday are full width again, and labels no longer overlap the target boxes.
- Small links and close buttons are easier to tap, and iPhone no longer zooms in when you tap a field.

### rel.20261225.32

25 Desember 2026

- A short tour now appears the first time you sign in on a browser. It points out the main menus for your role and can be skipped.
- Open the tour again with the ? button at the top, or Take the tour in the menu on a phone.
- On a phone, scrolling the main menu no longer closes it.

### rel.20261225.31

25 Desember 2026

- Documentation: the README, feature guide, and fork guide now match the current app, including the English pages, the four Settings tabs, how quarters and the unit result are counted, and what is locked on forks. The app itself has not changed.

### rel.20261225.30

25 Desember 2026

- Settings: external people and business processes now carry the same ex badge as in Issues, next to the name, so every row has the same height. A scheduled change shows as an outlined badge with its date.
- Capacity follows the level: Manager 25, Lead Specialist 6, Specialist 4, Staff 2. It is filled in when a person is added or their level changes, and can still be edited.
- Main app only: everyone's capacity is matched to their level once. The old values are kept in History.

### rel.20261225.29

25 Desember 2026

- An IKU year now turns inactive by itself on 1 January of the next year. You can turn it back on in Settings, IKU.
- Tickets and results of an inactive year stay as they are, and unfinished marking can still be completed in Assignment.

### rel.20261225.28

25 Desember 2026

- Settings is now in plain English and split into People, Tickets, Data, and IKU.
- People, business processes, and ticket types are short lists. Select a row to edit it in a side panel, including the external status and its date.

### rel.20261225.27

25 Desember 2026

- Settings, IKU tab is now in plain English. Each setting says what changes when you edit it, with short examples for the harder ones.
- The example result now shows the correct weight and points for stages inside a group. Real scores were not affected.

### rel.20261225.26

25 Desember 2026

- In Performance, a person without tickets in the selected period now shows where their tickets are, for example "No tickets yet · 1 due in Q2".

### rel.20261225.25

25 Desember 2026

- The year filter in Assignment and Settings now reads IKU 2026, IKU 2027, the same as in Performance.

### rel.20261225.24

25 Desember 2026

- Assignment is now in short English, in the same style as the other pages.
- Organization targets and Work Packages are both sorted by Work Package number, so the two lists follow the same order.
- The marking panel opens only when a Work Package is selected, so the list uses the full width, and it stays in view while you scroll.

### rel.20261225.23

25 Desember 2026

- Import: after a successful import the page is ready for the next file right away. The summary of the last import stays at the top, including rows left out because of problems in the file. If a row fails to save, the file and its preview stay open so you can try again.
- Import is now in English with a shorter layout. Columns are matched automatically and stay folded unless a required one is missing, and the Import button is at the top of the preview. How files are read and matched has not changed.

### rel.20261225.22

25 Desember 2026

- Performance: How it is counted now fills the card in two columns on wide screens.

### rel.20261225.21

25 Desember 2026

- Performance: the People table is split into Staff, Specialist and Lead Specialist. Only one group is open at a time, and each group always shows its number of people and averages.
- Performance, Assignment and Settings IKU now open on the current calendar year. Other years can still be selected, and the rule that sets the IKU year of a ticket has not changed.

### rel.20261225.20

25 Desember 2026

- The sign-in page and its messages are now in English. Signing in works as before.

### rel.20261225.19

25 Desember 2026

- Performance: the main Unit and Organization result now has a progress bar with a marker at the target. A quarter that has not started uses a gray bar, and a period without data has no bar. Quarter only has no target marker, because targets apply to the cumulative result.
- Performance opens on Cumulative instead of Quarter only. Ticket dates outside the selected year now show the year.

### rel.20261225.18

25 Desember 2026

- Performance is now in English with a new layout: cards for Q1 to Q4 and Full year (the same as cumulative Q4), the unit by level, and a People table with Q1 to Q4 and Full year for each person. Select a person to see their tickets and scores.
- A quarter that has not started shows Not started and the result so far, without a target status. A quarter with no organization Work Packages shows No data instead of 0%.
- The active rules are under How it is counted at the bottom of the page. The calculation has not changed.

### rel.20261225.17

25 Desember 2026

- Settings IKU: the switch Quarter follows parent target is locked on forks. A fork always uses the app default (End date of each ticket) and only changes it through Sync fork. The server also ignores this setting when a fork saves or restores data, and a value a fork saved earlier is no longer used.
- On the main app the switch works as before.

### rel.20261225.16

25 Desember 2026

- Settings IKU: new switch Quarter follows parent target, per IKU year. On: Staff and Specialist tickets count in the quarter of their Work Package or Hotfix End date, so one activity is counted at the same time. Off (default): every ticket counts in the quarter of its own End date, also for Specialists. Ticket scores do not change, and switching recalculates the whole IKU year.
- Performance and Settings explanations follow the active rule.

### rel.20261225.15

25 Desember 2026

- Performance: Quarter only and Cumulative now both pick tickets by End date. Q1 also holds End dates before 1 January of the IKU year (recorded early), Q4 also holds End dates after 31 December, and Cumulative is Q1 through the selected quarter, so in Q1 both numbers are the same. Start date and record date no longer decide the quarter. Past quarters are recalculated.
- Explanations on the Performance cards and in Settings IKU follow the new rule.

### rel.20261225.14

25 Desember 2026

- Performance, rule 3: the number of Staff and Specialists only counts people who have tickets in the period, the same people used for each level's average. A level with no tickets no longer pulls the unit down as 0%, and if nobody has tickets yet the unit shows No data instead of 0%. Past quarters are recalculated with this rule.
- Settings IKU and the Performance level table explain the new count, and the table shows how many people of the level have tickets.

### rel.20261225.13

25 Desember 2026

- External status of people and business processes now has a start date. Checking or unchecking External sets it to today, and the date can be changed under the checkbox (people) or the name (business process), or cleared to apply from the start. Each change is listed in History.
- Report, Performance, Dashboard and Issues count each ticket by the External status on its completion or Not Proceeded date, or today if it is still open. Past quarters stay the same when someone moves. Existing External marks without a date still apply from the start.

### rel.20261225.12

25 Desember 2026

- Monthly charts in Report have a new info box: a title and one line per item, with the same colors as the legend. Hover on desktop, or tap on a touch screen and then tap a number to open those tickets in Issues.
- Monthly rate shows how Same month is counted: Recorded, Completed same month and Not proceeded.

### rel.20261225.11

25 Desember 2026

- Monthly rate: lines are also rounded at sharp bends in the same direction, and stay straight when the slope is similar.
- Backlog uses the same legend style as Completion.

### rel.20261225.10

25 Desember 2026

- Monthly rate: lines are straight between months and only rounded where the trend turns.

### rel.20261225.9

25 Desember 2026

- Report and its PDF are now in English, with shorter texts.
- New Completion chart: Recorded, Completed and Not Proceeded per month, split by the month the ticket was recorded (this month, M-1, M-2, M-3 or earlier).
- New Monthly rate chart: Same month as bars and On-time rate as a line on one scale, with last year as an option.
- New Backlog chart: tickets still open at the end of each month, with the same split.
- Click a block to open exactly those tickets in Issues.

### rel.20261225.8

25 Desember 2026

- History is now in English, including field names, automatic values and automatic reasons of older entries. Reasons typed by people stay as written.
- The filter label All processes is now All business processes.
- On smaller desktop screens the Issues filters are more compact while a ticket panel is open, so labels are not cut off.

### rel.20261225.7

25 Desember 2026

- Issues, the ticket chain and BP details are now in English, with shorter texts and English month names.
- Issues filter: the switches are now called Needs IKU year and Hide ex, matching what they do.
- Issues filters stay on one row while a ticket panel is open. On medium screens the table hides a few columns so the rest stays readable.
- Overdue status in the Issues table is shorter (Overdue 12d, counted in workdays).

### rel.20261225.6

25 Desember 2026

- Workload: the load table fills the card again, with full names and day boxes sharing the remaining width. Boxes with 0 tickets no longer show hover info.

### rel.20261225.5

25 Desember 2026

- Workload: day boxes are narrower on desktop, the hover info is smaller and shows tickets and capacity used side by side, and the Average column is hidden on phones so the boxes are wider.

### rel.20261225.4

25 Desember 2026

- Workload: the load table is now a heatmap. Hover or tap a box to see the ticket count and percent of capacity, then click the count to open those tickets in Issues.
- Workload: people in Days to avoid now have their own avatar color, and their name shows on hover or tap.

### rel.20261225.3

25 Desember 2026

- Workload: text, dates, and tooltips are now in English, with shorter explanations.

### rel.20261225.2

25 Desember 2026

- Dashboard: the Recent activity card is removed, and Open work by business process uses the full space again.
- Header and mobile menu: text, dates, and tooltips are now in English.

### rel.20261225

25 Desember 2026

- Dashboard: text is now in English with shorter explanations. Number cards compare with last week, Overdue is red, a Recent activity card is added, the business process chart is smaller, dark areas are lighter, and numbers are bolder.

### rel.20261224

24 Desember 2026

- Dashboard: animasi air di busur Capaian unit diganti: muka air yang meliuk mengalir pelan dari nol ke titik realisasi, diam beberapa detik di ujung, lalu mengulang dari awal. Busurnya sedikit lebih tebal.

### rel.20261223.10

23 Desember 2026

- Dashboard: busur Capaian unit langsung tampil di angka realisasi, dan isiannya punya gelombang air yang terus mengalir dari nol ke titik realisasi.

### rel.20261223.9

23 Desember 2026

- Report: Sebaran per business process, Waktu penyelesaian, dan ring Status tiket kini memakai gaya blok bersudut bulat yang sama dengan Penyelesaian per bulan, juga di PDF. Ukuran blok tetap sebanding dengan angkanya, jumlah tiket tertulis di blok Sebaran yang cukup lebar, dan batang Rencana diarsir.

### rel.20261223.8

23 Desember 2026

- Report: batang grafik Penyelesaian per bulan kini berupa blok bersudut bulat dengan celah kecil, dan Outstanding diarsir. Tinggi blok tetap sebanding dengan angkanya; hanya blok yang nyaris tidak terlihat ditebalkan sedikit tanpa mengubah total batang. Tampilan yang sama dipakai di PDF.

### rel.20261223.7

23 Desember 2026

- Dashboard: ring Capaian unit diganti busur setengah lingkaran yang lebih besar: angka realisasi di tengah, selisih ke target di bawahnya (Gap to Target atau Exceeded by, dalam pp), penanda target triwulan di luar busur, dan animasi isian mengalir dari nol ke realisasi. Baris Beban kerja menyesuaikan tinggi kartunya.

### rel.20261223.6

23 Desember 2026

- Settings IKU: penjelasan Tahun IKU diringkas dan disesuaikan. Tahun IKU yang diisi manual tidak ikut berubah saat End date berubah.

### rel.20261223.5

23 Desember 2026

- Dokumentasi: README dipisah jadi informasi umum, panduan fitur, panduan pasang dan fork, dan riwayat versi. Isinya disesuaikan dengan perilaku aplikasi terbaru. Tidak ada perubahan di aplikasi.

### rel.20261223.4

23 Desember 2026

- Settings: kartu Update tersedia hanya menampilkan catatan versi di antara yang terpasang dan yang terbaru, dikelompokkan per versi.

### rel.20261223.3

23 Desember 2026

- Settings: setelah Sync dari repo asli, halaman menunggu deploy selesai lalu memuat ulang sendiri ke versi baru, tanpa refresh manual. Berlaku mulai update berikutnya setelah versi ini terpasang.

### rel.20261223.2

23 Desember 2026

- Assignment: warna badge dibedakan: Unit biru abu-abu, Otomatis hijau, Manual ungu, Tidak diukur abu-abu.

### rel.20261223

23 Desember 2026

- Assignment: badge diseragamkan (Manual, On Time, Late, nilai Perencanaan dalam persen). Survei bernilai hanya untuk target organisasi, target unit cukup checklist Berhasil deploy (100% atau 0% di rumus).

### rel.20261222.6

22 Desember 2026

- Assignment: hitungan dan nilai Perencanaan tidak lagi menghitung User Requirement yang Not Proceeded, sama dengan Performance.

### rel.20261222.5

22 Desember 2026

- Assignment: tanggal selesai tiket User Requirement (dari Issues) tampil di bawah Tanggal realisasi pada Perencanaan, sebagai info saja.

### rel.20261222.4

22 Desember 2026

- Report: grafik Penyelesaian per bulan kembali menampilkan semua bulan, tingginya disamakan dengan Completion rate per bulan, dan kalimat ringkasannya dipersingkat. Penjelasan istilah pindah ke hover legenda (PDF tetap menuliskannya).

### rel.20261222.3

22 Desember 2026

- Report: grafik Penyelesaian per bulan kini memakai bar di bawah sumbu untuk Outstanding dan Cumulative Outstanding (berdampingan, angka tanpa minus), tanpa garis. Angka di bagian batang yang tipis muncul saat hover, tooltip merinci Not Proceeded dan Cumulative Outstanding per bulan asal tiket, bulan kosong sebelum data pertama disembunyikan, dan PDF mendapat tabel angka.

### rel.20261222.2

22 Desember 2026

- Report: grafik Penyelesaian per bulan jadi tiga batang (Recorded; Completed Within Period + Completed Beyond Period + Not Proceeded; Outstanding) dan garis Cumulative Outstanding tanpa label (angka saat hover dan di kalimat ringkasan). Istilah Inggris seragam di legenda, tooltip, ringkasan, dan PDF.

### rel.20261222

22 Desember 2026

- Report: grafik Penyelesaian per bulan diganti jadi dua batang bertumpuk (Recorded: tuntas dan outstanding bulan itu; tiket keluar: Same-Month Completion, Completed tiket bulan sebelumnya, Not Proceeded) dan garis Outstanding akumulatif. Tiap bagian bisa diklik, kalimat ringkasan dan PDF ikut menyesuaikan.

### rel.20261221.8

21 Desember 2026

- Not Proceeded punya tanggal keputusan seperti tanggal selesai: diisi saat membatalkan tiket di Issues (bawaan hari ini), bisa diubah lewat tombol Ubah tanggal, dan anak yang ikut dibatalkan ikut berubah. Impor ulang dengan kolom Status Not Proceeded memperbarui tanggal itu dari kolom Resolved. Perubahan tercatat di History.

### rel.20261221.7

21 Desember 2026

- Report: grafik Penyelesaian per bulan kini punya garis Outstanding (sisa tiket belum selesai di akhir bulan, tidak termasuk Not Proceeded) dan garis putus-putus Not Proceeded per bulan, ikut di PDF. Titiknya bisa diklik untuk membuka daftar tiket, dan kalimat ringkasan menyebut keduanya.

### rel.20261221.6

21 Desember 2026

- Master KPI: penjelasan Rumus 1 ditulis ulang (aturan dasar, pengecualian specialist pada Hotfix dalam poin, dan contoh perhitungan langkah demi langkah).

### rel.20261221.5

21 Desember 2026

- Bawaan aplikasi diambil dari instance master: tipe tiket dan aturannya (termasuk aturan PIC untuk impor) serta hari libur 2026 dan 2027. Ikut ke fork lewat Sync fork. Tahun libur yang belum ada di data sebuah instance diisi otomatis dari bawaan, tahun yang sudah diisi tidak disentuh. Reset ke setelan awal kini juga mengembalikan hari libur.

### rel.20261221.4

21 Desember 2026

- Settings: tombol Jadikan setelan awal (kartu Reset ke setelan awal) menyimpan tipe tiket dan aturannya (termasuk aturan PIC untuk impor) serta hari libur yang sekarang sebagai default. Reset ke setelan awal dan hapus Tipe tiket memakai pengaturan itu, bukan bawaan aplikasi. Tombol Kembali ke bawaan aplikasi membatalkannya.

### rel.20261221.3

21 Desember 2026

- Capaian specialist untuk Hotfix: pemegang tiket anak dinilai (skor Hotfix + skor tiketnya) ÷ 2, pemegang Hotfix dinilai rata-rata nilai pasangan itu dari semua anaknya (skor Hotfix sendiri kalau tanpa anak). Staff tetap dinilai per tiket.

### rel.20261221.2

21 Desember 2026

- Status baru Due Today (end date hari ini, badge merah muda) agar tidak tertukar dengan Due Soon. Due Soon kini hanya untuk tiket yang jatuh tempo setelah hari ini. Ada di filter Issues, urutan status, legenda rantai, dan dihitung sebagai Active di Report dan PDF.

### rel.20261221

21 Desember 2026

- Settings: Log impor dipaging 10 baris per halaman. Kartu Data contoh dan Reset ke setelan awal dipindah ke kolom kanan di bawah Hapus data per jenis.

### rel.20261216.2

16 Desember 2026

- Issues: switch Tahun IKU dan Eksternal kembali sebaris (label, switch, tooltip) dengan label pendek.

### rel.20261216

16 Desember 2026

- Issues: switch filter diringkas jadi Tahun IKU dan Eksternal (penjelasan di tooltip) dan ditumpuk dua baris, sehingga tombol Reset filter tetap sebaris saat panel tiket terbuka.

### rel.20261215.4

15 Desember 2026

- Impor data tidak lengkap (untuk statistik): sakelar di Settings > Aturan pemantauan. Saat aktif, tiket baru tanpa Mulai, End date, BP, atau PIC tetap bisa diimpor (Mulai dari tanggal rekam, PIC jadi Tidak diketahui). Tiket selesai tanpa End date berstatus Completed (tanpa End date) dan tidak ikut On-Time Rate maupun Average Delay. Filter Data tidak lengkap di Issues.

### rel.20261215.3

15 Desember 2026

- PDF Report: ukuran halaman 16:9 untuk presentasi. Cover dirampingkan: tanpa tulisan Ticket Ops, Realisasi pekerjaan, dan daftar isi.

### rel.20261215.2

15 Desember 2026

- Report: tombol Tampilkan untuk memilih bagian yang tampil (checklist, disimpan di browser), kartu angka selalu tampil. PDF baru (A4 lanskap) dengan halaman cover Issues Report (periode, Data per, daftar isi), kartu angka satu halaman, lalu satu halaman per grafik, performa, dan waktu penyelesaian. Sebaran per BP dan tabel performa per BP dan personil memuat semua data, bersambung ke halaman berikutnya bila perlu.

### rel.20261215

15 Desember 2026

- Cadangan otomatis harian (sekitar 02.00 WIB) ke Vercel Blob private: simpan, periksa, baru hapus yang lama (7 terakhir disimpan). Daftar cadangan dengan Unduh, Pulihkan, dan Cadangkan sekarang di Settings.

### rel.20261214.4

14 Desember 2026

- Report: waktu penyelesaian (mulai sampai selesai dan rekam sampai selesai) tidak lagi bernilai minus. Tiket yang selesai sebelum tanggal mulai atau rekam dihitung 0 Hari Kerja, termasuk di rata-rata, grafik, dan PDF.

### rel.20261214.3

14 Desember 2026

- Report bisa dibuka di mobile dan tablet (menu Report di menu mobile). Filter, kartu angka, dan grafik menyesuaikan lebar layar, tabel performa tampil sebagai kartu per baris, dan PDF juga bisa diunduh dari layar kecil.

### rel.20261214.2

14 Desember 2026

- Header: di lebar 700 sampai 1320 px tampilan logo dan tombol info halaman disamakan dengan mobile (logo di atas, info sejajar judul), dan tombol info kembali bisa diklik.

### rel.20261214

14 Desember 2026

- Header: di lebar 700 sampai 1320 px tombol info halaman sejajar di kiri logo, tidak lagi menumpuk di bawahnya.

### rel.20261213

13 Desember 2026

- Dashboard: tata letak bento yang benar-benar responsif (satu grid, area ditata ulang per lebar layar, tanpa kunci tinggi dan tanpa gulir di dalam kartu). Treemap dihitung dari ukuran kartu, ukuran huruf menyesuaikan kotak (minimal 10px) dan tinggi treemap bertambah bila BP banyak. Beban kerja menampilkan baris sebanyak yang muat, Need Attention memakai badge Lainnya.
- Header: tidak lagi bertabrakan di lebar 1321 sampai 1860 px (tombol dan penanda dirapatkan bertahap), tinggi header tablet dan layar sempit dikurangi.

### rel.20261211.3

11 Desember 2026

- Import: baris yang tidak diproses dan yang perlu dilengkapi juga lewat toast (10 detik), kotak di atas halaman dihapus. Titik ganda di pesan error diperbaiki.

### rel.20261211.2

11 Desember 2026

- Import: aturan PIC per tipe tidak lagi mati diam-diam setelah Pilih file lain atau impor selesai (sebelumnya kembali membaca kolom Assignee).

### rel.20261211

11 Desember 2026

- Muat nama (akun User) juga menyimpan kolom alias di browser itu (lokal saja).

### rel.20261210.6

10 Desember 2026

- Rantai tiket: lebar jendela mengikuti lebar diagram (jarak antarkolom dirapatkan) dan diagram rata tengah. Legenda dipaksa satu baris dan lebar jendela minimal selebar legenda.

### rel.20261210.4

10 Desember 2026

- Tahun IKU yang diatur manual atau Tidak diukur tidak lagi tertimpa saat End date berubah (edit maupun impor). Hanya yang hasil otomatis atau masih kosong yang dihitung ulang.

### rel.20261210.3

10 Desember 2026

- Akun User: tombol Muat nama di header (dan di menu mobile) untuk memuat nama petugas dari CSV kode dan nama, disimpan di browser itu saja.

### rel.20261210.2

10 Desember 2026

- Header: penanda Data per (waktu impor terakhir yang menambah atau memperbarui tiket) di kiri pill user, di menu mobile, dan di PDF Report.

### rel.20261210

10 Desember 2026

- Report: tiga batang bulanan (Recorded, Completed, Same-Month Completion) dan grafik/tabel bisa diklik untuk membuka daftar tiketnya di Issues.

### rel.20261209.16

9 Desember 2026

- Capaian: baris Total tiket di tabel per personil Specialist, Staff, dan Lead Specialist.

### rel.20261209.15

9 Desember 2026

- Report: card Waktu penyelesaian menampilkan total tiket yang terhitung.

### rel.20261209.14

9 Desember 2026

- Import: hasil impor dan pesan CSV kosong memakai toast seperti halaman lain, kotak detail hanya muncul untuk baris bermasalah dan yang perlu dilengkapi.

### rel.20261209.13

9 Desember 2026

- Import: kotak PIC di Cocokkan kolom menampilkan (ikut aturan tipe tiket) saat aturan PIC aktif, tidak lagi menampilkan tebakan kolom Assignee.

### rel.20261209.12

9 Desember 2026

- Import: Resolution Unresolved dikenali sebagai belum selesai.

### rel.20261209.11

9 Desember 2026

- Settings: card Tipe tiket dan aturan induk digabung dengan Aturan PIC untuk impor jadi satu tabel dengan dua bagian judul (Aturan tiket, Aturan PIC untuk impor).

### rel.20261209.10

9 Desember 2026

- Import: kolom Resolution menentukan status akhir (Done jadi selesai, Won't Do, Rejected, Reject, Cancel jadi Not Proceeded) dengan kolom Status akhir di pratinjau.

### rel.20261209.5

9 Desember 2026

- Import: PIC mengikuti aturan tipe tiket (Settings > Aturan PIC untuk impor). Alias kode pengguna (JIRAUSER) kini kolom di tabel Personil: Kode, Alias, Nama.

### rel.20261209.3

9 Desember 2026

- Halaman baru Import: pratinjau per baris, validasi nomor tiket yang sudah ada, pilih tiket yang diimpor, Induk dan Tiket terkait dari kolom file. Tombol Impor di Issues mengarah ke halaman ini dan Ekspor CSV pindah ke sana.

### rel.20261208.21

8 Desember 2026

- Tujuh status tiket seragam di semua halaman (Not Started, In Progress, Due Soon, Overdue, Completed On Time, Completed Late, Not Proceeded) dengan badge berwarna; Dashboard memakai label Overdue, Due Today, Due This Week, In Progress, Upcoming.

### rel.20261208.20

8 Desember 2026

- Settings: Hari libur di kiri (2/4), kartu lain di kanan dalam dua kolom. Versi aplikasi dipindah ke bawah Hari libur dengan tata letak mendatar.

### rel.20261208.18

8 Desember 2026

- Settings: urutan dan lebar kartu diatur ulang (baris 1 empat kartu, baris 2 dan 3 dengan kartu 2 kolom). Jarak di kartu Hari libur dilonggarkan.

### rel.20261208.16

8 Desember 2026

- Workload: rekomendasi diurutkan berdasarkan level, tanggal mulai, lalu beban, dengan satu jendela terbaik per PIC.

### rel.20261208.15

8 Desember 2026

- Header: nomor versi aplikasi ditampilkan di bawah status simpan, area user lebih tinggi.

### rel.20261208.14

8 Desember 2026

- Perbaikan: posisi gulir panel samping tidak lagi kembali ke atas saat kotak centang atau pilihan diubah. Opsi Perbarui semua kolom diratakan dengan teks induknya.

### rel.20261208.12

8 Desember 2026

- Impor CSV: label kolom tanpa centang rata kiri dan jarak antar baris dilonggarkan.

### rel.20261208.11

8 Desember 2026

- Settings: kartu disusun dalam grid 4 kolom yang konsisten.

### rel.20261208.9

8 Desember 2026

- Report: filter rentang/periode/tahun untuk seluruh data, grafik donat status tiket, completion rate per bulan dengan perbandingan tahun lalu, bar bulanan tanpa batal, dan bar yang seragam. Kartu sejajar, donat lebih besar, performa per BP bisa menampilkan semua. Filter Report dirapikan dengan switch.

### rel.20261208.4

8 Desember 2026

- Hari libur: kartu di Settings, keterlambatan dan waktu penyelesaian dalam HK, kolom libur ditandai di Workload dan Dashboard.

### rel.20261208.2

8 Desember 2026

- Tiket dan personil unit lain: level Eksternal untuk personil, centang Eksternal untuk BP, badge ex, dan sakelar Sembunyikan eksternal di Issues.

### rel.20261208

8 Desember 2026

- Issues: tombol Lihat membuka detail tiket, admin masuk mode edit lewat ikon pensil.
- Impor: centang kolom yang boleh memperbarui tiket lama, log impor, dan riwayat via impor.
- Versi aplikasi, cek pembaruan, dan sync fork dari Settings.
