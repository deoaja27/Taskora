# Taskora
**Plan Together. Achieve Together.**

## 1. Tentang Proyek

**Taskora** merupakan aplikasi web manajemen tugas pribadi (*Personal Workspace*) dan kolaborasi tim (*Team Workspace*) yang dirancang untuk membantu pengguna mengelola pekerjaan, mengatur jadwal, memantau progres, serta bekerja sama dalam menyelesaikan tugas secara lebih terstruktur.

### Latar Belakang Masalah

Pengelolaan tugas yang dilakukan secara terpisah dapat menyulitkan pengguna dalam mengatur prioritas, memantau tenggat waktu, dan mengetahui perkembangan pekerjaan. Dalam lingkungan tim, pembagian tugas dan koordinasi antaranggota juga membutuhkan pengelolaan yang terorganisasi.

Taskora dikembangkan sebagai solusi terintegrasi yang menggabungkan pengelolaan tugas pribadi dan kolaborasi tim dalam satu aplikasi.

### Target Pengguna

Taskora ditujukan bagi:
- Individu atau mahasiswa yang membutuhkan pengelolaan tugas dan jadwal pribadi.
- Kelompok atau tim yang membutuhkan sarana pembagian tugas dan pemantauan progres.
- Pengguna yang membutuhkan pengaturan hak akses berdasarkan tanggung jawab dalam tim.

## 2. Tiga Pilar Utama Taskora

| Pilar | Deskripsi |
|---|---|
| **Personal Workspace** | Membantu pengguna membuat, mengelola, dan memantau tugas pribadi serta jadwal kegiatan. |
| **Team Workspace** | Mendukung kolaborasi tim melalui pengelolaan tugas, anggota, dan pemantauan aktivitas tim. |
| **Role-Based Access Control (RBAC)** | Mengatur hak akses pengguna berdasarkan tiga peran, yaitu Owner, Manager, dan Member. |

## 3. Aplikasi Live dan Informasi Versi

- **Live Application:** https://taskora-fawn.vercel.app/
- **Repository:** https://github.com/deoaja27/Taskora
- **Branch:** `main`
- **Final Commit SHA:** `d9e3312`
- **Commit Message:** `Add team profile page`
- **Version Tag:** Belum ditetapkan.

## 4. Fitur Utama Berdasarkan Peran

Taskora menerapkan sistem Role-Based Access Control (RBAC) dengan tiga tingkatan peran pengguna.

| Peran | Fitur dan Tanggung Jawab |
|---|---|
| **Owner** | Mengelola tim, mengatur anggota dan hak akses, serta mengelola aktivitas dan tugas tim sesuai kewenangannya. |
| **Manager** | Membantu mengelola aktivitas tim, mengatur tugas, dan memantau perkembangan pekerjaan sesuai hak aksesnya. |
| **Member** | Mengakses ruang kerja tim, melihat tugas, mengerjakan tugas yang menjadi tanggung jawabnya, dan memperbarui progres pekerjaan. |

### Fitur Utama Aplikasi

**Personal Workspace**
- My Task: pengelolaan tugas pribadi.
- Your Progress: pemantauan progres tugas.
- Mini Calendar: tampilan kalender ringkas.
- Calendar: pengelolaan jadwal dan detail tugas.
- Profile: pengelolaan profil dan foto pengguna.
- Settings: pengaturan akun dan penggantian kata sandi.

**Team Workspace**
- My Team: melihat dan mengelola tim.
- Team Workspace: ruang kerja kolaborasi tim.
- Team Overview: melihat ringkasan aktivitas tim.
- Team Task: pengelolaan tugas tim.
- Team Members: melihat anggota tim.
- Join Request: pengelolaan permintaan bergabung ke tim.

**Main Dashboard**
- Welcome: informasi sambutan pengguna.
- Task Statistics: ringkasan statistik tugas.
- Upcoming Tasks: daftar tugas mendatang.
- My Teams & Progress: ringkasan tim dan progresnya.

**Informasi Proyek**
- Landing Page.
- Halaman Tentang Kami / Team Profile.

## 5. Tech Stack

### Frontend
- Vue.js 3 (`<script setup>`)
- Vite
- Vue Router 4
- Axios (`withCredentials`)
- Scoped Vanilla CSS (Elms Sans)

### Backend
- Node.js (ES Modules)
- Express.js
- REST API
- JWT Authentication (`HttpOnly` Cookie)
- bcryptjs
- Multer (upload foto profil)
- pg (PostgreSQL client)

### Database
- PostgreSQL
- Database schema: `database/schema.sql`

## 6. Struktur Proyek

