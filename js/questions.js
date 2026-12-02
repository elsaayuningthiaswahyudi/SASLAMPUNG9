// Bank Soal Ujian Sumatif Akhir Semester (SAS) — Bahasa Lampung Kelas 9
// Materi: A. Pungo Pandai (1-15), B. Warahan / Kalimat Perintah (16-32), C. Sesikun (33-50)
// Dialek: Cawa Lampung Dialek Api • Total: 50 Soal Pilihan Ganda (Teks Murni Sesuai Naskah Word)

window.EXAM_METADATA = {
  title: "Sumatif Akhir Semester — Bahasa Lampung Kelas 9",
  subject: "Bahasa Lampung",
  grade: "Kelas 9 SMP/MTs",
  material: "Pungo Pandai, Warahan (Kalimat Perintah), & Sesikun (Dialek Api)",
  totalQuestions: 50,
  durationMinutes: 90,
  defaultAccessCode: "SASLAMPUNG9",
  maxViolations: 3,
  spreadsheetWebhookUrl: "https://script.google.com/macros/s/AKfycbw0B9vAJPIqdZREReee5lo4PmZhna2cz-zLpmHnLRT3KMfuJ96Kk7sED_i-1EpZwyvINw/exec"
};

window.EXAM_PASSAGES = {
  teks1: {
    title: "Teks 1 — Bacaan untuk Soal No. 1–7",
    text: "Si Pungo lapah ka pasar. Pedagang nyuruh ia milih duit: sai balak atau sai kecik. Si Pungo milih duit sai kecik, sebab hargani lebih mahal. Pedagang ngira ia pungo, tapi sebenarni ia pandai."
  },
  teks2: {
    title: "Teks 2 — Bacaan untuk Soal No. 8–15",
    text: "Guru nanya Si Pungo, \"Khua tambah telu pira?\" Si Pungo ngejawab, \"Lima, Pak.\" Kawan-kawanni ketawa sebab ngira ia pungo. Guru ngucap, \"Jawabanni tepat!\""
  }
};

