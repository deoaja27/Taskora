import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../db/index.js';
import { AppError } from '../middleware/errorHandler.js';
import { deleteLocalAvatarFile } from '../middleware/uploadMiddleware.js';

const SALT_ROUNDS = 10;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 16) {
    throw new AppError(
      'Server JWT configuration is missing or too weak. Check JWT_SECRET in .env',
      500
    );
  }
  return secret;
}

/**
 * Membuat JWT yang hanya menyimpan identitas minimal (userId).
 * Role tidak disimpan di token agar selalu diambil fresh dari database.
 */
export function signAuthToken(userId) {
  return jwt.sign({ userId }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

/**
 * Memverifikasi keaslian dan masa berlaku JWT.
 */
export function verifyAuthToken(token) {
  try {
    return jwt.verify(token, getJwtSecret());
  } catch {
    throw new AppError('Invalid or expired authentication token', 401);
  }
}

/**
 * Mendaftarkan pengguna baru dengan password yang di-hash menggunakan bcrypt.
 */
export async function registerUser({ name, email, password }) {
  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (cleanName.length < 2 || cleanName.length > 100) {
    throw new AppError('Name must be between 2 and 100 characters', 400);
  }

  if (!EMAIL_REGEX.test(cleanEmail)) {
    throw new AppError('Please provide a valid email address', 400);
  }

  if (typeof password !== 'string' || password.length < 8) {
    throw new AppError('Password must be at least 8 characters long', 400);
  }

  // Cek apakah email sudah terdaftar (case-insensitive karena sudah di-lowercase)
  const existingUser = await query(
    'SELECT id FROM users WHERE LOWER(email) = $1',
    [cleanEmail]
  );

  if (existingUser.rowCount > 0) {
    throw new AppError('Email is already registered', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const result = await query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, avatar_url, created_at`,
    [cleanName, cleanEmail, passwordHash]
  );

  return result.rows[0];
}

/**
 * Memverifikasi email dan password pengguna saat login.
 */
export async function loginUser({ email, password }) {
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (!cleanEmail || typeof password !== 'string' || !password) {
    throw new AppError('Email and password are required', 400);
  }

  const result = await query(
    `SELECT id, name, email, avatar_url, password_hash, created_at
     FROM users
     WHERE LOWER(email) = $1`,
    [cleanEmail]
  );

  const user = result.rows[0];

  // Gunakan pesan error yang sama baik email tidak ditemukan maupun password salah
  // untuk mencegah kebocoran informasi akun terdaftar (user enumeration).
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isPasswordMatch = await bcrypt.compare(password, user.password_hash);
  if (!isPasswordMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar_url: user.avatar_url,
    created_at: user.created_at,
  };
}

/**
 * Mengambil profil pengguna berdasarkan ID tanpa kolom password_hash.
 */
export async function getUserById(userId) {
  const result = await query(
    `SELECT id, name, email, avatar_url, created_at
     FROM users
     WHERE id = $1`,
    [userId]
  );

  if (result.rowCount === 0) {
    throw new AppError('User account not found', 401);
  }

  return result.rows[0];
}

/**
 * Memperbarui nama profil dan/atau foto avatar pengguna yang sedang login.
 */
export async function updateUserProfile(
  userId,
  { name, removeAvatar, uploadedFilename }
) {
  const uploadedUrl = uploadedFilename
    ? `/uploads/avatars/${uploadedFilename}`
    : null;

  try {
    const existingResult = await query(
      'SELECT id, name, avatar_url FROM users WHERE id = $1',
      [userId]
    );

    if (existingResult.rowCount === 0) {
      throw new AppError('User account not found', 404);
    }

    const existing = existingResult.rows[0];

    let nextName = existing.name;
    if (name !== undefined) {
      const cleanName = typeof name === 'string' ? name.trim() : '';
      if (cleanName.length < 2 || cleanName.length > 100) {
        throw new AppError('Name must be between 2 and 100 characters', 400);
      }
      nextName = cleanName;
    }

    const shouldRemove =
      removeAvatar === true || removeAvatar === 'true';

    let nextAvatarUrl = existing.avatar_url;
    if (uploadedUrl) {
      nextAvatarUrl = uploadedUrl;
    } else if (shouldRemove) {
      nextAvatarUrl = null;
    }

    const result = await query(
      `UPDATE users
       SET name = $1, avatar_url = $2
       WHERE id = $3
       RETURNING id, name, email, avatar_url, created_at`,
      [nextName, nextAvatarUrl, userId]
    );

    // Hapus file avatar lama di disk jika diganti atau dihapus
    if (
      existing.avatar_url &&
      existing.avatar_url !== nextAvatarUrl
    ) {
      await deleteLocalAvatarFile(existing.avatar_url);
    }

    return result.rows[0];
  } catch (error) {
    // Jika terjadi error setelah file baru terlanjur disimpan Multer, bersihkan file baru tersebut
    if (uploadedUrl) {
      await deleteLocalAvatarFile(uploadedUrl);
    }
    throw error;
  }
}

/**
 * Mengganti password pengguna setelah memverifikasi password lama.
 */
export async function changeUserPassword(
  userId,
  { currentPassword, newPassword }
) {
  if (
    typeof currentPassword !== 'string' ||
    !currentPassword ||
    typeof newPassword !== 'string' ||
    !newPassword
  ) {
    throw new AppError(
      'Current password and new password are required',
      400
    );
  }

  if (newPassword.length < 8) {
    throw new AppError('New password must be at least 8 characters long', 400);
  }

  if (newPassword === currentPassword) {
    throw new AppError(
      'New password must be different from current password',
      400
    );
  }

  const result = await query(
    'SELECT id, password_hash FROM users WHERE id = $1',
    [userId]
  );

  if (result.rowCount === 0) {
    throw new AppError('User account not found', 404);
  }

  const isMatch = await bcrypt.compare(
    currentPassword,
    result.rows[0].password_hash
  );
  if (!isMatch) {
    throw new AppError('Current password is incorrect', 401);
  }

  const nextHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

  await query('UPDATE users SET password_hash = $1 WHERE id = $2', [
    nextHash,
    userId,
  ]);
}
