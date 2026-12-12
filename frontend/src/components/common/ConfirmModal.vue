<script setup>
defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: 'Konfirmasi Hapus',
  },
  message: {
    type: String,
    default: 'Apakah Anda yakin ingin menghapus item ini?',
  },
  confirmText: {
    type: String,
    default: 'Delete',
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['cancel', 'confirm']);
</script>

<template>
  <div
    v-if="open"
    class="confirm-backdrop"
    role="dialog"
    aria-modal="true"
    @click.self="emit('cancel')"
  >
    <div class="confirm-card">
      <h3 class="confirm-title">{{ title }}</h3>
      <p class="confirm-message">{{ message }}</p>

      <div class="confirm-actions">
        <button
          type="button"
          class="confirm-btn confirm-btn--secondary"
          :disabled="loading"
          @click="emit('cancel')"
        >
          Cancel
        </button>
        <button
          type="button"
          class="confirm-btn confirm-btn--danger"
          :disabled="loading"
          @click="emit('confirm')"
        >
          {{ loading ? 'Deleting...' : confirmText }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.confirm-backdrop {
  position: fixed;
  inset: 0;
  background-color: rgba(15, 23, 42, 0.4);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 70;
}

.confirm-card {
  width: 100%;
  max-width: 400px;
  background-color: var(--color-white);
  border-radius: 20px;
  padding: 24px;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.22);
}

.confirm-title {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 700;
  color: var(--color-text);
}

.confirm-message {
  margin: 0 0 20px;
  font-size: 13.5px;
  font-weight: 400;
  color: var(--color-text-muted);
  line-height: 1.5;
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.confirm-btn {
  height: 38px;
  padding: 0 18px;
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.confirm-btn--secondary {
  border: 1px solid var(--color-border);
  background-color: var(--color-white);
  color: var(--color-text);
}

.confirm-btn--danger {
  border: none;
  background-color: #dc2626;
  color: var(--color-white);
}

.confirm-btn--danger:hover:not(:disabled) {
  background-color: #b91c1c;
}

.confirm-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}
</style>
