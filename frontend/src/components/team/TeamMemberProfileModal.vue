<script setup>
import { computed, ref, watch } from 'vue';
import AppIcon from '@/components/common/AppIcon.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  member: {
    type: Object,
    default: null,
  },
  tasks: {
    type: Array,
    default: () => [],
  },
  currentUserRole: {
    type: String,
    default: 'member',
  },
  roleUpdating: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits([
  'close',
  'add-task-for-member',
  'toggle-role',
  'kick-member',
  'open-task-detail',
]);

const actionMenuOpen = ref(false);

watch(
  () => [props.open, props.member],
  () => {
    actionMenuOpen.value = false;
  }
);

const roleLabels = {
  owner: 'Owner',
  manager: 'Manager',
  member: 'Member',
};

const priorityLabels = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

const statusLabels = {
  todo: 'To do',
  in_progress: 'In Progress',
  completed: 'Completed',
};

const canManageTeam = computed(() =>
  ['owner', 'manager'].includes(props.currentUserRole)
);

const canChangeRole = computed(() => {
  if (!props.member) return false;
  return props.currentUserRole === 'owner' && props.member.role !== 'owner';
});

const canKickMember = computed(() => {
  if (!props.member) return false;
  if (props.member.role === 'owner') return false;
  if (props.currentUserRole === 'owner') return true;
  if (props.currentUserRole === 'manager' && props.member.role === 'member') {
    return true;
  }
  return false;
});

const nextRoleLabel = computed(() => {
  if (!props.member) return '';
  return props.member.role === 'manager'
    ? 'Jadikan Member'
    : 'Jadikan Manager';
});

const memberTasks = computed(() => {
  if (!props.member) return [];
  return props.tasks.filter((t) => t.assigned_to === props.member.user_id);
});

const memberStats = computed(() => {
  const list = memberTasks.value;
  const total = list.length;
  const completed = list.filter((t) => t.status === 'completed').length;
  const in_progress = list.filter((t) => t.status === 'in_progress').length;
  const todo = list.filter((t) => t.status === 'todo').length;
  const overdue = list.filter((t) => t.is_overdue).length;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    total,
    completed,
    in_progress,
    todo,
    overdue,
    percentage,
  };
});

function handleAddTask() {
  actionMenuOpen.value = false;
  emit('add-task-for-member', props.member);
}

function handleToggleRole() {
  actionMenuOpen.value = false;
  emit('toggle-role', props.member);
}

function handleKick() {
  actionMenuOpen.value = false;
  emit('kick-member', props.member);
}
</script>

