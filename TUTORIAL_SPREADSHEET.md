# Tutorial Menyambungkan Aplikasi Ujian ke Google Spreadsheet

Dengan menyambungkan aplikasi ini ke **Google Spreadsheet (Google Sheets)**, seluruh jawaban peserta didik (**Soal No. 1–50**), skor akhir, kelas, status pengiriman, dan riwayat pelanggaran anti-curang akan **otomatis tersimpan ke satu Spreadsheet terpusat**.

## Langkah 1 — Buat Google Spreadsheet Baru
1. Kunjungi `https://sheets.new` menggunakan akun Google Anda.
2. Beri nama spreadsheet, misalnya: **`Rekap SAS Bahasa Lampung Kelas 9`**.

## Langkah 2 — Pasang Kode Google Apps Script
1. Di Google Spreadsheet, klik menu **Ekstensi → Apps Script**.
2. Hapus seluruh kode bawaan, lalu tempel seluruh isi file [google-apps-script/Code.gs](google-apps-script/Code.gs) (atau klik tombol **Salin Kode Apps Script** di Panel Pengawas).
3. Simpan dengan `Cmd + S` / `Ctrl + S`.

## Langkah 3 — Deploy sebagai Aplikasi Web
1. Klik **Terapkan (Deploy) → Deployment baru → Aplikasi web**.
2. Atur:
   - **Jalankan sebagai (Execute as)**: **Saya (Me)**
   - **Yang memiliki akses (Who has access)**: **Siapa saja (Anyone)**
3. Klik **Terapkan**, selesaikan otorisasi izin Google, lalu salin URL Web App yang berakhiran `/exec`.

## Langkah 4 — Hubungkan ke Aplikasi
1. Buka **Panel Pengawas / Guru** (`pengawas.html`) dengan PIN `GURU2026`.
2. Tempel URL `/exec` ke kolom **URL Web App Google Spreadsheet**, lalu klik **Simpan Pengaturan** dan **Tes Koneksi Spreadsheet**.
3. Gunakan tombol **Salin Link Ujian Siswa** untuk membagikan link ujian yang sudah terhubung ke Spreadsheet, atau isi `spreadsheetWebhookUrl` di `js/questions.js`.
