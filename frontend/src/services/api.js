import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

/**
 * Mengubah path aset relatif dari backend (misal /uploads/avatars/...)
 * menjadi URL lengkap yang bisa dimuat tag <img>.
 */
export function resolveAssetUrl(assetPath) {
  if (!assetPath || typeof assetPath !== 'string') return null;
  if (
    assetPath.startsWith('http://') ||
    assetPath.startsWith('https://') ||
    assetPath.startsWith('blob:') ||
    assetPath.startsWith('data:')
  ) {
    return assetPath;
  }
  return `${BACKEND_ORIGIN}${assetPath.startsWith('/') ? '' : '/'}${assetPath}`;
}

// Instance Axios terpusat agar seluruh request ke backend menggunakan baseURL
// dan otomatis mengirim HttpOnly cookie (withCredentials: true).
// Content-Type tidak dipaksa statis agar Axios otomatis memilih application/json
// untuk objek biasa dan multipart/form-data (lengkap dengan boundary) untuk FormData.
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export default api;
