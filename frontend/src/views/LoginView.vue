<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import AuthLayout from '@/components/common/AuthLayout.vue';
import AuthIcon from '@/components/common/AuthIcon.vue';
import { loginUser } from '@/services/authService';

const router = useRouter();

const email = ref('');
const password = ref('');
const rememberMe = ref(false);

const showPassword = ref(false);
const loading = ref(false);
const errorMessage = ref('');
const infoMessage = ref('');

function handleForgotPassword() {
  errorMessage.value = '';
  infoMessage.value = 'Fitur reset password belum tersedia di versi MVP.';
}

async function handleSubmit() {
  errorMessage.value = '';
  infoMessage.value = '';

  const trimmedEmail = email.value.trim();
  if (!trimmedEmail || !password.value) {
    errorMessage.value = 'Email dan password wajib diisi.';
    return;
  }

  loading.value = true;
  try {
    await loginUser({
      email: trimmedEmail,
      password: password.value,
    });
    router.push({ name: 'dashboard' });
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || 'Login gagal. Periksa email dan password Anda.';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <AuthLayout>
    <header class="auth-header">
      <h1 class="auth-title">Welcome Back</h1>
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

    <form class="auth-form" @submit.prevent="handleSubmit" novalidate>
      <div class="auth-field">
        <label class="auth-label" for="login-email">Email Address</label>
        <div class="auth-input-wrap">
          <span class="auth-input-icon">
            <AuthIcon name="mail" :size="16" />
          </span>
          <input
            id="login-email"
            v-model="email"
            type="email"
            class="auth-input"
            placeholder="name.user@taskora.app"
            autocomplete="email"
            required
          />
        </div>
      </div>

      <div class="auth-field">
        <label class="auth-label" for="login-password">Password</label>
        <div class="auth-input-wrap">
          <span class="auth-input-icon">
            <AuthIcon name="lock" :size="16" />
          </span>
          <input
            id="login-password"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            class="auth-input auth-input--has-toggle"
            placeholder="Enter Your Password"
            autocomplete="current-password"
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

      <div class="login-options">
        <label class="auth-checkbox-label">
          <input
            v-model="rememberMe"
            type="checkbox"
            class="auth-checkbox"
          />
          <span>Remember me</span>
        </label>

        <button
          type="button"
          class="auth-link login-forgot-link"
          @click="handleForgotPassword"
        >
          Forgot Password?
        </button>
      </div>

      <button type="submit" class="auth-submit-btn" :disabled="loading">
        <span>{{ loading ? 'Logging in...' : 'Log in to Dashboard' }}</span>
        <AuthIcon v-if="!loading" name="arrow-right" :size="16" />
      </button>
    </form>

    <p class="auth-footer">
      Don't have an account?
      <router-link to="/register" class="auth-link">Create an account</router-link>
    </p>
  </AuthLayout>
</template>

<style scoped>
.login-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.login-forgot-link {
  font-size: 12.5px;
}
</style>