<template>
  <div
    v-if="open && member"
    class="profile-modal-backdrop"
    role="dialog"
    aria-modal="true"
    @click.self="emit('close')"
  >
    <div class="profile-modal-card" @click="actionMenuOpen = false">
      <!-- Header Profil Member -->
      <div class="profile-header">
        <div class="profile-identity">
          <UserAvatar
            :name="member.name"
            :avatar-url="member.avatar_url"
            :size="84"
            bg-color="#fb7185"
          />

          <div class="profile-title-wrap">
            <div class="name-and-menu">
              <h2 class="profile-name">{{ member.name }}</h2>

              <!-- Titik Tiga Khusus Owner & Manager -->
              <div
                v-if="canManageTeam"
                class="menu-anchor"
                @click.stop
              >
                <button
                  type="button"
                  class="dots-trigger"
                  aria-label="Aksi member"
                  @click="actionMenuOpen = !actionMenuOpen"
                >
                  <AppIcon name="dots-vertical" :size="18" />
                </button>

                <div v-if="actionMenuOpen" class="member-action-menu">
                  <button
                    type="button"
                    class="menu-item"
                    @click="handleAddTask"
                  >
                    <AppIcon name="plus" :size="14" />
                    <span>Tambah Task</span>
                  </button>

                  <button
                    v-if="canChangeRole"
                    type="button"
                    class="menu-item"
                    :disabled="roleUpdating"
                    @click="handleToggleRole"
                  >
                    <AppIcon name="refresh" :size="14" />
                    <span>{{ nextRoleLabel }}</span>
                  </button>

                  <button
                    v-if="canKickMember"
                    type="button"
                    class="menu-item menu-item--danger"
                    @click="handleKick"
                  >
                    <AppIcon name="logout" :size="14" />
                    <span>Kick Member</span>
                  </button>
                </div>
              </div>
            </div>

            <span class="role-pill">
              {{ roleLabels[member.role] || member.role }}
            </span>
          </div>
        </div>

        <button
          type="button"
          class="close-modal-btn"
          aria-label="Tutup modal profil"
          @click="emit('close')"
        >
          <AppIcon name="close" :size="19" />
        </button>
      </div>

      <!-- Bento Statistik 5 Kotak -->
      <div class="member-bento">
        <div class="m-tile m-tile--total">
          <span class="m-label">Total<br />Task</span>
          <strong class="m-val m-val--xl">{{ memberStats.total }}</strong>
        </div>

        <div class="m-tile m-tile--neutral m-tile--progress">
          <span class="m-label">In Progress</span>
          <strong class="m-val">{{ memberStats.in_progress }}</strong>
        </div>

        <div class="m-tile m-tile--neutral m-tile--todo">
          <span class="m-label">To do</span>
          <strong class="m-val">{{ memberStats.todo }}</strong>
        </div>

        <div class="m-tile m-tile--completed">
          <span class="m-label">Completed</span>
          <strong class="m-val">{{ memberStats.completed }}</strong>
        </div>

        <div class="m-tile m-tile--overdue">
          <span class="m-label">Overdue</span>
          <strong class="m-val">{{ memberStats.overdue }}</strong>
        </div>
      </div>

      <!-- Full Width Progress Bar -->
      <div class="full-progress-wrap">
        <div class="full-pct-row">
          <span class="full-pct-text">{{ memberStats.percentage }}%</span>
        </div>
        <div class="full-track">
          <div
            class="full-fill"
            :style="{ width: `${memberStats.percentage}%` }"
          ></div>
        </div>
      </div>

      <!-- Daftar Task Milik Member -->
      <div class="member-tasks-section">
        <h3 class="tasks-heading">Task</h3>

        <div v-if="memberTasks.length === 0" class="tasks-empty">
          Belum ada tugas yang ditugaskan kepada {{ member.name }}.
        </div>

        <div v-else class="member-tasks-list">
          <article
            v-for="task in memberTasks"
            :key="task.id"
            class="member-task-row"
            @click="emit('open-task-detail', task)"
          >
            <span class="row-title">{{ task.title }}</span>

            <div class="row-meta">
              <div class="row-col">
                <span class="row-col-label">Assign by</span>
                <span class="row-col-val">{{ task.created_by_name }}</span>
              </div>

              <div class="row-col">
                <span class="row-col-label">Priority</span>
                <span
                  class="row-col-val"
                  :class="`priority-${task.priority}`"
                >
                  {{ priorityLabels[task.priority] || task.priority }}
                </span>
              </div>

              <div class="row-col">
                <span class="row-col-label">Status</span>
                <span class="row-col-val" :class="`status-${task.status}`">
                  {{ statusLabels[task.status] || task.status }}
                </span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.profile-modal-backdrop {
  position: fixed;
  inset: 0;
  background-color: rgba(15, 23, 42, 0.42);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 16px;
  z-index: 60;
}

.profile-modal-card {
  width: 100%;
  max-width: 650px;
  max-height: 90vh;
  overflow-y: auto;
  background-color: var(--color-white);
  border-radius: 24px;
  padding: 28px 30px;
  box-shadow: 0 24px 64px rgba(15, 23, 42, 0.24);
}

.profile-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 22px;
}

.profile-identity {
  display: flex;
  align-items: center;
  gap: 18px;
  min-width: 0;
}

