import { getUserById, verifyAuthToken } from '../services/authService.js';
import { AppError } from './errorHandler.js';

export const AUTH_COOKIE_NAME = 'taskora_token';

/**
 * Mengekstrak token JWT dari HttpOnly cookie atau header Authorization Bearer.
 */
function extractToken(req) {
  if (req.cookies?.[AUTH_COOKIE_NAME]) {
    return req.cookies[AUTH_COOKIE_NAME];
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }

  return null;
}

/**
 * Middleware autentikasi: memastikan pengirim request sudah login
 * dengan token yang valid dan akunnya masih ada di database.
 */
export async function requireAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      throw new AppError('Authentication required. Please login first.', 401);
    }

    const decoded = verifyAuthToken(token);
    const user = await getUserById(decoded.userId);

    // Menyimpan data user terverifikasi agar bisa dipakai controller berikutnya
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
