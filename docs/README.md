# Dokumentasi Sistem Taskora

Dokumentasi ini memuat arsitektur teknis, diagram sistem, basis data, dan tangkapan layar antarmuka aplikasi web **Taskora** (`[https://taskora-fawn.vercel.app/](https://taskora-fawn.vercel.app/)`).

## 1. Teknologi yang Digunakan
- **Frontend:** Vue.js 3 (`<script setup>`), Vite, Vue Router 4, Axios (`withCredentials`), Scoped Vanilla CSS
- **Backend:** Node.js (ES Modules), Express.js, REST API, JWT (`HttpOnly` Cookie), bcryptjs, Multer
- **Database:** PostgreSQL (lokal / NeonDB dengan SSL) melalui driver `pg`

## 2. Diagram Arsitektur Sistem

```mermaid
flowchart LR
    User[Pengguna / Browser] -->|HTTPS + HttpOnly Cookie| FE[Frontend: Vue.js 3 + Vite]
    FE -->|REST API / JSON via Axios| BE[Backend: Node.js + Express.js]
    BE -->|Routes -> Middleware -> Controllers -> Services| DB[(PostgreSQL / NeonDB)]
```

## 3. Use Case Diagram (Berdasarkan Peran RBAC)

```mermaid
flowchart TD
    Guest((Pengguna)) --> Auth[Register / Login / Logout]
    Auth --> Personal[Personal Workspace: CRUD My Tasks, Calendar, Profile, Settings]

    Owner((Owner)) --> TeamView[Lihat Workspace & Anggota Tim]
    Owner --> Invite[Lihat Kode Undangan & Approve Join Request]
    Owner --> Role[Ubah Peran Anggota]
    Owner --> TeamTask[CRUD & Ubah Status Semua Tugas Tim]
    Owner --> DeleteTeam[Edit & Hapus Tim]

    Manager((Manager)) --> TeamView
    Manager --> Invite
    Manager --> TeamTask

    Member((Member)) --> TeamView
    Member --> OwnTask[Ubah Status Tugas Milik Sendiri]
```

## 4. Alur Utama Sistem
1. Pengguna membuka Landing Page (`/`), lalu memilih **Masuk** (`/login`) atau **Daftar Gratis** (`/register`).
2. Backend memverifikasi kredensial (`bcryptjs`) dan menyimpan JWT di dalam `HttpOnly` Cookie.
3. Setelah masuk ke **Dashboard**, pengguna dapat mengakses **My Tasks**, **My Teams**, **Calendar**, **Notifikasi**, **Profile**, dan **Settings**.

## 5. Daftar Diagram & Tangkapan Layar
- `screenshots/erd-taskora.png` — Entity Relationship Diagram (6 tabel)
- `screenshots/flowchart-taskora.png` — Flowchart alur pengguna
- `screenshots/01-landing-page.png` — Landing Page
- `screenshots/02-dashboard.png` — Dashboard
- `screenshots/03-personal-workspace.png` — Personal Workspace (My Tasks)
- `screenshots/04-team-workspace.png` — Team Workspace (TeamDetail)