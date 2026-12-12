<script setup>
import AppIcon from '@/components/common/AppIcon.vue';

defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  task: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(['close', 'edit']);

const statusLabels = {
  todo: 'To do',
  in_progress: 'In Progress',
  completed: 'Completed',
};

const priorityLabels = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

function formatDateTime(dateString) {
  if (!dateString) return 'Tanpa deadline';
  return new Date(dateString).toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
</script>

<template>
  <div
    v-if="open && task"
    class="detail-backdrop"
    role="dialog"
    aria-modal="true"
    @click.self="emit('close')"
  >
    <div class="detail-card">
      <div class="detail-top">
        <div class="detail-badges">
          <span class="pill-badge" :class="`priority-${task.priority}`">
            {{ priorityLabels[task.priority] || task.priority }} Priority
          </span>
          <span class="pill-badge status-badge">
            {{ statusLabels[task.status] || task.status }}
          </span>
          <span v-if="task.is_overdue" class="pill-badge overdue-badge">
            Overdue
          </span>
        </div>

        <button
          type="button"
          class="close-btn"
          aria-label="Tutup detail"
          @click="emit('close')"
        >
          <AppIcon name="close" :size="18" />
        </button>
      </div>

      <h2 class="detail-title">{{ task.title }}</h2>

      <div class="detail-meta-grid">
        <div class="detail-meta-box">
          <span class="detail-meta-label">Deadline</span>
          <span class="detail-meta-value">{{
            formatDateTime(task.deadline)
          }}</span>
        </div>
        <div class="detail-meta-box">
          <span class="detail-meta-label">Dibuat Pada</span>
          <span class="detail-meta-value">{{
            formatDateTime(task.created_at)
          }}</span>
        </div>
      </div>

      <div class="detail-desc-block">
        <span class="detail-meta-label">Description</span>
        <p class="detail-desc">
          {{ task.description || 'Tidak ada deskripsi tambahan.' }}
        </p>
      </div>

      <div class="detail-actions">
        <button
          type="button"
          class="detail-btn detail-btn--secondary"
          @click="emit('close')"
        >
          Close
        </button>
        <button
          type="button"
          class="detail-btn detail-btn--primary"
          @click="emit('edit', task)"
        >
          <AppIcon name="edit" :size="15" />
          <span>Edit Task</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.detail-backdrop {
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

.detail-card {
  width: 100%;
  max-width: 520px;
  background-color: var(--color-white);
  border-radius: 22px;
  padding: 26px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.22);
}

.detail-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.detail-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.pill-badge {
  padding: 4px 10px;
  border-radius: 9999px;
  font-size: 11.5px;
  font-weight: 600;
}

.priority-high {
  background-color: #fef2f2;
  color: #dc2626;
}

.priority-medium {
  background-color: #fffbeb;
  color: #d97706;
}

.priority-low {
  background-color: #f0fdf4;
  color: #16a34a;
}

.status-badge {
  background-color: #eef7f8;
  color: var(--color-primary);
}

.overdue-badge {
  background-color: #dc2626;
  color: var(--color-white);
}

.close-btn {
  border: none;
  background: transparent;
  color: var(--color-text-muted);
  cursor: pointer;
  padding: 4px;
  display: inline-flex;
}

.detail-title {
  margin: 0 0 16px;
  font-size: 21px;
  font-weight: 700;
  color: var(--color-text);
  line-height: 1.3;
}

.detail-meta-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 16px;
}

.detail-meta-box {
  padding: 12px 14px;
  border-radius: 12px;
  background-color: #f4f8f9;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-meta-label {
  font-size: 11px;
  font-weight: 500;
  color: var(--color-text-subtle);
}

.detail-meta-value {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text);
}

.detail-desc-block {
  padding: 14px;
  border-radius: 12px;
  background-color: #f9fbfc;
  border: 1px solid #eef2f6;
  margin-bottom: 20px;
}

.detail-desc {
  margin: 6px 0 0;
  font-size: 13.5px;
  font-weight: 300;
  color: var(--color-text);
  line-height: 1.6;
  white-space: pre-wrap;
}

.detail-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.detail-btn {
  height: 40px;
  padding: 0 18px;
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.detail-btn--primary {
  border: none;
  background-color: var(--color-primary);
  color: var(--color-white);
}

.detail-btn--primary:hover {
  background-color: var(--color-primary-hover);
}

.detail-btn--secondary {
  border: 1px solid var(--color-border);
  background-color: var(--color-white);
  color: var(--color-text);
}

@media (max-width: 500px) {
  .detail-meta-grid {
    grid-template-columns: 1fr;
  }
}
</style>
