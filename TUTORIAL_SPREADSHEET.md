# Tutorial Menyambungkan Portal Ujian ke Google Spreadsheet

Dengan menyambungkan aplikasi ini ke **Google Spreadsheet (Google Sheets)**, seluruh jawaban peserta didik (Nomor 1–50), skor akhir, kelas, waktu selesai, status pengiriman, dan riwayat pelanggaran anti-curang akan **otomatis tersimpan ke satu Spreadsheet terpusat** dan langsung tampil di **Portal Pengawas (`pengawas.html`)** — baik siswa mengerjakan dari satu komputer maupun dari banyak HP/laptop berbeda.

---

## Langkah 1 — Buat Google Spreadsheet Baru
1. Buka Google Drive atau kunjungi [https://sheets.new](https://sheets.new) menggunakan akun Google Anda (guru/panitia ujian).
2. Beri nama spreadsheet di pojok kiri atas, misalnya: **`Rekap SAS Bahasa Lampung Kelas 9`**.

---

## Langkah 2 — Pasang Kode Google Apps Script
1. Di dalam Google Spreadsheet tersebut, klik menu **Ekstensi (Extensions) → Apps Script**.
2. Di editor Apps Script, **hapus seluruh kode bawaan** (`function myFunction() {}`).
3. Buka file [google-apps-script/Code.gs](google-apps-script/Code.gs) di folder aplikasi (atau klik tombol **📋 Salin Kode Apps Script** di dalam **Panel Pengawas**).
4. Tempelkan seluruh kode tersebut ke editor Apps Script, lalu tekan **`Ctrl + S`** (Windows) atau **`Cmd + S`** (Mac) untuk menyimpan.
   - *(Opsional)* Beri nama project Apps Script, misalnya `Webhook SAS Lampung 9`.

---

## Langkah 3 — Publikasikan (Deploy) sebagai Aplikasi Web
1. Klik tombol biru **Terapkan (Deploy)** di kanan atas → pilih **Deployment baru (New deployment)**.
2. Pada bagian *Pilih jenis* (ikon roda gigi di sebelah kiri), pilih **Aplikasi web (Web app)**.
3. Atur konfigurasi berikut dengan teliti:
   - **Deskripsi**: `SAS Bahasa Lampung Kelas 9`
   - **Jalankan sebagai (Execute as)**: **Saya (Me)**
   - **Yang memiliki akses (Who has access)**: **Siapa saja (Anyone)** *(wajib dipilih agar HP/laptop siswa dapat mengirim jawaban otomatis tanpa harus login akun Google)*
4. Klik **Terapkan (Deploy)**.
5. Jika muncul peringatan **"Otorisasi diperlukan" (*Authorization required*)**:
   - Klik **Tinjau izin (Review permissions)** → pilih akun Google Anda.
   - Jika muncul layar *"Google belum memverifikasi aplikasi ini"*, klik **Lanjutan (Advanced)** → klik **Buka ... (tidak aman) / Go to ... (unsafe)** → klik **Izinkan (Allow)**.
6. Setelah deployment selesai, **salin URL Aplikasi Web** yang muncul dan pastikan berakhiran **`/exec`** (contoh: `https://script.google.com/macros/s/AKfycb.../exec`).
   > ⚠️ **Penting:** Jangan menyalin URL yang berakhiran `/dev` karena URL `/dev` hanya bisa dibuka oleh akun pembuat script.

---

## Langkah 4 — Sambungkan URL ke Portal Pengawas
1. Buka **Panel Pengawas / Guru** (`pengawas.html`) lalu masukkan PIN pengawas (`GURU2026`).
2. Pada kartu **⚙️ Pengaturan Ujian & Koneksi Google Spreadsheet**, tempelkan URL `/exec` tadi ke kolom **URL Web App Google Spreadsheet**.
3. Klik **💾 Simpan Pengaturan**.
4. Klik **🔗 Tes Koneksi Spreadsheet** untuk memastikan status berubah menjadi hijau (**Koneksi Google Spreadsheet berhasil!**).
5. Jika sebelumnya sudah ada jawaban siswa yang tersimpan secara lokal/server dan belum masuk ke sheet, sistem akan **menyinkronkannya secara otomatis**, atau Anda bisa klik **☁️ Sinkronkan Data Lokal ke Spreadsheet**.

---

## Langkah 5 — Pastikan Semua Perangkat Siswa Ikut Terhubung
Pilih salah satu cara berikut sesuai metode pelaksanaan ujian di sekolah Anda:

### Opsi A — Menggunakan Server Lokal / Wi-Fi Sekolah (`server.py`)
1. Jalankan server melalui terminal atau klik ganda `Jalankan_Aplikasi.command` (`python3 server.py 8077`).
2. Setelah Anda menyimpan URL `/exec` di **Panel Pengawas**, semua perangkat siswa yang mengakses `http://<IP-Laptop-Guru>:8077/index.html` akan **otomatis** menerima URL Spreadsheet tersebut dari server lokal.
3. Saat siswa selesai ujian (atau terkena auto-submit 3x pelanggaran / waktu habis), jawaban dikirim oleh browser siswa sekaligus di-backup otomatis oleh `server.py` ke Google Spreadsheet.

### Opsi B — Menggunakan GitHub Pages / Hosting Online (Cara Cepat Tanpa Edit Kode)
1. Setelah menyimpan URL `/exec` di **Panel Pengawas (`pengawas.html`)**, klik tombol **🔗 Salin Link Ujian Siswa**.
2. Bagikan link hasil salinan tersebut (berformat `.../index.html?sheet=https%3A%2F%2Fscript.google.com...&code=...`) kepada siswa melalui WhatsApp/GCR.
3. Perangkat siswa yang membuka link tersebut akan otomatis menyimpan koneksi Google Spreadsheet dan langsung mengirimkan seluruh 50 jawaban saat selesai.

### Opsi C — Mengatur Permanen di Kode (Untuk GitHub Pages)
Jika Anda ingin siswa cukup membuka link utama `index.html` tanpa parameter URL:
1. Buka file [js/questions.js](js/questions.js).
2. Cari baris:
   ```js
   spreadsheetWebhookUrl: ""
   ```
3. Isi dengan URL `/exec` Anda, misalnya:
   ```js
   spreadsheetWebhookUrl: "https://script.google.com/macros/s/AKfycb.../exec"
   ```
4. Simpan file, lalu push ke GitHub:
   ```bash
   git add .
   git commit -m "Hubungkan Google Spreadsheet"
   git push
   ```

---

## Hasil yang Tersimpan Otomatis di Google Spreadsheet
Saat siswa mengirimkan jawaban pertama kali (atau saat tes/sinkronisasi), Apps Script otomatis membuat **2 sheet** di Google Spreadsheet Anda:

1. **`Rekap_Nilai`**
   Berisi ringkasan lengkap per peserta: `ID Pengiriman`, `Waktu Selesai`, `Nama Siswa`, `Kelas`, `Kode Masuk`, `Skor`, `Benar`, `Terjawab`, `Durasi (Detik)`, `Pelanggaran Keluar`, `Status Kirim` (`Normal` / `Auto-Submit`), `Alasan Submit`, `Ringkasan Pelanggaran`, dan `Jawaban JSON`.
2. **`Detail_Jawaban_50_Soal`**
   Berisi rincian jawaban huruf (`A`/`B`/`C`/`D`/`-`) untuk **No. 1 sampai No. 50** per siswa.

> **Catatan Privasi Kamera:** Bukti foto kamera siswa **hanya ditampilkan di Portal Pengawas / Guru (`pengawas.html`)** dan **tidak dikirim atau disimpan ke Google Drive maupun Google Spreadsheet**.

---

## Pemecahan Masalah Cepat
- **Status gagal membaca / CORS error di Panel Pengawas:** Pastikan saat *Deploy* di Apps Script pilihan *Yang memiliki akses (Who has access)* diset ke **Siapa saja (Anyone)**, bukan *Hanya saya*.
- **URL masih `/dev`:** Ulangi *Deploy → Deployment baru* lalu salin URL yang berakhiran `/exec`.
- **Jawaban siswa belum muncul di HP pengawas:** Pastikan Anda sudah membuka link siswa dari **Opsi B** atau menanam URL `/exec` di `js/questions.js` (**Opsi C**).
