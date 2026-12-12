import axios from 'axios';

function resolveApiConfig() {
  const rawEnvUrl = (
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    'http://localhost:5000'
  )
    .trim()
    .replace(/\/+$/, '');

  if (rawEnvUrl.endsWith('/api')) {
    return {
      apiBaseUrl: rawEnvUrl,
      backendOrigin: rawEnvUrl.slice(0, -4),
    };
  }

  return {
    apiBaseUrl: `${rawEnvUrl}/api`,
    backendOrigin: rawEnvUrl,
  };
}

const { apiBaseUrl: API_BASE_URL, backendOrigin: BACKEND_ORIGIN } =
  resolveApiConfig();

export { BACKEND_ORIGIN };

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
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export default api;
