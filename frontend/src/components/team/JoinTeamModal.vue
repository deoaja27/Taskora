<script setup>
import { ref, watch } from 'vue';
import {
  previewTeamByInviteCode,
  requestJoinTeam,
} from '@/services/teamService';

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['close', 'requested']);

const inviteCode = ref('');
const previewTeam = ref(null);
const checking = ref(false);
const submitting = ref(false);
const errorMessage = ref('');

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return;
    inviteCode.value = '';
    previewTeam.value = null;
    checking.value = false;
    submitting.value = false;
    errorMessage.value = '';
  }
);

async function handleCheckCode() {
  errorMessage.value = '';
  const cleanCode = inviteCode.value.trim();

  if (!cleanCode) {
    errorMessage.value = 'Invitation code wajib diisi.';
    return;
  }

  checking.value = true;
  try {
    const data = await previewTeamByInviteCode(cleanCode);
    previewTeam.value = data.team;
  } catch (error) {
    previewTeam.value = null;
    errorMessage.value =
      error.response?.data?.message || 'Invitation code tidak ditemukan.';
  } finally {
    checking.value = false;
  }
}

function resetPreview() {
  previewTeam.value = null;
  errorMessage.value = '';
}

async function handleSendRequest() {
  if (!previewTeam.value) return;
  errorMessage.value = '';
  submitting.value = true;
  try {
    const result = await requestJoinTeam(inviteCode.value.trim());
    emit('requested', result.team?.name || previewTeam.value.name);
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || 'Gagal mengirim permintaan bergabung.';
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div
    v-if="open"
    class="modal-backdrop"
    role="dialog"
    aria-modal="true"
    @click.self="emit('close')"
  >
    <div class="modal-card">
      <h2 class="modal-title">Join Team</h2>

      <div v-if="errorMessage" class="modal-alert" role="alert">
        {{ errorMessage }}
      </div>

      <!-- Langkah 1: Input Invitation Code -->
      <form
        v-if="!previewTeam"
        class="modal-form"
        @submit.prevent="handleCheckCode"
        novalidate
      >
        <div class="modal-field">
          <label class="modal-label" for="join-code">Invitation Code</label>
          <input
            id="join-code"
            v-model="inviteCode"
            type="text"
            class="modal-input modal-code-input"
            placeholder="e.g. 9A4039C7"
            maxlength="20"
            required
          />
          <p class="modal-hint">
            Masukkan kode undangan untuk melihat informasi Team sebelum mengirim
            permintaan bergabung.
          </p>
        </div>

        <div class="modal-actions">
          <button
            type="submit"
            class="modal-btn modal-btn--primary"
            :disabled="checking"
          >
            {{ checking ? 'Checking...' : 'Check Team' }}
          </button>
          <button
            type="button"
            class="modal-btn modal-btn--secondary"
            :disabled="checking"
            @click="emit('close')"
          >
            Cancel
          </button>
        </div>
      </form>

      <!-- Langkah 2: Preview Info Team & Kirim Permintaan -->
      <div v-else class="preview-step">
        <div class="team-preview-box">
          <h3 class="preview-name">{{ previewTeam.name }}</h3>
          <p class="preview-desc">
            {{ previewTeam.description || 'Tidak ada deskripsi team.' }}
          </p>
          <div class="preview-meta">
            <span>Owner: <strong>{{ previewTeam.owner_name }}</strong></span>
            <span>{{ previewTeam.member_count }} Anggota</span>
          </div>
        </div>

        <div
          v-if="previewTeam.already_member"
          class="modal-info-note"
          role="status"
        >
          Anda sudah menjadi anggota dari team ini.
        </div>
        <div
          v-else-if="previewTeam.has_pending_request"
          class="modal-info-note"
          role="status"
        >
          Anda sudah mengirim permintaan bergabung dan sedang menunggu persetujuan
          Owner/Manager.
        </div>

        <div class="modal-actions">
          <button
            v-if="!previewTeam.already_member && !previewTeam.has_pending_request"
            type="button"
            class="modal-btn modal-btn--primary"
            :disabled="submitting"
            @click="handleSendRequest"
          >
            {{ submitting ? 'Sending...' : 'Send Join Request' }}
          </button>
          <button
            type="button"
            class="modal-btn modal-btn--secondary"
            :disabled="submitting"
            @click="resetPreview"
          >
            Ganti Kode
          </button>
          <button
            type="button"
            class="modal-btn modal-btn--secondary"
            :disabled="submitting"
            @click="emit('close')"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background-color: rgba(15, 23, 42, 0.38);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 16px;
  z-index: 60;
}

.modal-card {
  width: 100%;
  max-width: 500px;
  background-color: #f4f8f9;
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 22px;
  padding: 28px 28px 24px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.22);
}

.modal-title {
  margin: 0 0 18px;
  font-size: 24px;
  font-weight: 700;
  color: var(--color-text);
}

.modal-alert {
  padding: 10px 14px;
  border-radius: 10px;
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-border);
  color: var(--color-error-text);
  font-size: 12.5px;
  margin-bottom: 14px;
}

.modal-info-note {
  padding: 10px 14px;
  border-radius: 10px;
  background-color: var(--color-info-bg);
  border: 1px solid var(--color-info-border);
  color: var(--color-info-text);
  font-size: 12.5px;
  margin-bottom: 14px;
}

.modal-form,
.preview-step {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.modal-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.modal-label {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--color-text);
}

.modal-input {
  width: 100%;
  height: 40px;
  padding: 0 14px;
  border: 1px solid #e2ecef;
  border-radius: 12px;
  background-color: var(--color-white);
  font-size: 13px;
  font-weight: 300;
  color: var(--color-text);
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.modal-code-input {
  text-transform: uppercase;
  font-weight: 500;
  letter-spacing: 0.06em;
}

.modal-input::placeholder {
  color: #b0b7c3;
  text-transform: none;
  letter-spacing: normal;
}

.modal-input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(30, 134, 146, 0.12);
}

.modal-hint {
  margin: 2px 0 0;
  font-size: 11.5px;
  color: var(--color-text-muted);
  line-height: 1.45;
}

.team-preview-box {
  background-color: var(--color-white);
  border: 1px solid #e2ecef;
  border-radius: 14px;
  padding: 16px;
}

.preview-name {
  margin: 0 0 6px;
  font-size: 17px;
  font-weight: 700;
  color: var(--color-text);
}

.preview-desc {
  margin: 0 0 12px;
  font-size: 12.5px;
  font-weight: 300;
  color: var(--color-text-muted);
  line-height: 1.5;
}

.preview-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--color-text-muted);
  padding-top: 10px;
  border-top: 1px solid #f1f5f9;
}

.modal-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 4px;
}

.modal-btn {
  width: 100%;
  height: 42px;
  border-radius: 9999px;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, opacity 0.15s ease;
}

.modal-btn--primary {
  border: none;
  background-color: var(--color-primary);
  color: var(--color-white);
}

.modal-btn--primary:hover:not(:disabled) {
  background-color: var(--color-primary-hover);
}

.modal-btn--secondary {
  border: 1px solid #e2ecef;
  background-color: var(--color-white);
  color: var(--color-text);
}

.modal-btn--secondary:hover:not(:disabled) {
  background-color: #f8fafc;
}

.modal-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

@media (max-width: 560px) {
  .modal-card {
    padding: 22px 18px;
  }
}
</style>
