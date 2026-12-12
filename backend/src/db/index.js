import 'dotenv/config';
import pg from 'pg';

const { Pool } = pg;

function buildPoolConfig() {
  const connectionString = process.env.DATABASE_URL?.trim();

  if (connectionString) {
    const isLocalDb =
      connectionString.includes('localhost') ||
      connectionString.includes('127.0.0.1');
    const disableSsl = process.env.DB_SSL === 'false';

    return {
      connectionString,
      ssl:
        disableSsl || (isLocalDb && process.env.DB_SSL !== 'true')
          ? false
          : { rejectUnauthorized: false },
    };
  }

  return {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'taskora',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
    ssl:
      process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  };
}

// Pool mengelola sekumpulan koneksi PostgreSQL yang siap pakai ulang,
// mendukung DATABASE_URL + SSL untuk cloud hosting maupun konfigurasi lokal.
const pool = new Pool(buildPoolConfig());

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
