<script setup>
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppShell from '@/components/common/AppShell.vue';
import AppIcon from '@/components/common/AppIcon.vue';
import AuthIcon from '@/components/common/AuthIcon.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';
import {
  authState,
  logoutUser,
  updatePassword,
} from '@/services/authService';
import { clearTeamStore } from '@/services/teamService';

const router = useRouter();

const currentPassword = ref('');
const newPassword = ref('');
const confirmPassword = ref('');

const showCurrent = ref(false);
const showNew = ref(false);
const showConfirm = ref(false);

const saving = ref(false);
const loggingOut = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

const passwordStrength = computed(() => {
  const val = newPassword.value;
  if (!val) {
    return { level: 0, label: '', key: 'empty' };
  }

  let score = 0;
  if (val.length >= 8) score += 1;
  if (val.length >= 12) score += 1;
  if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score += 1;
  if (/\d/.test(val) || /[^A-Za-z0-9]/.test(val)) score += 1;

  if (val.length < 8 || score <= 1) {
    return { level: 1, label: 'Weak (min. 8 karakter)', key: 'weak' };
  }
  if (score <= 2) {
    return { level: 2, label: 'Medium', key: 'medium' };
  }
  return { level: 3, label: 'Strong', key: 'strong' };
});

const canSubmit = computed(
  () =>
    Boolean(currentPassword.value) &&
    Boolean(newPassword.value) &&
    Boolean(confirmPassword.value)
);

function resetForm() {
  currentPassword.value = '';
  newPassword.value = '';
  confirmPassword.value = '';
  showCurrent.value = false;
  showNew.value = false;
  showConfirm.value = false;
}

async function handlePasswordSubmit() {
  errorMessage.value = '';
  successMessage.value = '';

  if (!currentPassword.value || !newPassword.value || !confirmPassword.value) {
    errorMessage.value = 'Seluruh kolom password wajib diisi.';
    return;
  }

  if (newPassword.value.length < 8) {
    errorMessage.value = 'Password baru minimal harus terdiri dari 8 karakter.';
    return;
  }

  if (newPassword.value === currentPassword.value) {
    errorMessage.value =
      'Password baru harus berbeda dari password Anda saat ini.';
    return;
  }

  if (newPassword.value !== confirmPassword.value) {
    errorMessage.value = 'Konfirmasi password baru belum cocok.';
    return;
  }

  saving.value = true;
  try {
    await updatePassword({
      currentPassword: currentPassword.value,
      newPassword: newPassword.value,
    });
    resetForm();
    successMessage.value = 'Password berhasil diperbarui.';
  } catch (error) {
    const backendMsg = error.response?.data?.message;
    if (backendMsg === 'Current password is incorrect') {
      errorMessage.value = 'Password saat ini yang Anda masukkan tidak sesuai.';
    } else {
      errorMessage.value =
        backendMsg || 'Gagal memperbarui password. Silakan coba lagi.';
    }
  } finally {
    saving.value = false;
  }
}

async function handleLogoutSession() {
  loggingOut.value = true;
  try {
    clearTeamStore();
    await logoutUser();
    router.push({ name: 'landing' });
  } finally {
    loggingOut.value = false;
  }
}
</script>