.profile-title-wrap {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.name-and-menu {
  display: flex;
  align-items: center;
  gap: 6px;
}

.profile-name {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: var(--color-text);
  line-height: 1.2;
}

.role-pill {
  padding: 2px 12px;
  border: 1px solid #374151;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 500;
  color: var(--color-text);
}

.close-modal-btn {
  border: none;
  background: transparent;
  color: var(--color-text-muted);
  cursor: pointer;
  padding: 4px;
  display: inline-flex;
}

.close-modal-btn:hover {
  color: var(--color-text);
}

/* Action Menu Titik Tiga */
.menu-anchor {
  position: relative;
}

.dots-trigger {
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

.dots-trigger:hover {
  background-color: #f1f5f9;
  color: var(--color-text);
}

.member-action-menu {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  width: 175px;
  padding: 6px;
  border-radius: 12px;
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  box-shadow: 0 14px 30px rgba(15, 23, 42, 0.16);
  z-index: 30;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.menu-item {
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

.menu-item:hover:not(:disabled) {
  background-color: #f4f8f9;
  color: var(--color-primary);
}

.menu-item--danger {
  color: #dc2626;
}

.menu-item--danger:hover:not(:disabled) {
  background-color: #fef2f2;
  color: #b91c1c;
}

.menu-item:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Bento Stats */
.member-bento {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  grid-template-rows: 74px 74px;
  gap: 10px;
  margin-bottom: 10px;
}

.m-tile {
  border-radius: 16px;
  padding: 14px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.m-tile--total {
  grid-column: 1;
  grid-row: 1 / 3;
  background-color: var(--color-primary);
  color: var(--color-white);
  flex-direction: column;
  align-items: stretch;
}

.m-tile--progress {
  grid-column: 2;
  grid-row: 1;
}

.m-tile--todo {
  grid-column: 2;
  grid-row: 2;
}

.m-tile--completed {
  grid-column: 3;
  grid-row: 1;
  background-color: #159e30;
  color: var(--color-white);
}

.m-tile--overdue {
  grid-column: 3;
  grid-row: 2;
  background-color: #c93333;
  color: var(--color-white);
}

.m-tile--neutral {
  background-color: #eaf1f3;
  color: var(--color-text);
}

.m-label {
  font-size: 13px;
  font-weight: 500;
  align-self: flex-start;
  line-height: 1.25;
}

.m-val {
  font-size: 32px;
  font-weight: 600;
  line-height: 1;
}

.m-val--xl {
  font-size: 46px;
  align-self: flex-end;
}

/* Full Progress Bar */
.full-progress-wrap {
  margin-bottom: 18px;
}

.full-pct-row {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 4px;
}

.full-pct-text {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--color-text);
}

.full-track {
  width: 100%;
  height: 9px;
  border-radius: 9999px;
  background-color: #dde5e7;
  overflow: hidden;
}

.full-fill {
  height: 100%;
  border-radius: 9999px;
  background-color: var(--color-primary);
  transition: width 0.25s ease;
}

/* Tasks List */
.tasks-heading {
  margin: 0 0 10px;
  font-size: 16px;
  font-weight: 700;
  color: var(--color-text);
}

.tasks-empty {
  padding: 24px 12px;
  border: 1px dashed #dce6e8;
  border-radius: 14px;
  text-align: center;
  font-size: 12.5px;
  color: var(--color-text-muted);
}

.member-tasks-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 250px;
  overflow-y: auto;
  padding-right: 2px;
}

.member-task-row {
  border: 1px solid #e2ecef;
  border-radius: 13px;
  padding: 12px 16px;
  background-color: var(--color-white);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.member-task-row:hover {
  border-color: var(--color-primary);
  background-color: #f8fcfd;
}

.row-title {
  flex: 1;
  min-width: 0;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.row-meta {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-shrink: 0;
}

.row-col {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 64px;
}

.row-col-label {
  font-size: 10px;
  color: var(--color-text-subtle);
}

.row-col-val {
  font-size: 11px;
  font-weight: 500;
  color: var(--color-text);
  white-space: nowrap;
}

.priority-high {
  color: #ef4444;
}

.priority-medium {
  color: #d97706;
}

.priority-low {
  color: #16a34a;
}

.status-completed {
  color: #16a34a;
}

.status-in_progress {
  color: var(--color-primary);
}

.status-todo {
  color: var(--color-text);
}

@media (max-width: 640px) {
  .profile-modal-card {
    padding: 20px 16px;
  }

  .member-bento {
    grid-template-columns: 1fr 1fr;
    grid-template-rows: auto;
  }

  .m-tile--total,
  .m-tile--progress,
  .m-tile--todo,
  .m-tile--completed,
  .m-tile--overdue {
    grid-column: auto;
    grid-row: auto;
    flex-direction: row;
    align-items: center;
    min-height: 66px;
  }

  .m-tile--total {
    grid-column: 1 / -1;
  }

  .m-val,
  .m-val--xl {
    font-size: 26px;
    align-self: center;
  }

  .member-task-row {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }

  .row-meta {
    justify-content: space-between;
    gap: 10px;
  }

  .row-col {
    min-width: 0;
  }
}
</style>
