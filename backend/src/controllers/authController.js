import {
  changeUserPassword,
  loginUser,
  registerUser,
  signAuthToken,
  updateUserProfile,
} from '../services/authService.js';
import { AUTH_COOKIE_NAME } from '../middleware/authMiddleware.js';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function getCookieOptions() {
  const isProduction = process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure: isProduction,
    // Di produksi lintas-domain (misal Vercel -> Railway/Render), browser wajib SameSite='none' + Secure
    sameSite: process.env.COOKIE_SAMESITE || (isProduction ? 'none' : 'lax'),
    maxAge: SEVEN_DAYS_MS,
  };
}

function attachAuthCookie(res, userId) {
  const token = signAuthToken(userId);
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());
}

export async function register(req, res, next) {
  try {
    const user = await registerUser(req.body || {});
    attachAuthCookie(res, user.id);

    res.status(201).json({
      message: 'Account registered successfully',
      user,
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const user = await loginUser(req.body || {});
    attachAuthCookie(res, user.id);

    res.status(200).json({
      message: 'Logged in successfully',
      user,
    });
  } catch (error) {
    next(error);
  }
}

export function logout(req, res) {
  const { maxAge, ...clearOptions } = getCookieOptions();
  res.clearCookie(AUTH_COOKIE_NAME, clearOptions);

  res.status(200).json({
    message: 'Logged out successfully',
  });
}

export function getMe(req, res) {
  res.status(200).json({
    user: req.user,
  });
}

export async function updateProfile(req, res, next) {
  try {
    const user = await updateUserProfile(req.user.id, {
      name: req.body?.name,
      removeAvatar: req.body?.removeAvatar,
      uploadedFilename: req.file?.filename || null,
    });
    res.status(200).json({
      message: 'Profile updated successfully',
      user,
    });
  } catch (error) {
    next(error);
  }
}

export async function changePassword(req, res, next) {
  try {
    await changeUserPassword(req.user.id, req.body || {});
    res.status(200).json({
      message: 'Password changed successfully',
    });
  } catch (error) {
    next(error);
  }
}
