<script setup>
import { ref, watch } from 'vue';
import AppIcon from '@/components/common/AppIcon.vue';

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  team: {
    type: Object,
    default: null,
  },
  submitting: {
    type: Boolean,
    default: false,
  },
  errorMessage: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['close', 'submit', 'request-delete']);

const name = ref('');
const description = ref('');
const localError = ref('');

watch(
  () => [props.open, props.team],
  ([isOpen]) => {
    if (!isOpen) return;
    localError.value = '';
    name.value = props.team?.name || '';
    description.value = props.team?.description || '';
  },
  { immediate: true }
);

function handleSubmit() {
  localError.value = '';
  const cleanName = name.value.trim();

  if (cleanName.length < 2 || cleanName.length > 100) {
    localError.value = 'Nama team harus antara 2 hingga 100 karakter.';
    return;
  }

  emit('submit', {
    name: cleanName,
    description: description.value.trim(),
  });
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
      <h2 class="modal-title">Edit Team</h2>

      <div v-if="localError || errorMessage" class="modal-alert" role="alert">
        {{ localError || errorMessage }}
      </div>

      <form class="modal-form" @submit.prevent="handleSubmit" novalidate>
        <div class="modal-field">
          <label class="modal-label" for="edit-team-name">Team Name</label>
          <input
            id="edit-team-name"
            v-model="name"
            type="text"
            class="modal-input"
            placeholder="click here to edit team name"
            maxlength="100"
            required
          />
        </div>

        <div class="modal-field">
          <label class="modal-label" for="edit-team-desc">Description</label>
          <textarea
            id="edit-team-desc"
            v-model="description"
            class="modal-textarea"
            placeholder="click here to edit team description"
            rows="4"
          ></textarea>
        </div>

        <div class="modal-actions">
          <button
            type="submit"
            class="modal-btn modal-btn--primary"
            :disabled="submitting"
          >
            {{ submitting ? 'Saving...' : 'Save' }}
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
      </form>

      <div class="danger-zone">
        <div class="danger-text">
          <span class="danger-title">Delete Team</span>
          <span class="danger-desc">
            Menghapus team secara permanen beserta seluruh tugas di dalamnya.
          </span>
        </div>
        <button
          type="button"
          class="delete-team-btn"
          :disabled="submitting"
          @click="emit('request-delete')"
        >
          <AppIcon name="trash" :size="14" />
          <span>Delete Team</span>
        </button>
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
  max-width: 520px;
  background-color: #f4f8f9;
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 22px;
  padding: 28px 28px 22px;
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

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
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

.modal-input,
.modal-textarea {
  width: 100%;
  border: 1px solid #e2ecef;
  border-radius: 12px;
  background-color: var(--color-white);
  font-size: 13px;
  font-weight: 300;
  color: var(--color-text);
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.modal-input {
  height: 40px;
  padding: 0 14px;
}

.modal-textarea {
  padding: 12px 14px;
  resize: vertical;
  min-height: 98px;
  line-height: 1.5;
}

.modal-input::placeholder,
.modal-textarea::placeholder {
  color: #b0b7c3;
}

.modal-input:focus,
.modal-textarea:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(30, 134, 146, 0.12);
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

.modal-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.danger-zone {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #e2ecef;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.danger-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.danger-title {
  font-size: 12.5px;
  font-weight: 700;
  color: #dc2626;
}

.danger-desc {
  font-size: 11.5px;
  font-weight: 300;
  color: var(--color-text-muted);
}

.delete-team-btn {
  height: 36px;
  padding: 0 14px;
  border: 1px solid #fecaca;
  border-radius: 9999px;
  background-color: #fef2f2;
  color: #dc2626;
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  flex-shrink: 0;
}

.delete-team-btn:hover:not(:disabled) {
  background-color: #fee2e2;
}

@media (max-width: 560px) {
  .modal-card {
    padding: 22px 18px;
  }

  .danger-zone {
    flex-direction: column;
    align-items: stretch;
  }

  .delete-team-btn {
    justify-content: center;
  }
}
</style>