<template>
  <AppShell>
    <div class="page-head">
      <div>
        <h1 class="page-title">Settings</h1>
        <p class="page-subtitle">
          Manage your password security and active account session.
        </p>
      </div>
    </div>

    <div class="settings-stack">
      <!-- Kartu 1: Change Password -->
      <section class="settings-card">
        <div class="card-intro">
          <div class="card-icon-box">
            <AuthIcon name="lock" :size="18" />
          </div>
          <div>
            <h2 class="card-heading">Change Password</h2>
            <p class="card-desc">
              Gunakan kombinasi minimal 8 karakter agar akun Taskora Anda tetap
              aman.
            </p>
          </div>
        </div>

        <div
          v-if="successMessage"
          class="alert-box alert-box--success"
          role="status"
        >
          {{ successMessage }}
        </div>
        <div
          v-if="errorMessage"
          class="alert-box alert-box--error"
          role="alert"
        >
          {{ errorMessage }}
        </div>

        <form
          class="password-form"
          novalidate
          @submit.prevent="handlePasswordSubmit"
        >
          <div class="form-field">
            <label class="form-label" for="current-password"
              >Current Password</label
            >
            <div class="password-input-wrap">
              <input
                id="current-password"
                v-model="currentPassword"
                :type="showCurrent ? 'text' : 'password'"
                class="form-input"
                placeholder="Masukkan password saat ini"
                autocomplete="current-password"
                required
              />
              <button
                type="button"
                class="eye-toggle-btn"
                :aria-label="
                  showCurrent ? 'Sembunyikan password' : 'Tampilkan password'
                "
                @click="showCurrent = !showCurrent"
              >
                <AuthIcon :name="showCurrent ? 'eye-off' : 'eye'" :size="16" />
              </button>
            </div>
          </div>

          <div class="form-grid-two">
            <div class="form-field">
              <label class="form-label" for="new-password">New Password</label>
              <div class="password-input-wrap">
                <input
                  id="new-password"
                  v-model="newPassword"
                  :type="showNew ? 'text' : 'password'"
                  class="form-input"
                  placeholder="Minimal 8 karakter"
                  autocomplete="new-password"
                  required
                />
                <button
                  type="button"
                  class="eye-toggle-btn"
                  :aria-label="
                    showNew ? 'Sembunyikan password' : 'Tampilkan password'
                  "
                  @click="showNew = !showNew"
                >
                  <AuthIcon :name="showNew ? 'eye-off' : 'eye'" :size="16" />
                </button>
              </div>
            </div>

            <div class="form-field">
              <label class="form-label" for="confirm-password"
                >Confirm New Password</label
              >
              <div class="password-input-wrap">
                <input
                  id="confirm-password"
                  v-model="confirmPassword"
                  :type="showConfirm ? 'text' : 'password'"
                  class="form-input"
                  placeholder="Ulangi password baru"
                  autocomplete="new-password"
                  required
                />
                <button
                  type="button"
                  class="eye-toggle-btn"
                  :aria-label="
                    showConfirm ? 'Sembunyikan password' : 'Tampilkan password'
                  "
                  @click="showConfirm = !showConfirm"
                >
                  <AuthIcon
                    :name="showConfirm ? 'eye-off' : 'eye'"
                    :size="16"
                  />
                </button>
              </div>
            </div>
          </div>

          <!-- Indikator Kekuatan Password Baru -->
          <div v-if="newPassword" class="strength-box">
            <div class="strength-bars">
              <span
                v-for="bar in 3"
                :key="bar"
                class="strength-segment"
                :class="[
                  bar <= passwordStrength.level
                    ? `segment--${passwordStrength.key}`
                    : '',
                ]"
              ></span>
            </div>
            <span
              class="strength-label"
              :class="`label--${passwordStrength.key}`"
            >
              Kekuatan password: {{ passwordStrength.label }}
            </span>
          </div>

          <div class="form-actions">
            <button
              v-if="currentPassword || newPassword || confirmPassword"
              type="button"
              class="action-pill action-pill--secondary"
              :disabled="saving"
              @click="
                resetForm();
                errorMessage = '';
              "
            >
              Reset
            </button>

            <button
              type="submit"
              class="action-pill action-pill--primary"
              :disabled="saving || !canSubmit"
            >
              {{ saving ? 'Updating...' : 'Update Password' }}
            </button>
          </div>
        </form>
      </section>

      <!-- Kartu 2: Account Session -->
      <section class="settings-card session-card">
        <div class="session-info">
          <UserAvatar
            :name="authState.user?.name"
            :avatar-url="authState.user?.avatar_url"
            :size="50"
          />
          <div class="session-text">
            <span class="session-badge">Active Session</span>
            <h2 class="session-name">{{ authState.user?.name || 'User' }}</h2>
            <p class="session-email">{{ authState.user?.email || '-' }}</p>
          </div>
        </div>

        <div class="session-actions">
          <button
            type="button"
            class="session-btn session-btn--profile"
            @click="router.push('/profile')"
          >
            <AppIcon name="user" :size="15" />
            <span>Edit Profile</span>
          </button>

          <button
            type="button"
            class="session-btn session-btn--logout"
            :disabled="loggingOut"
            @click="handleLogoutSession"
          >
            <AppIcon name="logout" :size="15" />
            <span>{{ loggingOut ? 'Logging out...' : 'Log Out' }}</span>
          </button>
        </div>
      </section>
    </div>
  </AppShell>
</template>

<style scoped>
.page-head {
  margin-bottom: 20px;
}

.page-title {
  margin: 0 0 4px;
  font-size: 24px;
  font-weight: 700;
  color: var(--color-text);
}

.page-subtitle {
  margin: 0;
  font-size: 12.5px;
  font-weight: 400;
  color: var(--color-text-muted);
}

