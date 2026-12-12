<script setup>
import { computed } from 'vue';
import AppIcon from '@/components/common/AppIcon.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  task: {
    type: Object,
    default: null,
  },
  currentUserId: {
    type: Number,
    default: null,
  },
  canManageTasks: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['close', 'edit', 'delete', 'change-status']);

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

const canUpdateStatus = computed(() => {
  if (!props.task) return false;
  return (
    props.canManageTasks || props.task.assigned_to === props.currentUserId
  );
});

function formatDateTime(dateString) {
  if (!dateString) return 'Tanpa deadline';
  return new Date(dateString).toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function handleStatusChange(event) {
  if (!props.task) return;
  emit('change-status', {
    taskId: props.task.id,
    status: event.target.value,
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
          <span class="detail-meta-label">Assigned to</span>
          <div class="person-row">
            <UserAvatar
              v-if="task.assigned_to"
              :name="task.assigned_to_name"
              :avatar-url="task.assigned_to_avatar_url"
              :size="22"
            />
            <span class="detail-meta-value">
              {{ task.assigned_to_name || 'Unassigned' }}
            </span>
          </div>
        </div>

        <div class="detail-meta-box">
          <span class="detail-meta-label">Assign by</span>
          <div class="person-row">
            <UserAvatar
              :name="task.created_by_name"
              :avatar-url="task.created_by_avatar_url"
              :size="22"
            />
            <span class="detail-meta-value">{{ task.created_by_name }}</span>
          </div>
        </div>

        <div class="detail-meta-box">
          <span class="detail-meta-label">Deadline</span>
          <span class="detail-meta-value">{{
            formatDateTime(task.deadline)
          }}</span>
        </div>

        <div class="detail-meta-box">
          <span class="detail-meta-label">Status</span>
          <select
            v-if="canUpdateStatus"
            :value="task.status"
            class="detail-status-select"
            @change="handleStatusChange"
          >
            <option value="todo">To do</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <span v-else class="detail-meta-value">
            {{ statusLabels[task.status] || task.status }}
          </span>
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
          v-if="canManageTasks"
          type="button"
          class="detail-btn detail-btn--danger"
          @click="emit('delete', task)"
        >
          <AppIcon name="trash" :size="15" />
          <span>Delete</span>
        </button>

        <div class="detail-actions-right">
          <button
            type="button"
            class="detail-btn detail-btn--secondary"
            @click="emit('close')"
          >
            Close
          </button>

          <button
            v-if="canManageTasks"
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
  z-index: 65;
}

.detail-card {
  width: 100%;
  max-width: 540px;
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
  padding: 11px 14px;
  border-radius: 12px;
  background-color: #f4f8f9;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.detail-meta-label {
  font-size: 11px;
  font-weight: 500;
  color: var(--color-text-subtle);
}

.person-row {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.detail-meta-value {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.detail-status-select {
  height: 30px;
  padding: 0 8px;
  border: 1px solid #d5e3e6;
  border-radius: 8px;
  background-color: var(--color-white);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--color-text);
  cursor: pointer;
  outline: none;
}

.detail-status-select:focus {
  border-color: var(--color-primary);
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
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.detail-actions-right {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.detail-btn {
  height: 38px;
  padding: 0 16px;
  border-radius: 9999px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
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

.detail-btn--danger {
  border: 1px solid #fecaca;
  background-color: #fef2f2;
  color: #dc2626;
}

.detail-btn--danger:hover {
  background-color: #fee2e2;
}

@media (max-width: 520px) {
  .detail-meta-grid {
    grid-template-columns: 1fr;
  }
}
</style>
