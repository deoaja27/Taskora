<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import AppShell from '@/components/common/AppShell.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';
import { authState, updateProfile } from '@/services/authService';
import { fetchMyTeams, teamStore } from '@/services/teamService';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 2 * 1024 * 1024;

const fileInputRef = ref(null);
const name = ref(authState.user?.name || '');
const selectedFile = ref(null);
const previewUrl = ref(null);
const removeAvatar = ref(false);

const saving = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

function revokePreview() {
  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value);
    previewUrl.value = null;
  }
}

watch(
  () => authState.user,
  (user) => {
    if (user && !selectedFile.value && !removeAvatar.value) {
      name.value = user.name || '';
    }
  },
  { immediate: true }
);

const displayedAvatarUrl = computed(() => {
  if (previewUrl.value) return previewUrl.value;
  if (removeAvatar.value) return null;
  return authState.user?.avatar_url || null;
});

const canRemovePhoto = computed(() => {
  return Boolean(
    previewUrl.value || (!removeAvatar.value && authState.user?.avatar_url)
  );
});

const hasUnsavedChanges = computed(() => {
  const cleanName = name.value.trim();
  const originalName = authState.user?.name || '';
  return (
    cleanName !== originalName ||
    Boolean(selectedFile.value) ||
    removeAvatar.value
  );
});

function formatJoinedDate(dateString) {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function triggerFilePicker() {
  errorMessage.value = '';
  successMessage.value = '';
  fileInputRef.value?.click();
}

function handleFileChange(event) {
  errorMessage.value = '';
  successMessage.value = '';

  const file = event.target.files?.[0];
  if (!file) return;

  if (!ALLOWED_TYPES.includes(file.type)) {
    errorMessage.value = 'Format gambar harus JPG, PNG, atau WebP.';
    event.target.value = '';
    return;
  }

  if (file.size > MAX_SIZE_BYTES) {
    errorMessage.value = 'Ukuran foto maksimal 2 MB.';
    event.target.value = '';
    return;
  }

  revokePreview();
  selectedFile.value = file;
  previewUrl.value = URL.createObjectURL(file);
  removeAvatar.value = false;
  event.target.value = '';
}

function handleRemovePhoto() {
  errorMessage.value = '';
  successMessage.value = '';
  revokePreview();
  selectedFile.value = null;

  if (authState.user?.avatar_url) {
    removeAvatar.value = true;
  } else {
    removeAvatar.value = false;
  }
}

function handleReset() {
  errorMessage.value = '';
  successMessage.value = '';
  revokePreview();
  selectedFile.value = null;
  removeAvatar.value = false;
  name.value = authState.user?.name || '';
}

async function handleSubmit() {
  errorMessage.value = '';
  successMessage.value = '';

  const cleanName = name.value.trim();
  if (cleanName.length < 2 || cleanName.length > 100) {
    errorMessage.value = 'Nama lengkap harus antara 2 hingga 100 karakter.';
    return;
  }

  saving.value = true;
  try {
    await updateProfile({
      name: cleanName,
      avatarFile: selectedFile.value,
      removeAvatar: removeAvatar.value,
    });

    revokePreview();
    selectedFile.value = null;
    removeAvatar.value = false;

    // Segarkan cache daftar Team agar foto baru langsung tercermin di kartu My Team
    if (teamStore.loaded) {
      fetchMyTeams().catch(() => {});
    }

    successMessage.value = 'Profil berhasil diperbarui.';
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || 'Gagal menyimpan perubahan profil.';
  } finally {
    saving.value = false;
  }
}

onBeforeUnmount(() => {
  revokePreview();
});
</script>

<template>
  <AppShell>
    <div class="page-head">
      <div>
        <h1 class="page-title">Profile</h1>
        <p class="page-subtitle">
          Manage your personal information and profile picture.
        </p>
      </div>
    </div>

    <section class="profile-card">
      <div v-if="successMessage" class="alert-box alert-box--success" role="status">
        {{ successMessage }}
      </div>
      <div v-if="errorMessage" class="alert-box alert-box--error" role="alert">
        {{ errorMessage }}
      </div>

      <!-- Bagian Foto Profil -->
      <div class="avatar-section">
        <UserAvatar
          :name="name || authState.user?.name"
          :avatar-url="displayedAvatarUrl"
          :size="88"
        />

        <div class="avatar-controls">
          <h2 class="avatar-heading">
            {{ authState.user?.name || name || 'User' }}
          </h2>
          <p class="avatar-hint">
            Gunakan gambar JPG, PNG, atau WebP dengan ukuran maksimal 2 MB.
          </p>

          <input
            ref="fileInputRef"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            class="hidden-file-input"
            @change="handleFileChange"
          />

          <div class="avatar-btn-row">
            <button
              type="button"
              class="photo-btn photo-btn--upload"
              :disabled="saving"
              @click="triggerFilePicker"
            >
              Upload Photo
            </button>

            <button
              v-if="canRemovePhoto"
              type="button"
              class="photo-btn photo-btn--remove"
              :disabled="saving"
              @click="handleRemovePhoto"
            >
              Remove Photo
            </button>
          </div>
        </div>
      </div>

      <form class="profile-form" @submit.prevent="handleSubmit" novalidate>
        <div class="form-field">
          <label class="form-label" for="profile-name">Full Name</label>
          <input
            id="profile-name"
            v-model="name"
            type="text"
            class="form-input"
            placeholder="Masukkan nama lengkap"
            maxlength="100"
            required
          />
        </div>

        <div class="form-grid-two">
          <div class="form-field">
            <label class="form-label" for="profile-email">Email Address</label>
            <input
              id="profile-email"
              :value="authState.user?.email || ''"
              type="email"
              class="form-input form-input--readonly"
              readonly
            />
            <span class="field-note"
              >Email digunakan sebagai identitas akun dan tidak dapat diubah.</span
            >
          </div>

          <div class="form-field">
            <label class="form-label" for="profile-joined">Member Since</label>
            <input
              id="profile-joined"
              :value="formatJoinedDate(authState.user?.created_at)"
              type="text"
              class="form-input form-input--readonly"
              readonly
            />
          </div>
        </div>

        <div class="form-actions">
          <button
            v-if="hasUnsavedChanges"
            type="button"
            class="action-pill action-pill--secondary"
            :disabled="saving"
            @click="handleReset"
          >
            Cancel
          </button>

          <button
            type="submit"
            class="action-pill action-pill--primary"
            :disabled="saving || !hasUnsavedChanges"
          >
            {{ saving ? 'Saving...' : 'Save Changes' }}
          </button>
        </div>
      </form>
    </section>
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

.profile-card {
  max-width: 680px;
  background-color: var(--color-white);
  border-radius: 18px;
  padding: 26px 28px;
  box-shadow: 0 6px 20px rgba(30, 134, 146, 0.06);
  border: 1px solid rgba(226, 232, 240, 0.7);
}

.alert-box {
  padding: 11px 14px;
  border-radius: 12px;
  font-size: 13px;
  margin-bottom: 18px;
}

.alert-box--success {
  background-color: var(--color-info-bg);
  border: 1px solid var(--color-info-border);
  color: var(--color-info-text);
}

.alert-box--error {
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-border);
  color: var(--color-error-text);
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 20px;
  padding-bottom: 22px;
  margin-bottom: 22px;
  border-bottom: 1px solid #eef2f6;
}

