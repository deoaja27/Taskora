<script setup>
import AppIcon from '@/components/common/AppIcon.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';

defineProps({
  requests: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
  processingId: {
    type: Number,
    default: null,
  },
});

const emit = defineEmits(['review', 'refresh']);

const avatarPalette = ['#1e8692', '#fb7185', '#0d9488', '#6366f1', '#d97706'];

function formatRequestedDate(dateString) {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
</script>

<template>
  <div class="requests-tab">
    <div class="requests-head">
      <p class="requests-count-text">Pending Requests : {{ requests.length }}</p>

      <button
        type="button"
        class="refresh-btn"
        :disabled="loading"
        @click="emit('refresh')"
      >
        <AppIcon name="refresh" :size="14" />
        <span>{{ loading ? 'Memuat...' : 'Refresh' }}</span>
      </button>
    </div>

    <div v-if="loading && requests.length === 0" class="requests-empty">
      Memuat daftar permintaan bergabung...
    </div>

    <div v-else-if="requests.length === 0" class="requests-empty">
      <p class="empty-title">Belum ada permintaan bergabung</p>
      <p class="empty-sub">
        Calon anggota yang memasukkan Invitation Code team ini akan muncul di
        sini untuk Anda tinjau.
      </p>
    </div>

    <div v-else class="requests-list">
      <article
        v-for="(req, idx) in requests"
        :key="req.id"
        class="request-card"
      >
        <div class="request-person">
          <UserAvatar
            :name="req.user_name"
            :avatar-url="req.user_avatar_url"
            :size="50"
            :bg-color="avatarPalette[idx % avatarPalette.length]"
          />

          <div class="person-details">
            <span class="person-name">{{ req.user_name }}</span>
            <span class="person-email">{{ req.user_email }}</span>
            <span class="request-time">
              Diajukan {{ formatRequestedDate(req.created_at) }}
            </span>
          </div>
        </div>

        <div class="request-actions">
          <button
            type="button"
            class="req-btn req-btn--reject"
            :disabled="processingId === req.id"
            @click="emit('review', { request: req, action: 'reject' })"
          >
            Reject
          </button>

          <button
            type="button"
            class="req-btn req-btn--approve"
            :disabled="processingId === req.id"
            @click="emit('review', { request: req, action: 'approve' })"
          >
            {{ processingId === req.id ? 'Processing...' : 'Approve' }}
          </button>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.requests-tab {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.requests-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.requests-count-text {
  margin: 0;
  font-size: 13px;
  font-weight: 400;
  color: var(--color-text-muted);
}

.refresh-btn {
  height: 32px;
  padding: 0 13px;
  border: 1px solid #dce8ea;
  border-radius: 9999px;
  background-color: var(--color-white);
  color: var(--color-text-muted);
  font-size: 12px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease;
}

.refresh-btn:hover:not(:disabled) {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.requests-empty {
  background-color: #eaf1f3;
  border-radius: 16px;
  padding: 40px 20px;
  text-align: center;
  color: var(--color-text-muted);
  font-size: 13px;
}

.empty-title {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 700;
  color: var(--color-text);
}

.empty-sub {
  margin: 0;
  font-size: 12.5px;
  color: var(--color-text-muted);
}

.requests-list {
  background-color: #eaf1f3;
  border-radius: 18px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.request-card {
  background-color: var(--color-white);
  border: 1px solid rgba(30, 134, 146, 0.22);
  border-radius: 15px;
  padding: 14px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  box-shadow: 0 3px 10px rgba(30, 134, 146, 0.04);
}

.request-person {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.person-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.person-name {
  font-size: 14.5px;
  font-weight: 700;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.person-email {
  font-size: 12px;
  font-weight: 400;
  color: var(--color-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.request-time {
  font-size: 11px;
  font-weight: 300;
  color: var(--color-text-subtle);
}

.request-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.req-btn {
  height: 36px;
  padding: 0 18px;
  border-radius: 9999px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, opacity 0.15s ease;
}

.req-btn--approve {
  border: none;
  background-color: var(--color-primary);
  color: var(--color-white);
}

.req-btn--approve:hover:not(:disabled) {
  background-color: var(--color-primary-hover);
}

.req-btn--reject {
  border: 1px solid #fecaca;
  background-color: #fef2f2;
  color: #dc2626;
}

.req-btn--reject:hover:not(:disabled) {
  background-color: #fee2e2;
}

.req-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 620px) {
  .request-card {
    flex-direction: column;
    align-items: stretch;
  }

  .request-actions {
    width: 100%;
    padding-top: 8px;
    border-top: 1px solid #f1f5f9;
  }

  .req-btn {
    flex: 1;
  }
}
</style>
