// Menggabungkan src/* menjadi public/index.html (satu file, tanpa dependensi).
const fs = require('fs');
const path = require('path');
const parts = ['01-head.html', '02-logic.js', '03-seed.js', '04a-core.js', '02b-remote.js', '04b-tiket.js', '04c-master.js', '05a-masterkpi.js', '05b-pencap.js', '06-boot.js'];
const ver = JSON.parse(fs.readFileSync(path.join(__dirname, 'version.json'), 'utf8')).version;
const out = parts.map((f) => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8')).join('').replace('__APP_VERSION__', ver);
fs.mkdirSync(path.join(__dirname, 'public'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'public', 'index.html'), out);
console.log('public/index.html', out.length, 'byte');