.avatar-controls {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.avatar-heading {
  margin: 0;
  font-size: 15.5px;
  font-weight: 700;
  color: var(--color-text);
}

.avatar-hint {
  margin: 0 0 6px;
  font-size: 12px;
  font-weight: 300;
  color: var(--color-text-muted);
}

.hidden-file-input {
  display: none;
}

.avatar-btn-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.photo-btn {
  height: 36px;
  padding: 0 16px;
  border-radius: 9999px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.photo-btn--upload {
  border: 1px solid var(--color-primary);
  background-color: var(--color-white);
  color: var(--color-primary);
}

.photo-btn--upload:hover:not(:disabled) {
  background-color: #eef7f8;
}

.photo-btn--remove {
  border: 1px solid #fecaca;
  background-color: #fef2f2;
  color: #dc2626;
}

.photo-btn--remove:hover:not(:disabled) {
  background-color: #fee2e2;
}

.profile-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-grid-two {
  display: grid;
  grid-template-columns: 1.3fr 1fr;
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

.form-input {
  width: 100%;
  height: 42px;
  padding: 0 14px;
  border: 1px solid #e2ecef;
  border-radius: 12px;
  background-color: var(--color-white);
  font-size: 13px;
  font-weight: 400;
  color: var(--color-text);
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.form-input:focus:not(.form-input--readonly) {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(30, 134, 146, 0.12);
}

.form-input--readonly {
  background-color: #f4f8f9;
  color: var(--color-text-muted);
  cursor: default;
}

.field-note {
  font-size: 11px;
  color: var(--color-text-subtle);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 6px;
}

.action-pill {
  height: 42px;
  padding: 0 22px;
  border-radius: 9999px;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, opacity 0.15s ease;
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

@media (max-width: 600px) {
  .profile-card {
    padding: 20px 16px;
  }

  .avatar-section {
    flex-direction: column;
    align-items: flex-start;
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
}
</style>
