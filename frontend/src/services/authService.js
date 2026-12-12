import { reactive, readonly } from 'vue';
import api from './api';

// State reaktif bersama untuk status login pengguna di seluruh aplikasi Vue
const state = reactive({
  user: null,
  initialized: false,
  loading: false,
});

// Menyimpan promise yang sedang berjalan agar /auth/me tidak dipanggil berulang kali bersamaan
let initPromise = null;

export const authState = readonly(state);

/**
 * Mengambil data pengguna yang sedang login dari backend (GET /api/auth/me).
 * Jika cookie tidak ada atau tidak valid (401), user dianggap belum login.
 */
export async function fetchCurrentUser() {
  state.loading = true;
  try {
    const response = await api.get('/auth/me');
    state.user = response.data.user;
    return state.user;
  } catch {
    state.user = null;
    return null;
  } finally {
    state.initialized = true;
    state.loading = false;
  }
}

/**
 * Dipanggil oleh Vue Router sebelum berpindah halaman untuk memastikan
 * status login sudah dicek minimal satu kali saat aplikasi pertama kali dimuat.
 */
export async function ensureAuthInitialized() {
  if (state.initialized) {
    return state.user;
  }

  if (!initPromise) {
    initPromise = fetchCurrentUser().finally(() => {
      initPromise = null;
    });
  }

  return initPromise;
}

export async function registerUser({ name, email, password }) {
  const response = await api.post('/auth/register', { name, email, password });
  state.user = response.data.user;
  state.initialized = true;
  return response.data;
}

export async function loginUser({ email, password }) {
  const response = await api.post('/auth/login', { email, password });
  state.user = response.data.user;
  state.initialized = true;
  return response.data;
}

export async function logoutUser() {
  await api.post('/auth/logout');
  state.user = null;
}

/**
 * Memperbarui nama profil dan/atau foto avatar pengguna (multipart/form-data).
 */
export async function updateProfile({ name, avatarFile = null, removeAvatar = false }) {
  const formData = new FormData();
  if (name !== undefined) {
    formData.append('name', name);
  }
  if (avatarFile) {
    formData.append('avatar', avatarFile);
  } else if (removeAvatar) {
    formData.append('removeAvatar', 'true');
  }

  const response = await api.patch('/auth/profile', formData);
  state.user = response.data.user;
  return response.data;
}

/**
 * Mengubah password pengguna yang sedang login.
 */
export async function updatePassword({ currentPassword, newPassword }) {
  const response = await api.patch('/auth/password', {
    currentPassword,
    newPassword,
  });
  return response.data;
}
