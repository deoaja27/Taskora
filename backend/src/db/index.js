import 'dotenv/config';
import pg from 'pg';

const { Pool } = pg;

// Pool mengelola sekumpulan koneksi PostgreSQL yang siap pakai ulang,
// sehingga server tidak perlu membuka-tutup koneksi baru di setiap HTTP request.
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'taskora',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

// Mencatat error tak terduga pada koneksi idle agar server tidak crash diam-diam.
pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});

/**
 * Menjalankan query SQL terparameterisasi untuk mencegah SQL Injection.
 * @param {string} text - Query SQL dengan placeholder ($1, $2, ...)
 * @param {Array} params - Daftar nilai parameter
 */
export function query(text, params = []) {
  return pool.query(text, params);
}

/**
 * Mengambil satu client khusus dari pool (dipakai untuk database transaction).
 */
export function getClient() {
  return pool.connect();
}

/**
 * Menguji apakah server dapat terhubung ke database PostgreSQL
 * sekaligus memastikan kolom migrasi terbaru (avatar_url) sudah tersedia.
 */
export async function testConnection() {
  const result = await pool.query('SELECT NOW() AS current_time');
  await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT');
  return result.rows[0];
}

export default pool;