.settings-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 680px;
}

.settings-card {
  background-color: var(--color-white);
  border-radius: 18px;
  padding: 26px 28px;
  box-shadow: 0 6px 20px rgba(30, 134, 146, 0.06);
  border: 1px solid rgba(226, 232, 240, 0.7);
}

.card-intro {
  display: flex;
  align-items: center;
  gap: 14px;
  padding-bottom: 20px;
  margin-bottom: 20px;
  border-bottom: 1px solid #eef2f6;
}

.card-icon-box {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background-color: #eaf4f5;
  color: var(--color-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-heading {
  margin: 0 0 3px;
  font-size: 16px;
  font-weight: 700;
  color: var(--color-text);
}

.card-desc {
  margin: 0;
  font-size: 12px;
  font-weight: 300;
  color: var(--color-text-muted);
}

.alert-box {
  padding: 11px 14px;
  border-radius: 12px;
  font-size: 13px;
  margin-bottom: 18px;
}

.alert-box--success {
  background-color: #e6f5f0;
  border: 1px solid #bfe6d8;
  color: #0f6a4b;
}

.alert-box--error {
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-border);
  color: var(--color-error-text);
}

.password-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-grid-two {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--color-text);
}

.password-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.form-input {
  width: 100%;
  height: 42px;
  padding: 0 40px 0 14px;
  border: 1px solid #e2ecef;
  border-radius: 12px;
  background-color: var(--color-white);
  font-family: inherit;
  font-size: 13px;
  font-weight: 400;
  color: var(--color-text);
  outline: none;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.form-input::placeholder {
  font-weight: 300;
  color: #9aa6ac;
}

.form-input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(30, 134, 146, 0.12);
}

.eye-toggle-btn {
  position: absolute;
  right: 10px;
  border: none;
  background: transparent;
  color: #87959c;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  cursor: pointer;
  transition: color 0.15s ease;
}

.eye-toggle-btn:hover {
  color: var(--color-primary);
}

/* Indikator Kekuatan Password */
.strength-box {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.strength-bars {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.strength-segment {
  height: 5px;
  border-radius: 999px;
  background-color: #e6eef1;
  transition: background-color 0.2s ease;
}

.segment--weak {
  background-color: #dc2626;
}

.segment--medium {
  background-color: #d98a06;
}

.segment--strong {
  background-color: #159e30;
}

.strength-label {
  font-size: 11.5px;
  font-weight: 500;
}

.label--weak {
  color: #dc2626;
}

.label--medium {
  color: #b87304;
}

.label--strong {
  color: #159e30;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 4px;
}

.action-pill {
  height: 42px;
  padding: 0 22px;
  border-radius: 9999px;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    opacity 0.15s ease;
}

.action-pill--primary {
  border: none;
  background-color: var(--color-primary);
  color: var(--color-white);
}

.action-pill--primary:hover:not(:disabled) {
  background-color: var(--color-primary-hover);
}

.action-pill--secondary {
  border: 1px solid #e2ecef;
  background-color: var(--color-white);
  color: var(--color-text);
}

.action-pill:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

/* Account Session Card */
.session-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  flex-wrap: wrap;
}

.session-info {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.session-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.session-badge {
  align-self: flex-start;
  font-size: 10.5px;
  font-weight: 600;
  color: var(--color-primary);
  background-color: #eaf4f5;
  padding: 2px 8px;
  border-radius: 999px;
  margin-bottom: 2px;
}

.session-name {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--color-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.session-email {
  margin: 0;
  font-size: 12.5px;
  color: var(--color-text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.session-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.session-btn {
  height: 38px;
  padding: 0 16px;
  border-radius: 9999px;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;
}

.session-btn--profile {
  border: 1px solid var(--color-primary);
  background-color: var(--color-white);
  color: var(--color-primary);
}

.session-btn--profile:hover {
  background-color: #eef7f8;
}

.session-btn--logout {
  border: 1px solid #fecaca;
  background-color: #fef2f2;
  color: #dc2626;
}

.session-btn--logout:hover:not(:disabled) {
  background-color: #fee2e2;
}

@media (max-width: 600px) {
  .settings-card {
    padding: 20px 16px;
  }

  .form-grid-two {
    grid-template-columns: 1fr;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .action-pill {
    width: 100%;
  }

  .session-actions {
    width: 100%;
  }

  .session-btn {
    flex: 1;
    justify-content: center;
  }
}
</style>
