#!/bin/sh
cd "$(dirname "$0")" && cat 01-head.html 02-logic.js 03-seed.js 04a-core.js 02b-remote.js 04b-tiket.js 04c-master.js 05a-masterkpi.js 05b-pencap.js 06-boot.js > index.html
