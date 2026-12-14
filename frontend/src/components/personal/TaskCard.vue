<script setup>
import { onBeforeUnmount, ref, watch } from 'vue';
import AppIcon from '@/components/common/AppIcon.vue';

const props = defineProps({
  task: {
    type: Object,
    required: true,
  },
  menuOpen: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits([
  'open-detail',
  'toggle-menu',
  'edit',
  'delete',
  'change-status',
]);

const isCelebrating = ref(false);
let celebrateTimer = null;

watch(
  () => props.task.status,
  (newStatus, oldStatus) => {
    if (newStatus === 'completed' && oldStatus && oldStatus !== 'completed') {
      isCelebrating.value = false;
      clearTimeout(celebrateTimer);
      requestAnimationFrame(() => {
        isCelebrating.value = true;
        celebrateTimer = setTimeout(() => {
          isCelebrating.value = false;
        }, 950);
      });
    }
  }
);

onBeforeUnmount(() => {
  clearTimeout(celebrateTimer);
});

const priorityLabels = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

function formatDeadline(dateString) {
  if (!dateString) return 'Tanpa deadline';
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function handleQuickToggleComplete() {
  const nextStatus = props.task.status === 'completed' ? 'todo' : 'completed';
  emit('change-status', {
    taskId: props.task.id,
    status: nextStatus,
  });
}

function handleStatusChange(event) {
  emit('change-status', {
    taskId: props.task.id,
    status: event.target.value,
  });
}
</script>

<template>
  <article
    class="task-card"
    :class="{
      'task-card--completed': task.status === 'completed',
      'task-card--celebrating': isCelebrating,
    }"
    @click="emit('open-detail', task)"
  >
    <div class="task-main">
      <div class="task-title-row">
        <button
          type="button"
          class="quick-check-btn"
          :class="{ 'is-checked': task.status === 'completed' }"
          :aria-label="
            task.status === 'completed'
              ? 'Kembalikan tugas ke To do'
              : 'Tandai tugas selesai'
          "
          :title="
            task.status === 'completed'
              ? 'Kembalikan ke To do'
              : 'Tandai selesai'
          "
          @click.stop="handleQuickToggleComplete"
        >
          <AppIcon
            v-if="task.status === 'completed'"
            name="check"
            :size="12"
          />
        </button>

        <h3 class="task-title">{{ task.title }}</h3>
        <span v-if="task.is_overdue" class="overdue-badge">Overdue</span>
      </div>
      <p class="task-desc">
        {{ task.description || 'Tidak ada deskripsi tambahan.' }}
      </p>
    </div>

    <div class="task-meta-group">
      <div class="meta-col">
        <span class="meta-label">Deadline</span>
        <span
          class="meta-value"
          :class="{ 'meta-value--overdue': task.is_overdue }"
        >
          {{ formatDeadline(task.deadline) }}
        </span>
      </div>

      <div class="meta-col">
        <span class="meta-label">Priority</span>
        <span class="meta-value priority-text" :class="`priority-${task.priority}`">
          {{ priorityLabels[task.priority] || task.priority }}
        </span>
      </div>

      <div class="meta-col" @click.stop>
        <label class="meta-label" :for="`status-${task.id}`">Status</label>
        <select
          :id="`status-${task.id}`"
          :value="task.status"
          class="status-select"
          :class="`status-${task.status}`"
          @change="handleStatusChange"
        >
          <option value="todo">To do</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <!-- Menu Titik Tiga + Overlay Edit / Delete -->
      <div class="menu-anchor" data-task-menu @click.stop>
        <button
          type="button"
          class="dots-btn"
          aria-label="Opsi tugas"
          @click="emit('toggle-menu', task.id)"
        >
          <AppIcon name="dots-vertical" :size="18" />
        </button>

        <div v-if="menuOpen" class="task-overlay-menu">
          <button
            type="button"
            class="overlay-menu-item"
            @click="emit('edit', task)"
          >
            <AppIcon name="edit" :size="15" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            class="overlay-menu-item overlay-menu-item--danger"
            @click="emit('delete', task)"
          >
            <AppIcon name="trash" :size="15" />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.task-card {
  position: relative;
  background-color: var(--color-white);
  border-radius: 16px;
  padding: 18px 20px;
  box-shadow: 0 4px 16px rgba(30, 134, 146, 0.05);
  border: 1px solid rgba(226, 232, 240, 0.7);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  cursor: pointer;
  transition: box-shadow 0.15s ease, transform 0.15s ease;
}

.task-card:hover {
  box-shadow: 0 8px 24px rgba(30, 134, 146, 0.1);
}

.task-card--completed {
  background-color: #f8fcf9;
  border-color: rgba(22, 163, 74, 0.24);
}

.task-card--completed .task-title {
  color: var(--color-text-muted);
  text-decoration: line-through;
  text-decoration-color: rgba(22, 163, 74, 0.55);
  text-decoration-thickness: 1.5px;
}

.task-card--celebrating {
  animation: card-complete-pop 0.85s cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes card-complete-pop {
  0% {
    transform: scale(1);
    box-shadow: 0 4px 16px rgba(30, 134, 146, 0.05);
  }
  30% {
    transform: scale(1.018);
    box-shadow:
      0 10px 28px rgba(22, 163, 74, 0.22),
      0 0 0 3px rgba(22, 163, 74, 0.22);
    border-color: #16a34a;
  }
  100% {
    transform: scale(1);
    box-shadow: 0 4px 16px rgba(30, 134, 146, 0.05);
  }
}

.quick-check-btn {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1.8px solid #b6c8cf;
  background-color: var(--color-white);
  color: var(--color-white);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  flex-shrink: 0;
  cursor: pointer;
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease,
    transform 0.15s ease,
    box-shadow 0.18s ease;
}

.quick-check-btn:hover {
  border-color: #16a34a;
  background-color: #f0fdf4;
  transform: scale(1.08);
}

.quick-check-btn.is-checked {
  border-color: #16a34a;
  background-color: #16a34a;
  box-shadow: 0 2px 8px rgba(22, 163, 74, 0.35);
  animation: check-badge-bounce 0.36s cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes check-badge-bounce {
  0% {
    transform: scale(0.65);
  }
  65% {
    transform: scale(1.22);
  }
  100% {
    transform: scale(1);
  }
}

.task-main {
  flex: 1;
  min-width: 0;
}

.task-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}

.task-title {
  margin: 0;
  font-size: 15.5px;
  font-weight: 700;
  color: var(--color-text);
  line-height: 1.3;
}

.overdue-badge {
  padding: 2px 8px;
  border-radius: 9999px;
  background-color: #fef2f2;
  color: #dc2626;
  font-size: 10.5px;
  font-weight: 600;
}

.task-desc {
  margin: 0;
  font-size: 12px;
  font-weight: 300;
  color: var(--color-text-muted);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.task-meta-group {
  display: flex;
  align-items: center;
  gap: 22px;
  flex-shrink: 0;
}

.meta-col {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 82px;
}

.meta-label {
  font-size: 11px;
  font-weight: 400;
  color: var(--color-text-subtle);
}

.meta-value {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--color-text);
}

.meta-value--overdue {
  color: #dc2626;
}

.priority-high {
  color: #dc2626;
}

.priority-medium {
  color: #d97706;
}

.priority-low {
  color: #16a34a;
}

.status-select {
  height: 28px;
  border: 1px solid #cbd9de;
  border-radius: 8px;
  background-color: var(--color-white);
  padding: 0 8px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.status-select:hover,
.status-select:focus {
  box-shadow: 0 0 0 3px rgba(30, 134, 146, 0.1);
}

.status-select option[value='todo'] {
  color: #64748b;
}

.status-select option[value='in_progress'] {
  color: var(--color-primary);
}

.status-select option[value='completed'] {
  color: #16a34a;
}

.status-completed {
  color: #16a34a;
  border-color: #16a34a;
  background-color: #f0fdf4;
}

.status-in_progress {
  color: var(--color-primary);
  border-color: var(--color-primary);
  background-color: #f2f9fa;
}

.status-todo {
  color: #475569;
  border-color: #cbd5e1;
}

.menu-anchor {
  position: relative;
}

.dots-btn {
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--color-text-subtle);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.dots-btn:hover {
  background-color: #f1f5f9;
  color: var(--color-text);
}

.task-overlay-menu {
  position: absolute;
  top: calc(100% + 4px);
  right: 0;
  width: 126px;
  padding: 6px;
  border-radius: 12px;
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.14);
  z-index: 30;
}

.overlay-menu-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border: none;
  border-radius: 8px;
  background: transparent;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--color-text);
  cursor: pointer;
  text-align: left;
}

.overlay-menu-item:hover {
  background-color: #f4f8f9;
}

.overlay-menu-item--danger {
  color: #dc2626;
}

.overlay-menu-item--danger:hover {
  background-color: #fef2f2;
}

@media (max-width: 720px) {
  .task-card {
    flex-direction: column;
    align-items: stretch;
    gap: 14px;
    padding: 16px;
  }

  .task-meta-group {
    justify-content: space-between;
    gap: 10px;
    padding-top: 10px;
    border-top: 1px solid #f1f5f9;
  }

  .meta-col {
    min-width: 0;
  }
}
</style>
