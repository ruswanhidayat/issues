// Menggabungkan src/* menjadi public/index.html (satu file, tanpa dependensi).
const fs = require('fs');
const path = require('path');
const parts = ['01-head.html', '02-logic.js', '03-seed.js', '04a-core.js', '02b-remote.js', '04b-tiket.js', '04c-master.js', '04d-import.js', '05a-masterkpi.js', '05b-pencap.js', '05c-report.js', '05d-pdf.js', '05e-chain.js', '05f-tour.js', '06-boot.js'];
const vf = path.join(__dirname, 'version.json');
const vj = JSON.parse(fs.readFileSync(vf, 'utf8'));
// node build.js --release : set versi ke rel.<tanggal hari ini> (rel.YYYYMMDD, atau rel.YYYYMMDD.2 untuk rilis kedua di hari yang sama)
if (process.argv.includes('--release')) {
  const d = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' }).replace(/-/g, '');
  const m = /^rel\.(\d{8})(?:\.(\d+))?$/.exec(vj.version || '');
  vj.version = m && m[1] === d ? 'rel.' + d + '.' + ((+m[2] || 1) + 1) : 'rel.' + d;
  vj.releases.unshift({ version: vj.version, notes: [] });
  console.log('versi:', vj.version, '(isi catatannya di releases paling atas version.json, lalu jalankan node build.js)');
}
if (!vj.releases.length || vj.releases[0].version !== vj.version || !vj.releases[0].notes.length) console.warn('PERINGATAN: ' + vj.version + ' belum punya catatan di releases (version.json).');
// notes diisi otomatis (10 catatan terbaru) untuk aplikasi lama yang belum membaca releases. Jangan diubah manual.
vj.notes = vj.releases.flatMap((r) => r.notes).slice(0, 10);
fs.writeFileSync(vf, JSON.stringify(vj, null, 2) + '\n');
const ver = vj.version;
const out = parts.map((f) => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8')).join('').replace('__APP_VERSION__', ver);
fs.mkdirSync(path.join(__dirname, 'public'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'public', 'index.html'), out);
// dibaca halaman yang sedang terbuka untuk tahu kapan deploy versi baru sudah aktif
fs.writeFileSync(path.join(__dirname, 'public', 'version.json'), JSON.stringify({ version: ver }) + '\n');
// Riwayat versi untuk dibaca di GitHub, dari sumber yang sama dengan catatan di aplikasi.
const tgl = (v) => { const [, y, m, d] = /^rel\.(\d{4})(\d\d)(\d\d)/.exec(v); return +d + ' ' + ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][m - 1] + ' ' + y; };
fs.writeFileSync(path.join(__dirname, 'CHANGELOG.md'), `# Riwayat versi

<!-- Dibuat otomatis oleh build.js dari version.json. Jangan diubah langsung. -->

Versi terbaru: **${ver}**. Versi yang terpasang tampil di halaman masuk, di header (di HP: di bagian bawah menu), dan di Settings > Data > App version. Cara mengambil versi baru ada di [Panduan pasang dan fork](docs/panduan-fork.md#mengambil-pembaruan).

## Aturan versi

Versi berbentuk tanggal rilis, \`rel.YYYYMMDD\`. Rilis kedua dan seterusnya di hari yang sama memakai akhiran, misalnya \`rel.20261208.2\`.

Untuk membuat rilis baru:

1. Jalankan \`node build.js --release\`. Versi diisi tanggal hari ini, dan entri kosong ditambahkan di \`releases\` paling atas \`version.json\`.
2. Isi \`notes\` di entri itu dengan catatan singkat. Kolom \`notes\` di luar \`releases\` diisi otomatis.
3. Jalankan \`node build.js\` lagi, lalu commit semua file yang berubah.

Catatan yang sama tampil di file ini dan di kartu App version.

## Daftar versi

Versi tanpa catatan tidak ditulis di sini. Catatan sebelum rel.20261208 digabung ke versi itu.

${vj.releases.filter((r) => r.notes.length).map((r) => '### ' + r.version + '\n\n' + tgl(r.version) + '\n\n' + r.notes.map((n) => '- ' + n).join('\n')).join('\n\n')}
`);
console.log('public/index.html', out.length, 'byte');
