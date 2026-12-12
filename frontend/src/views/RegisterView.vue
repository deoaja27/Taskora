<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import AuthLayout from '@/components/common/AuthLayout.vue';
import AuthIcon from '@/components/common/AuthIcon.vue';
import { registerUser } from '@/services/authService';

const router = useRouter();

const name = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const agreedToTerms = ref(false);

const showPassword = ref(false);
const showConfirmPassword = ref(false);
const loading = ref(false);
const errorMessage = ref('');
const infoMessage = ref('');

function handleGoogleClick() {
  errorMessage.value = '';
  infoMessage.value = 'Login Google belum tersedia di versi MVP';
}

function handlePolicyPlaceholder(label) {
  errorMessage.value = '';
  infoMessage.value = `Halaman ${label} akan tersedia pada versi lengkap.`;
}

async function handleSubmit() {
  errorMessage.value = '';
  infoMessage.value = '';

  const trimmedName = name.value.trim();
  const trimmedEmail = email.value.trim();

  if (trimmedName.length < 2) {
    errorMessage.value = 'Nama lengkap minimal 2 karakter.';
    return;
  }

  if (!trimmedEmail) {
    errorMessage.value = 'Alamat email wajib diisi.';
    return;
  }

  if (password.value.length < 8) {
    errorMessage.value = 'Password minimal 8 karakter.';
    return;
  }

  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Password dan konfirmasi password tidak cocok.';
    return;
  }

  if (!agreedToTerms.value) {
    errorMessage.value =
      'Anda harus menyetujui Terms of Service dan Privacy Policy terlebih dahulu.';
    return;
  }

  loading.value = true;
  try {
    await registerUser({
      name: trimmedName,
      email: trimmedEmail,
      password: password.value,
    });
    router.push({ name: 'dashboard' });
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || 'Pendaftaran gagal. Silakan coba lagi.';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <AuthLayout>
    <header class="auth-header">
      <h1 class="auth-title">Create Your Account</h1>
      <p class="auth-subtitle">
        Start organizing your personal and team workspace today.
      </p>
    </header>

    <div v-if="infoMessage" class="auth-alert auth-alert--info" role="status">
      {{ infoMessage }}
    </div>

    <div v-if="errorMessage" class="auth-alert auth-alert--error" role="alert">
      {{ errorMessage }}
    </div>

    <button
      type="button"
      class="google-btn"
      @click="handleGoogleClick"
    >
      <AuthIcon name="google" :size="18" />
      <span>Continue with Google</span>
    </button>

    <div class="auth-divider" aria-hidden="true">
      <span class="auth-divider-line"></span>
      <span class="auth-divider-text">OR WITH EMAIL</span>
      <span class="auth-divider-line"></span>
    </div>

    <form class="auth-form" @submit.prevent="handleSubmit" novalidate>
      <div class="auth-field">
        <label class="auth-label" for="register-name">Full Name</label>
        <div class="auth-input-wrap">
          <span class="auth-input-icon">
            <AuthIcon name="user" :size="16" />
          </span>
          <input
            id="register-name"
            v-model="name"
            type="text"
            class="auth-input"
            placeholder="e.g. Name User"
            autocomplete="name"
            required
          />
        </div>
      </div>

      <div class="auth-field">
        <label class="auth-label" for="register-email">Email Address</label>
        <div class="auth-input-wrap">
          <span class="auth-input-icon">
            <AuthIcon name="mail" :size="16" />
          </span>
          <input
            id="register-email"
            v-model="email"
            type="email"
            class="auth-input"
            placeholder="user@taskora.app"
            autocomplete="email"
            required
          />
        </div>
      </div>

      <div class="auth-row-two">
        <div class="auth-field">
          <label class="auth-label" for="register-password">Password</label>
          <div class="auth-input-wrap">
            <span class="auth-input-icon">
              <AuthIcon name="lock" :size="16" />
            </span>
            <input
              id="register-password"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              class="auth-input auth-input--has-toggle"
              placeholder="••••••••"
              autocomplete="new-password"
              required
            />
            <button
              type="button"
              class="auth-toggle-btn"
              :aria-label="showPassword ? 'Sembunyikan password' : 'Lihat password'"
              @click="showPassword = !showPassword"
            >
              <AuthIcon :name="showPassword ? 'eye-off' : 'eye'" :size="16" />
            </button>
          </div>
        </div>

        <div class="auth-field">
          <label class="auth-label" for="register-confirm-password">
            Confirm Password
          </label>
          <div class="auth-input-wrap">
            <span class="auth-input-icon">
              <AuthIcon name="lock" :size="16" />
            </span>
            <input
              id="register-confirm-password"
              v-model="confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              class="auth-input auth-input--has-toggle"
              placeholder="••••••••"
              autocomplete="new-password"
              required
            />
            <button
              type="button"
              class="auth-toggle-btn"
              :aria-label="
                showConfirmPassword
                  ? 'Sembunyikan konfirmasi password'
                  : 'Lihat konfirmasi password'
              "
              @click="showConfirmPassword = !showConfirmPassword"
            >
              <AuthIcon
                :name="showConfirmPassword ? 'eye-off' : 'eye'"
                :size="16"
              />
            </button>
          </div>
        </div>
      </div>

      <label class="auth-checkbox-label">
        <input
          v-model="agreedToTerms"
          type="checkbox"
          class="auth-checkbox"
        />
        <span>
          I agree to Taskora's
          <button
            type="button"
            class="auth-link"
            @click="handlePolicyPlaceholder('Terms of Service')"
          >
            Terms of Service
          </button>
          and
          <button
            type="button"
            class="auth-link"
            @click="handlePolicyPlaceholder('Privacy Policy')"
          >
            Privacy Policy</button
          >.
        </span>
      </label>

      <button type="submit" class="auth-submit-btn" :disabled="loading">
        <span>{{ loading ? 'Creating Account...' : 'Create Account' }}</span>
        <AuthIcon v-if="!loading" name="arrow-right" :size="16" />
      </button>
    </form>

    <p class="auth-footer">
      Already have an account?
      <router-link to="/login" class="auth-link">Log in</router-link>
    </p>
  </AuthLayout>
</template>

<style scoped>
.google-btn {
  width: 100%;
  height: 44px;
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--color-text);
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.google-btn:hover {
  background-color: #f8fafc;
  border-color: #cbd5e1;
}

.auth-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 18px 0;
}

.auth-divider-line {
  flex: 1;
  height: 1px;
  background-color: #e5e7eb;
}

.auth-divider-text {
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.06em;
  color: var(--color-text-subtle);
}
</style>
