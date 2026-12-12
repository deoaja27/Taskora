-- ============================================================================
-- TASKORA DATABASE SCHEMA (PostgreSQL)
-- ============================================================================

-- 1. USERS
-- Menyimpan data akun pengguna. Password disimpan dalam bentuk hash (password_hash).
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password_hash TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Migrasi aman untuk database yang sudah terlanjur dibuat sebelum kolom avatar_url ada
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- Email wajib unik tanpa membedakan huruf besar/kecil (case-insensitive)
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_lower
  ON users (LOWER(email));


-- 2. TEAMS
-- Menyimpan informasi tim kolaborasi. Setiap tim memiliki tepat satu Owner awal
-- dan kode undangan unik untuk mengajukan permintaan bergabung.
CREATE TABLE IF NOT EXISTS teams (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  invite_code VARCHAR(20) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 3. TEAM MEMBERS
-- Tabel penghubung (junction table) antara users dan teams beserta rolenya.
CREATE TABLE IF NOT EXISTS team_members (
  id SERIAL PRIMARY KEY,
  team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL CHECK (role IN ('owner', 'manager', 'member')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_team_members_team_user UNIQUE (team_id, user_id)
);

-- Menjamin setiap Team hanya memiliki tepat satu anggota berstatus 'owner'
CREATE UNIQUE INDEX IF NOT EXISTS idx_team_members_single_owner
  ON team_members (team_id)
  WHERE role = 'owner';

-- Mempercepat pencarian daftar tim milik seorang user
CREATE INDEX IF NOT EXISTS idx_team_members_user_id
  ON team_members (user_id);


-- 4. TASKS
-- Menyimpan tugas pribadi (task_type = 'personal', team_id = NULL)
-- dan tugas tim (task_type = 'team', team_id = NOT NULL).
CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  deadline TIMESTAMPTZ,
  priority VARCHAR(10) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  status VARCHAR(20) NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'completed')),
  task_type VARCHAR(10) NOT NULL CHECK (task_type IN ('personal', 'team')),
  created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  team_id INTEGER REFERENCES teams(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_tasks_type_team CHECK (
    (task_type = 'personal' AND team_id IS NULL) OR
    (task_type = 'team' AND team_id IS NOT NULL)
  )
);

-- Index untuk mempercepat filter tugas pribadi, tugas tim, dan tampilan kalender
CREATE INDEX IF NOT EXISTS idx_tasks_personal_owner
  ON tasks (created_by)
  WHERE task_type = 'personal';

CREATE INDEX IF NOT EXISTS idx_tasks_team_id
  ON tasks (team_id)
  WHERE task_type = 'team';

CREATE INDEX IF NOT EXISTS idx_tasks_deadline
  ON tasks (deadline);


-- 5. TASK ASSIGNEES
-- Menentukan siapa anggota tim yang ditugaskan mengerjakan sebuah tugas tim.
-- Di level MVP aplikasi dibatasi 1 assignee per tugas, namun struktur tabel
-- sudah siap jika nanti mendukung lebih dari satu assignee.
CREATE TABLE IF NOT EXISTS task_assignees (
  id SERIAL PRIMARY KEY,
  task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_task_assignees_task_user UNIQUE (task_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_task_assignees_user_id
  ON task_assignees (user_id);


-- 6. TEAM JOIN REQUESTS
-- Menyimpan permintaan bergabung ke tim menggunakan invitation code.
CREATE TABLE IF NOT EXISTS team_join_requests (
  id SERIAL PRIMARY KEY,
  team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

-- Mencegah user mengirim lebih dari satu permintaan 'pending' ke tim yang sama,
-- tetapi masih boleh mengajukan ulang jika permintaan sebelumnya ditolak ('rejected').
CREATE UNIQUE INDEX IF NOT EXISTS idx_join_requests_unique_pending
  ON team_join_requests (team_id, user_id)
  WHERE status = 'pending';

CREATE INDEX IF NOT EXISTS idx_join_requests_team_status
  ON team_join_requests (team_id, status);


-- ============================================================================
-- TRIGGER: Otomatis memperbarui kolom updated_at pada tabel tasks saat UPDATE
-- ============================================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_tasks_updated_at ON tasks;
CREATE TRIGGER trg_tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
