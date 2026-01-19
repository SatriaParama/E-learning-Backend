const express = require("express");
const cors = require("cors");
const app = express();
const PORT = process.env.PORT || 3000;

const classes = [
  {
    id: "pemrograman-web",
    name: "Pemrograman Web",
    lecturer: "Bapak Syams",
    description: "Membahas HTML, CSS, dan JavaScript untuk pengembangan web dasar."
  },
  {
    id: "e-learning",
    name: "E-Learning",
    lecturer: "Syams Kurniawan Hidayat",
    description: "Implementasi sistem e-learning berbasis web dan database."
  }
];

const streams = {
  "pemrograman-web": [
    {
      title: "Selamat datang di kelas Pemrograman Web!",
      meta: "Diposting dosen • Hari ini",
      body: "Silakan cek materi pertama di menu Tugas & Materi."
    },
    {
      title: "Pengumuman: Praktikum Minggu Depan",
      meta: "Diposting dosen • 2 hari lalu",
      body: "Jangan lupa membawa laptop dan source code pertemuan sebelumnya."
    }
  ],
  "e-learning": [
    {
      title: "Selamat datang di kelas E-Learning!",
      meta: "Diposting dosen • Hari ini",
      body: "Gunakan sistem ini untuk mengakses materi perkuliahan dan mengumpulkan tugas."
    },
    {
      title: "Pengumuman: UTS E-Learning",
      meta: "Diposting dosen • 1 minggu lalu",
      body: "Implementasikan sistem e-learning sesuai desain kelompok Anda."
    }
  ]
};

const classworks = {
  "pemrograman-web": [
    {
      title: "Materi 1: Pengenalan HTML",
      meta: "Materi • PDF",
      body: "Struktur dasar dokumen HTML dan elemen-elemen penting."
    },
    {
      title: "Tugas 1: Membuat Halaman Profil Sederhana",
      meta: "Tugas • Tenggat: 10 Desember 2025",
      body: "Buat halaman profil pribadi menggunakan HTML & CSS."
    }
  ],
  "e-learning": [
    {
      title: "Materi 1: Desain UI/UX Sistem E-Learning",
      meta: "Materi • PDF",
      body: "Penjelasan alur tampilan dan interaksi sistem e-learning."
    },
    {
      title: "Tugas: Implementasi Frontend + Backend",
      meta: "Tugas • Tenggat: 10 Desember 2025",
      body: "Buat halaman login, dashboard, dan halaman utama fitur yang terhubung ke backend."
    }
  ]
};

// Penyimpanan pengumpulan tugas (sederhana, in-memory)
const submissions = {
  // contoh struktur:
  // "e-learning": [
  //   { id, classId, email, name, link, note, title, submittedAt }
  // ]
};

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Backend e-learning aktif. Gunakan /api/... untuk mengakses data.");
});

// Login sederhana (tanpa database)
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email dan password wajib diisi" });
  }

  let role = "Mahasiswa";
  if (email.toLowerCase().includes("dosen")) {
    role = "Dosen";
  }

  const user = {
    name: email.split("@")[0] || "User",
    email,
    role
  };

  const token = "dummy-token";

  return res.json({ user, token });
});

// Daftar kelas
app.get("/api/classes", (req, res) => {
  res.json(classes);
});

// Detail kelas
app.get("/api/classes/:id", (req, res) => {
  const id = req.params.id;
  const kelas = classes.find((c) => c.id === id);
  if (!kelas) {
    return res.status(404).json({ message: "Kelas tidak ditemukan" });
  }
  res.json(kelas);
});

// Stream per kelas
app.get("/api/classes/:id/stream", (req, res) => {
  const id = req.params.id;
  res.json(streams[id] || []);
});

// Tugas & materi per kelas
app.get("/api/classes/:id/classwork", (req, res) => {
  const id = req.params.id;
  res.json(classworks[id] || []);
});

// ===== FITUR INDIVIDU: PENGUMPULAN TUGAS ONLINE =====

// Ambil daftar pengumpulan tugas (bisa difilter per email)
app.get("/api/classes/:id/submissions", (req, res) => {
  const classId = req.params.id;
  const emailFilter = (req.query.email || "").toLowerCase();
  const all = submissions[classId] || [];
  if (!emailFilter) {
    return res.json(all);
  }
  const filtered = all.filter((s) => s.email.toLowerCase() === emailFilter);
  return res.json(filtered);
});

// Tambah pengumpulan tugas
app.post("/api/classes/:id/submissions", (req, res) => {
  const classId = req.params.id;
  const { email, name, link, note } = req.body;

  if (!email || !link) {
    return res.status(400).json({ message: "Email dan link tugas wajib diisi." });
  }

  const kelas = classes.find((c) => c.id === classId);
  const defaultTitle = kelas ? "Tugas " + kelas.name : "Tugas";

  const item = {
    id: Date.now().toString(),
    classId,
    email,
    name: name || email.split("@")[0] || "Mahasiswa",
    link,
    note: note || "",
    title: defaultTitle,
    submittedAt: new Date().toISOString()
  };

  if (!submissions[classId]) {
    submissions[classId] = [];
  }
  submissions[classId].push(item);

  return res.status(201).json(item);
});

app.listen(PORT, () => {
  console.log("Server jalan di port " + PORT);
});

