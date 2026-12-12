# Taskora

**Plan Together. Achieve Together.**

Taskora adalah aplikasi web manajemen tugas pribadi (*Personal Workspace*) dan kolaborasi tim (*Team Workspace*) berbasis **Role-Based Access Control (RBAC)** 3 tingkat (`Owner`, `Manager`, `Member`).

## Tech Stack
- **Frontend**: Vue.js 3 (`<script setup>`), Vite, Vue Router 4, Axios (`withCredentials`), Scoped Vanilla CSS (`Elms Sans`)
- **Backend**: Node.js (ES Modules), Express.js, REST API, JWT (`HttpOnly` Cookie), `bcryptjs`, `multer` (upload foto profil), `pg`
- **Database**: PostgreSQL (`database/schema.sql`)

## Project Structure
```text
taskora/
├── frontend/     # Aplikasi SPA Vue 3 (port 5173)
├── backend/      # REST API server dengan Express.js (port 5000)
├── database/     # Skema SQL PostgreSQL (6 tabel + trigger + constraint)
├── .gitignore
└── README.md
```

## Cara Menjalankan Proyek Secara Lokal
1. **Database PostgreSQL**:
   - Buat database `taskora`, lalu jalankan skrip `database/schema.sql`.
   - Sesuaikan kredensial database dan `JWT_SECRET` pada `backend/.env`.
2. **Backend (`http://localhost:5000`)**:
   ```bash
   npm --prefix backend install
   npm --prefix backend run dev
   ```
3. **Frontend (`http://localhost:5173`)**:
   ```bash
   npm --prefix frontend install
   npm --prefix frontend run dev
   ```

## Status Pengembangan
- [x] Tahap 0: Setup proyek, Git, dan fondasi backend
- [x] Tahap 1: Database schema (`database/schema.sql`) dan koneksi PostgreSQL
- [x] Tahap 2: Backend autentikasi (`HttpOnly` JWT Cookie & `bcryptjs`)
- [x] Tahap 3: Setup frontend Vue 3 & integrasi autentikasi (Login & Register)
- [x] Tahap 4: Personal Workspace (`My Task`, `Your Progress`, `Mini Calendar`, & Navigasi `AppShell`)
- [x] Tahap 5: Team Collaboration & RBAC (`My Team` & `Team Workspace`: Overview, Task, Members, Join Request)
- [x] Tahap 6: Main Dashboard (`Welcome`, `Task Statistics` Bento, `Upcoming Tasks`, `My Teams & Progress`)
- [x] Tahap 7: Fitur lengkap `Calendar` (deep-link detail tugas), `Profile` (upload avatar), & `Settings` (ganti password)
