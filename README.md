# Aplikasi Ujian Anti-Curang — Sumatif Akhir Semester (SAS) Bahasa Lampung Kelas 9

Aplikasi ujian berbasis web untuk pelaksanaan **Sumatif Akhir Semester (SAS) Bahasa Lampung Kelas 9 SMP/MTs** yang dilengkapi pengawasan kamera real-time, suara alarm alami otomatis saat keluar aplikasi, pengiriman jawaban otomatis pada pelanggaran ke-3, serta 50 soal pilihan ganda sesuai naskah Word.

## Fitur Utama

1. **Halaman Login Siswa (`index.html`)**
   - Input **Nama Lengkap**, **Kelas** (`9A`–`9D`), dan **Kode Masuk** (default: `SASLAMPUNG9`).
   - Cek **Kamera Pengawas** dan tombol **Tes Alarm Alami** sebelum ujian dimulai.
2. **50 Soal Pilihan Ganda Lengkap (`js/questions.js`)**
   - **Nomor 1–15**: *A. Pungo Pandai* (dilengkapi kotak teks bacaan **Teks 1** untuk No. 1–7 dan **Teks 2** untuk No. 8–15).
   - **Nomor 16–32**: *B. Warahan (Kalimat Perintah)*.
   - **Nomor 33–50**: *C. Sesikun* (termasuk teka-teki dan kosakata cawa Lampung dialek Api).
   - Seluruh soal disajikan sebagai teks murni sesuai naskah Word (tanpa gambar ilustrasi tambahan).
   - Penilaian otomatis: 2 poin per jawaban benar (skor maksimal 100).
3. **Kamera Pengawas Anti-Curang (`js/proctor.js`)**
   - Menampilkan video kamera siswa secara *live* di pojok kanan selama ujian.
   - Mendeteksi kamera ditutup/gelap total, pergerakan ekstrem, kamera dimatikan, serta deteksi wajah (`FaceDetector` jika didukung browser).
   - Mengambil foto snapshot otomatis saat mulai ujian, secara berkala, saat peringatan kamera, saat pelanggaran keluar aplikasi, dan saat pengiriman jawaban.
4. **Suara Alarm Alami Otomatis (`js/alarm.js`)**
   - Menggunakan Web Audio API (nada lonceng akustik harmonik alami) + peringatan suara Bahasa Indonesia (*Speech Synthesis*) yang berbunyi otomatis ketika siswa berpindah tab, meminimalkan jendela, membuka aplikasi lain, atau keluar dari mode layar penuh (*fullscreen*).
5. **Aturan 3x Keluar = Auto-Submit**
   - Pelanggaran 1/3: Alarm alami berbunyi + modal peringatan.
   - Pelanggaran 2/3: Alarm alami berbunyi + modal peringatan terakhir.
   - **Pelanggaran 3/3**: Alarm berbunyi + **jawaban otomatis terkirim** dan ujian terkunci.
6. **Panel Pengawas / Guru (`pengawas.html`) & Google Spreadsheet**
   - Dilindungi PIN pengawas (default: `GURU2026`).
   - Mengubah **Kode Masuk**, **Durasi Ujian**, visibilitas skor siswa, dan **URL Web App Google Spreadsheet** (`google-apps-script/Code.gs`).
   - Auto-sinkronisasi setiap 15 detik antara penyimpanan lokal, server lokal, dan Google Spreadsheet (khusus jawaban & nilai).
   - **Bukti foto kamera siswa hanya tampil di Portal Pengawas / Guru** (dikirim langsung melalui IndexedDB, server lokal `/api/snapshots`, atau PeerJS P2P — tidak masuk ke Google Drive maupun Google Spreadsheet).
   - Melihat rekap nilai, rincian 50 jawaban siswa, status pelanggaran, riwayat waktu kejadian, tangkapan foto kamera pengawas, ekspor **CSV (Excel)**, serta pratinjau seluruh **50 soal + kunci & pembahasan**.

## Cara Menjalankan

Klik dua kali file `Jalankan_Aplikasi.command` atau jalankan di terminal:

```bash
cd /Users/elsaayuningthiaswahyudi/Desktop/SAS-Bahasa-Lampung-Kelas9
python3 server.py 8077
```

Kemudian buka di browser (Chrome/Edge/Safari):
- **Halaman Ujian Siswa**: `http://localhost:8077/index.html` (Kode Masuk default: `SASLAMPUNG9`)
- **Panel Pengawas / Guru**: `http://localhost:8077/pengawas.html` (PIN default: `GURU2026`)