```text
taskora/
├── frontend/     # Aplikasi SPA Vue 3 (port 5173)
├── backend/      # REST API server Express.js (port 5000)
├── database/     # Skema database PostgreSQL
├── .gitignore
└── README.md
```

## 7. Konfigurasi dan Instalasi Lokal

### Prasyarat
Pastikan perangkat telah memiliki:
- Node.js dan npm.
- PostgreSQL.
- Git.

### A. Clone Repository

```bash
git clone https://github.com/deoaja27/Taskora.git
cd Taskora
```

### B. Konfigurasi Database

1. Buat database PostgreSQL dengan nama `taskora`.
2. Jalankan skrip `database/schema.sql` untuk membuat struktur tabel, trigger, dan constraint.
3. Pastikan konfigurasi koneksi database pada backend sesuai dengan PostgreSQL yang digunakan.

### C. Konfigurasi Environment (.env)

Buat file .env di dalam folder backend/, kemudian isi konfigurasi berdasarkan format berikut:

# Server
PORT=5000
NODE_ENV=development

# Database PostgreSQL (Cloud Hosting)
# DATABASE_URL=postgresql://user:password@host:5432/dbname

# Database PostgreSQL (Lokal)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=taskora
DB_USER=postgres
DB_PASSWORD=your_postgres_password

# JWT Authentication
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=7d

# Frontend URL untuk CORS
FRONTEND_URL=http://localhost:5173

Keterangan:

Gunakan DATABASE_URL untuk koneksi database cloud atau konfigurasi DB_HOST, DB_PORT, DB_NAME, DB_USER, dan DB_PASSWORD untuk database lokal, sesuai konfigurasi backend.

JWT_SECRET digunakan untuk mengamankan autentikasi pengguna.

JWT_EXPIRES_IN menentukan masa berlaku token JWT.

FRONTEND_URL menentukan alamat frontend yang diizinkan mengakses backend melalui CORS.

Sesuaikan nilai konfigurasi dengan lingkungan masing-masing.


### D. Menjalankan Backend

```bash
npm --prefix backend install
npm --prefix backend run dev
```

Backend berjalan pada:

`http://localhost:5000`

### E. Menjalankan Frontend

Buka terminal baru, kemudian jalankan:

```bash
npm --prefix frontend install
npm --prefix frontend run dev
```

Frontend berjalan pada:

`http://localhost:5173`

## 8. Skema Database

Taskora menggunakan PostgreSQL sebagai sistem manajemen basis data.

Struktur database didefinisikan dalam file:

```text
database/schema.sql
```

File tersebut berisi definisi tabel, relasi, trigger, dan constraint yang digunakan untuk mendukung proses pengelolaan pengguna, tugas pribadi, serta kolaborasi tim.

Untuk membuat struktur database secara lokal, jalankan file tersebut pada database PostgreSQL bernama `taskora`.

## 9. Anggota Tim dan Pembagian Tugas

| Nama | NIM | Username GitHub | Pembagian Tugas |
|---|---|---|---|
| Deo Triandika | 23367013 | `deoaja27` | Analisis kebutuhan, Perancangan alur sistem dan pengembangan fitur backend. pengembangan sistem, backend, API, dan integrasi database. |
| Faniya Syafira | 23367021 | `Faniya23` | Perancangan UI/UX dan pengembangan frontend. |
| Jefri Muhamad Ridho | 23367029 | `Jefri1140` |  Perancangan alur sistem, dan pengembangan fitur website.|
| Agma Zaki Rabbany | 24367123 | `Agma12` | Pengujian fitur, pemeriksaan sistem, dan dokumentasi. |

## 10. Transparansi Penggunaan AI dan Lisensi Aset

Transparansi Penggunaan AI

Dalam proses pengembangan Taskora, Artificial Intelligence (AI) hanya digunakan secara terbatas sebagai alat bantu untuk mendukung proses pengerjaan proyek. Penggunaan AI tidak menjadi dasar utama dalam pengembangan aplikasi. Seluruh proses perancangan, pengambilan keputusan, implementasi fitur, penyesuaian kode, serta pengujian sistem dilakukan dan menjadi tanggung jawab anggota tim.

Lisensi dan Sumber Aset

Aset visual yang digunakan dalam aplikasi Taskora, seperti gambar, ikon, dan elemen pendukung lainnya, diperoleh melalui pencarian Google dan pemanfaatan fitur atau sumber daya yang tersedia pada platform desain. Penggunaan aset tersebut disesuaikan dengan kebutuhan tampilan aplikasi. Tim berupaya memperhatikan ketentuan penggunaan dan lisensi dari masing-masing sumber aset yang digunakan.
---

**Taskora — Plan Together. Achieve Together.**