window.EXAM_QUESTIONS = [
  // ======================== A. PUNGO PANDAI (1 - 15) ========================
  {
    id: 1,
    bab: "A. Pungo Pandai",
    passageId: "teks1",
    question: "Sapa tokoh utama dilom teks di ginjuk?",
    options: {
      A: "Pedagang",
      B: "Si Pungo",
      C: "Guru",
      D: "Kawan"
    },
    answer: "B",
    explanation: "Cerita berpusat pada Si Pungo, yang disebut di setiap kalimat."
  },
  {
    id: 2,
    bab: "A. Pungo Pandai",
    passageId: "teks1",
    question: "Si Pungo lapah ka ….",
    options: {
      A: "sekula",
      B: "pekon",
      C: "pasar",
      D: "lawok"
    },
    answer: "C",
    explanation: "Kalimat pertama: \"Si Pungo lapah ka pasar\" (pergi ke pasar)."
  },
  {
    id: 3,
    bab: "A. Pungo Pandai",
    passageId: "teks1",
    question: "Duit sai dipilih Si Pungo iyalah duit sai ….",
    options: {
      A: "balak",
      B: "mak ngambik",
      C: "khua-khuani",
      D: "kecik"
    },
    answer: "D",
    explanation: "Si Pungo \"milih duit sai kecik\" (memilih uang yang kecil)."
  },
  {
    id: 4,
    bab: "A. Pungo Pandai",
    passageId: "teks1",
    question: "Api sebabni Si Pungo milih duit sai kecik?",
    options: {
      A: "Ia mak ngerti",
      B: "Ia takut jama pedagang",
      C: "Hargani lebih mahal",
      D: "Pedagang nyuruh ia ngambik"
    },
    answer: "C",
    explanation: "Alasannya tertulis di teks: \"hargani lebih mahal\" (harganya lebih mahal)."
  },
  {
    id: 5,
    bab: "A. Pungo Pandai",
    passageId: "teks1",
    question: "Sipat Si Pungo dilom teks iyalah ….",
    options: {
      A: "sombong",
      B: "pandai",
      C: "malas",
      D: "nakal"
    },
    answer: "B",
    explanation: "Walau tampak bodoh, pilihannya menguntungkan, jadi ia pandai."
  },
  {
    id: 6,
    bab: "A. Pungo Pandai",
    passageId: "teks1",
    question: "Pedagang ngira Si Pungo ….",
    options: {
      A: "pandai",
      B: "kaya",
      C: "pungo",
      D: "tuha"
    },
    answer: "C",
    explanation: "\"Pedagang ngira ia pungo\" (pedagang mengira ia bodoh)."
  },
  {
    id: 7,
    bab: "A. Pungo Pandai",
    passageId: "teks1",
    question: "Amanat sai dapok diambik jak teks iyalah ….",
    options: {
      A: "Duit balak pasti lebih mahal.",
      B: "Pasar sai paling ramik.",
      C: "Pedagang sai paling pandai.",
      D: "Mak dapok ngenilai jelma jak rupani."
    },
    answer: "D",
    explanation: "Pesannya: jangan menilai orang dari penampilan, karena yang tampak bodoh bisa saja pandai."
  },
  {
    id: 8,
    bab: "A. Pungo Pandai",
    passageId: "teks2",
    question: "Guru nanya api jak Si Pungo?",
    options: {
      A: "Khua tambah telu pira?",
      B: "Telu tambah telu pira?",
      C: "Lima tambah khua pira?",
      D: "Pak tambah sai pira?"
    },
    answer: "A",
    explanation: "Guru bertanya \"Khua tambah telu pira?\" (dua tambah tiga berapa?)."
  },
  {
    id: 9,
    bab: "A. Pungo Pandai",
    passageId: "teks2",
    question: "Jawaban Si Pungo iyalah ….",
    options: {
      A: "pak",
      B: "lima",
      C: "nem",
      D: "pitu"
    },
    answer: "B",
    explanation: "Si Pungo menjawab \"Lima\". Khua (2) + telu (3) = 5."
  },
  {
    id: 10,
    bab: "A. Pungo Pandai",
    passageId: "teks2",
    question: "Kata \"pira\" artini ….",
    options: {
      A: "siapa",
      B: "dimana",
      C: "berapa",
      D: "apa"
    },
    answer: "C",
    explanation: "\"Pira\" berarti berapa."
  },
  {
    id: 11,
    bab: "A. Pungo Pandai",
    passageId: "teks2",
    question: "Kawan-kawan ketawa sebab ….",
    options: {
      A: "Si Pungo ngelucu",
      B: "Guru ngucap salah",
      C: "soalni mudah",
      D: "ngira Si Pungo pungo"
    },
    answer: "D",
    explanation: "Teks menyebut kawan-kawan tertawa \"sebab ngira ia pungo\"."
  },
  {
    id: 12,
    bab: "A. Pungo Pandai",
    passageId: "teks2",
    question: "Guru ngucap \"Jawabanni tepat!\" Hal iyu nunjukko Si Pungo ….",
    options: {
      A: "ngejawab benar",
      B: "ngejawab salah",
      C: "mak ngejawab",
      D: "mak ngerti soal"
    },
    answer: "A",
    explanation: "\"Tepat\" berarti benar, jadi jawaban Si Pungo benar."
  },
  {
    id: 13,
    bab: "A. Pungo Pandai",
    passageId: "teks2",
    question: "Pungo pandai artini ….",
    options: {
      A: "jelma sai kelihatanni pungo, tapi sebenarni pandai",
      B: "jelma sai pandai ngegawi",
      C: "jelma sai pungo ngenyin",
      D: "jelma sai suka ketawa"
    },
    answer: "A",
    explanation: "Pungo pandai berarti orang yang tampak bodoh tetapi sebenarnya cerdik."
  },
  {
    id: 14,
    bab: "A. Pungo Pandai",
    passageId: "teks2",
    question: "Ciri teks pungo pandai iyalah ….",
    options: {
      A: "tokohni raja sai kuasa",
      B: "tokohni kelihatan pungo, tapi sebenarni pandai",
      C: "tokohni selalu lapah ka lawok",
      D: "tokohni mak wat"
    },
    answer: "B",
    explanation: "Ciri khasnya adalah tokoh yang dianggap bodoh tetapi ternyata pandai."
  },
  {
    id: 15,
    bab: "A. Pungo Pandai",
    passageId: "teks2",
    question: "Kata \"pungo\" artini ….",
    options: {
      A: "pandai",
      B: "kaya",
      C: "malas",
      D: "bodoh"
    },
    answer: "D",
    explanation: "\"Pungo\" berarti bodoh."
  },

  // ======================== B. WARAHAN / KALIMAT PERINTAH (16 - 32) ========================
  {
    id: 16,
    bab: "B. Warahan (Kalimat Perintah)",
    question: "Warahan iyalah ….",
    options: {
      A: "kalimat sai nanya sesuatu",
      B: "kalimat sai nyeritako kejadian",
      C: "kalimat sai ngagumi sesuatu",
      D: "kalimat sai isini nyuruh jelma lain ngelakuko sesuatu"
    },
    answer: "D",
    explanation: "Warahan (kalimat perintah) berisi suruhan agar orang lain melakukan sesuatu."
  },
  {
    id: 17,
    bab: "B. Warahan (Kalimat Perintah)",
    question: "Tanda baca di akhir warahan biasani ….",
    options: {
      A: "titik (.)",
      B: "tanda tanya (?)",
      C: "tanda seru (!)",
      D: "koma (,)"
    },
    answer: "C",
    explanation: "Kalimat perintah diakhiri tanda seru (!)."
  },
  {
    id: 18,
    bab: "B. Warahan (Kalimat Perintah)",
    question: "Kalimat sai termasuk warahan iyalah ….",
    options: {
      A: "Sapa sai ratong?",
      B: "Ambik buku jak ginjuk meja!",
      C: "Lamban ia balak.",
      D: "Nyak mengan jama niku."
    },
    answer: "B",
    explanation: "\"Ambik buku jak ginjuk meja!\" berisi perintah mengambil buku. A adalah kalimat tanya, C dan D kalimat berita."
  },
  {
    id: 19,
    bab: "B. Warahan (Kalimat Perintah)",
    question: "Kalimat sai mak termasuk warahan iyalah ….",
    options: {
      A: "Baca buku!",
      B: "Tulis nama!",
      C: "Pegi ka sekula!",
      D: "Niku ngegawi api?"
    },
    answer: "D",
    explanation: "\"Niku ngegawi api?\" (kamu mengerjakan apa?) adalah kalimat tanya."
  },
  {
    id: 20,
    bab: "B. Warahan (Kalimat Perintah)",
    question: "\"Pegi ka sekula!\" artini ….",
    options: {
      A: "Pergilah ke sekolah!",
      B: "Aku pergi ke sekolah.",
      C: "Siapa pergi ke sekolah?",
      D: "Dia di sekolah."
    },
    answer: "A",
    explanation: "\"Pegi ka sekula!\" berarti \"Pergilah ke sekolah!\""
  },
  {
    id: 21,
    bab: "B. Warahan (Kalimat Perintah)",
    question: "\"Tolong ambilkan air!\" dilom cawa Lampung iyalah ….",
    options: {
      A: "Way ambik tulung!",
      B: "Ambik way tulung?",
      C: "Tulung ambik way!",
      D: "Mengan way!"
    },
    answer: "C",
    explanation: "\"Tulung\" berarti tolong dan \"ambik\" berarti ambil, jadi \"Tulung ambik way!\""
  },
  {
    id: 22,
    bab: "B. Warahan (Kalimat Perintah)",
    question: "Lengkapi warahan: \"…. buku halaman telu!\"",
    options: {
      A: "Mengan",
      B: "Baca",
      C: "Lapah",
      D: "Ratong"
    },
    answer: "B",
    explanation: "\"Baca buku halaman telu!\" berarti \"Bacalah buku halaman tiga!\" Hanya \"baca\" yang cocok dengan \"buku\"."
  },
  {
    id: 23,
    bab: "B. Warahan (Kalimat Perintah)",
    question: "Warahan sai paling halus iyalah ….",
    options: {
      A: "Ambik way!",
      B: "Ambik way sekarang!",
      C: "Ambik way jama cepat!",
      D: "Tulung ambik way, ya!"
    },
    answer: "D",
    explanation: "Perintah yang paling halus memakai kata \"tulung\" dan \"ya\"."
  },
  {
    id: 24,
    bab: "B. Warahan (Kalimat Perintah)",
    question: "Kata \"tulung\" dilom warahan fungsini ….",
    options: {
      A: "ngehaluskan warahan",
      B: "nanyako sesuatu",
      C: "nyeritako kejadian",
      D: "ngelarang jelma"
    },
    answer: "A",
    explanation: "\"Tulung\" membuat perintah terdengar sopan."
  },
  {
    id: 25,
    bab: "B. Warahan (Kalimat Perintah)",
    question: "Kalimat berita \"Niku mengan nasi.\" jika diubah jadi warahan iyalah ….",
    options: {
      A: "Niku mengan nasi?",
      B: "Niku mak mengan nasi.",
      C: "Mengan nasi!",
      D: "Nyak mengan nasi."
    },
    answer: "C",
    explanation: "Kalimat berita diubah menjadi perintah dengan membuang subjek dan memakai tanda seru: \"Mengan nasi!\""
  },
  {
    id: 26,
    bab: "B. Warahan (Kalimat Perintah)",
    question: "Guru nyuruh murid ngerjako soal. Warahan sai tepat iyalah ….",
    options: {
      A: "Kerjako soal jama tenang!",
      B: "Soal ia balak.",
      C: "Sapa ngerjako soal?",
      D: "Nyak ngerjako soal."
    },
    answer: "A",
    explanation: "\"Kerjako soal jama tenang!\" adalah perintah yang tepat dari guru ke murid."
  },
  {
    id: 27,
    bab: "B. Warahan (Kalimat Perintah)",
    question: "Intonasi warahan biasani ….",
    options: {
      A: "mak wat tekanan",
      B: "tegas",
      C: "pelan sekali",
      D: "mak jelas"
    },
    answer: "B",
    explanation: "Perintah diucapkan dengan nada tegas."
  },
  {
    id: 28,
    bab: "B. Warahan (Kalimat Perintah)",
    question: "Warahan biasani dimulai jama kata ….",
    options: {
      A: "sifat",
      B: "benda",
      C: "bilangan",
      D: "kerja"
    },
    answer: "D",
    explanation: "Warahan biasanya diawali kata kerja, seperti \"Baca\", \"Ambik\", \"Pegi\"."
  },
  {
    id: 29,
    bab: "B. Warahan (Kalimat Perintah)",
    question: "Beda warahan jama kalimat tanya iyalah ….",
    options: {
      A: "Warahan pakai tanda titik, kalimat tanya pakai tanda seru.",
      B: "Warahan pakai tanda koma, kalimat tanya pakai tanda titik.",
      C: "Warahan diakhiri tanda seru (!), kalimat tanya diakhiri tanda tanya (?).",
      D: "Mak wat bedani."
    },
    answer: "C",
    explanation: "Kalimat perintah berakhir tanda seru, kalimat tanya berakhir tanda tanya."
  },
  {
    id: 30,
    bab: "B. Warahan (Kalimat Perintah)",
    question: "Warahan biasani ditujuko ka ….",
    options: {
      A: "lawan cawa",
      B: "diri sendiri",
      C: "jelma sai mak wat",
      D: "benda mati"
    },
    answer: "A",
    explanation: "Perintah ditujukan kepada lawan bicara."
  },
  {
    id: 31,
    bab: "B. Warahan (Kalimat Perintah)",
    question: "\"Ratong ka lamban nyak!\" artini ….",
    options: {
      A: "Aku datang ke rumahmu!",
      B: "Datanglah ke rumahku!",
      C: "Dia datang ke rumah!",
      D: "Pergilah ke rumahmu!"
    },
    answer: "B",
    explanation: "\"Ratong\" artinya datang dan \"lamban nyak\" artinya rumahku."
  },
  {
    id: 32,
    bab: "B. Warahan (Kalimat Perintah)",
    question: "\"Bacalah buku dengan tenang!\" dilom cawa Lampung iyalah ….",
    options: {
      A: "Baca buku jama cepat!",
      B: "Buku baca tenang!",
      C: "Mengan buku jama tenang!",
      D: "Baca buku jama tenang!"
    },
    answer: "D",
    explanation: "\"Baca buku jama tenang!\" = bacalah buku dengan tenang."
  },

  // ======================== C. SESIKUN (33 - 50) ========================
  {
    id: 33,
    bab: "C. Sesikun",
    question: "Sesikun iyalah ….",
    options: {
      A: "puisi",
      B: "dongeng",
      C: "teka-teki",
      D: "lagu daerah"
    },
    answer: "C",
    explanation: "Sesikun adalah teka-teki dalam sastra lisan Lampung."
  },
  {
    id: 34,
    bab: "C. Sesikun",
    question: "Jenis-jenis sesikun biasani dibedako jak ….",
    options: {
      A: "warna kertas",
      B: "objek (jawaban) sai ditanyako",
      C: "jumlah halaman",
      D: "sapa sai nyawab"
    },
    answer: "B",
    explanation: "Jenis sesikun dibedakan menurut objek yang ditanyakan: anggota tubuh, hewan, tumbuhan, benda alam, benda buatan."
  },
  {
    id: 35,
    bab: "C. Sesikun",
    question: "Sesikun sai jawabanni \"mata\" termasuk sesikun jenis ….",
    options: {
      A: "anggota tubuh",
      B: "hewan",
      C: "tumbuhan",
      D: "benda alam"
    },
    answer: "A",
    explanation: "Mata adalah anggota tubuh."
  },
  {
    id: 36,
    bab: "C. Sesikun",
    question: "Sesikun sai jawabanni \"manuk\" termasuk sesikun jenis ….",
    options: {
      A: "anggota tubuh",
      B: "tumbuhan",
      C: "benda alam",
      D: "hewan"
    },
    answer: "D",
    explanation: "Manuk (ayam) adalah hewan."
  },
  {
    id: 37,
    bab: "C. Sesikun",
    question: "Sesikun sai jawabanni \"mataghani\" termasuk sesikun jenis ….",
    options: {
      A: "hewan",
      B: "tumbuhan",
      C: "benda alam",
      D: "anggota tubuh"
    },
    answer: "C",
    explanation: "Mataghani (matahari) adalah benda alam."
  },
  {
    id: 38,
    bab: "C. Sesikun",
    question: "Sesikun sai jawabanni \"buku\" termasuk sesikun jenis ….",
    options: {
      A: "hewan",
      B: "benda buatan/perlengkapan",
      C: "tumbuhan",
      D: "benda alam"
    },
    answer: "B",
    explanation: "Buku adalah benda buatan manusia, bukan benda alam."
  },
  {
    id: 39,
    bab: "C. Sesikun",
    question: "\"Wat di langit, balak, panas. Ratong pagi, pegi malam. Api ia?\"",
    options: {
      A: "Bulan",
      B: "Mataghani",
      C: "Bintang",
      D: "Way"
    },
    answer: "B",
    explanation: "Ada di langit, besar, panas, muncul pagi dan hilang malam, jadi mataghani (matahari)."
  },
  {
    id: 40,
    bab: "C. Sesikun",
    question: "\"Mak wat kaki, mak wat sayap, tapi dapok lapah ka lawok. Api ia?\"",
    options: {
      A: "Way",
      B: "Manuk",
      C: "Jelma",
      D: "Lamban"
    },
    answer: "A",
    explanation: "Tidak berkaki dan tidak bersayap tetapi mengalir ke laut, jadi way (air)."
  },
  {
    id: 41,
    bab: "C. Sesikun",
    question: "\"Khua, wat di ulu jelma, dapok ngelihat. Api ia?\"",
    options: {
      A: "Kaki",
      B: "Tangan",
      C: "Mulut",
      D: "Mata"
    },
    answer: "D",
    explanation: "Berjumlah dua, ada di kepala, dan untuk melihat, jadi mata."
  },
  {
    id: 42,
    bab: "C. Sesikun",
    question: "\"Kaki khua, wat sayap, suarani kukuruyuk. Api ia?\"",
    options: {
      A: "Kambing",
      B: "Way",
      C: "Manuk",
      D: "Lamban"
    },
    answer: "C",
    explanation: "Berkaki dua, bersayap, dan bersuara kukuruyuk, jadi manuk (ayam)."
  },
  {
    id: 43,
    bab: "C. Sesikun",
    question: "\"Mak wat mulut, tapi dapok ngewarahko cerita. Api ia?\"",
    options: {
      A: "Buku",
      B: "Meja",
      C: "Lamban",
      D: "Way"
    },
    answer: "A",
    explanation: "Tidak punya mulut tetapi dapat \"menceritakan\", jadi buku."
  },
  {
    id: 44,
    bab: "C. Sesikun",
    question: "\"Lamban\" artini ….",
    options: {
      A: "sekolah",
      B: "air",
      C: "rumah",
      D: "desa"
    },
    answer: "C",
    explanation: "Lamban = rumah."
  },
  {
    id: 45,
    bab: "C. Sesikun",
    question: "\"Way\" artini ….",
    options: {
      A: "api",
      B: "air",
      C: "tanah",
      D: "rumah"
    },
    answer: "B",
    explanation: "Way = air."
  },
  {
    id: 46,
    bab: "C. Sesikun",
    question: "\"Pekon\" artini ….",
    options: {
      A: "pasar",
      B: "kebun",
      C: "sekolah",
      D: "desa"
    },
    answer: "D",
    explanation: "Pekon = desa."
  },
  {
    id: 47,
    bab: "C. Sesikun",
    question: "\"Balak\" artini ….",
    options: {
      A: "besar",
      B: "kecil",
      C: "jauh",
      D: "banyak"
    },
    answer: "A",
    explanation: "Balak = besar."
  },
  {
    id: 48,
    bab: "C. Sesikun",
    question: "\"Ginjuk\" artini ….",
    options: {
      A: "bawah",
      B: "samping",
      C: "atas",
      D: "dalam"
    },
    answer: "C",
    explanation: "Ginjuk = atas."
  },
  {
    id: 49,
    bab: "C. Sesikun",
    question: "\"Jelma\" artini ….",
    options: {
      A: "hewan",
      B: "orang",
      C: "pohon",
      D: "rumah"
    },
    answer: "B",
    explanation: "Jelma = orang."
  },
  {
    id: 50,
    bab: "C. Sesikun",
    question: "\"Telu\" artini ….",
    options: {
      A: "dua",
      B: "empat",
      C: "lima",
      D: "tiga"
    },
    answer: "D",
    explanation: "Telu = tiga (sai=1, khua=2, telu=3, pak=4, lima=5)."
  }
];
