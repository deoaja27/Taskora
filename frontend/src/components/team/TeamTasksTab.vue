<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import AppIcon from '@/components/common/AppIcon.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';
import PersonalProgressCard from '@/components/personal/PersonalProgressCard.vue';

const props = defineProps({
  tasks: {
    type: Array,
    default: () => [],
  },
  members: {
    type: Array,
    default: () => [],
  },
  currentUserId: {
    type: Number,
    default: null,
  },
});

const emit = defineEmits(['open-detail', 'change-status']);

// Filter & Sort untuk "Your Tasks"
const searchQuery = ref('');
const filterStatus = ref('');
const filterPriority = ref('');
const sortKey = ref('deadline_asc');
const filterOpen = ref(false);
const sortOpen = ref(false);

// Filter cepat opsional untuk "Team Tasks"
const teamStatusFilter = ref('');
const teamAssigneeFilter = ref('');

const sortOptions = [
  { key: 'deadline_asc', label: 'Deadline terdekat' },
  { key: 'priority_asc', label: 'Prioritas tertinggi' },
  { key: 'created_desc', label: 'Terbaru dibuat' },
];

const priorityRank = { high: 1, medium: 2, low: 3 };
const priorityLabels = { high: 'High', medium: 'Medium', low: 'Low' };
const statusLabels = {
  todo: 'To do',
  in_progress: 'In Progress',
  completed: 'Completed',
};

const currentSortOption = computed(
  () => sortOptions.find((o) => o.key === sortKey.value) || sortOptions[0]
);

const activeFilterCount = computed(() => {
  let count = 0;
  if (filterStatus.value) count += 1;
  if (filterPriority.value) count += 1;
  return count;
});

// Semua tugas Team yang ditugaskan kepada user saat ini (tanpa filter lokal, untuk Your Progress)
const allMyAssignedTasks = computed(() =>
  props.tasks.filter((t) => t.assigned_to === props.currentUserId)
);

const yourProgress = computed(() => {
  const list = allMyAssignedTasks.value;
  const total = list.length;
  const completed = list.filter((t) => t.status === 'completed').length;
  const in_progress = list.filter((t) => t.status === 'in_progress').length;
  const todo = list.filter((t) => t.status === 'todo').length;
  const overdue = list.filter((t) => t.is_overdue).length;
  const completion_percentage =
    total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    total,
    completed,
    in_progress,
    todo,
    overdue,
    completion_percentage,
  };
});

function sortTaskList(list, key) {
  const copy = [...list];
  copy.sort((a, b) => {
    if (key === 'priority_asc') {
      const diff =
        (priorityRank[a.priority] || 9) - (priorityRank[b.priority] || 9);
      if (diff !== 0) return diff;
    }
    if (key === 'created_desc') {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
    // Default: deadline terdekat (NULLS LAST)
    if (!a.deadline && !b.deadline) {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
    if (!a.deadline) return 1;
    if (!b.deadline) return -1;
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });
  return copy;
}

const filteredYourTasks = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();

  const filtered = allMyAssignedTasks.value.filter((task) => {
    if (filterStatus.value && task.status !== filterStatus.value) return false;
    if (filterPriority.value && task.priority !== filterPriority.value) {
      return false;
    }
    if (q) {
      const matchTitle = (task.title || '').toLowerCase().includes(q);
      const matchDesc = (task.description || '').toLowerCase().includes(q);
      if (!matchTitle && !matchDesc) return false;
    }
    return true;
  });

  return sortTaskList(filtered, sortKey.value);
});

const filteredTeamTasks = computed(() => {
  const filtered = props.tasks.filter((task) => {
    if (teamStatusFilter.value && task.status !== teamStatusFilter.value) {
      return false;
    }
    if (teamAssigneeFilter.value === 'unassigned') {
      return !task.assigned_to;
    }
    if (teamAssigneeFilter.value) {
      return String(task.assigned_to) === teamAssigneeFilter.value;
    }
    return true;
  });

  return sortTaskList(filtered, 'deadline_asc');
});

function resetYourFilters() {
  filterStatus.value = '';
  filterPriority.value = '';
  filterOpen.value = false;
}

function selectSort(key) {
  sortKey.value = key;
  sortOpen.value = false;
}

function handleOpenDetail(task) {
  emit('open-detail', task);
}

const celebratingTaskIds = ref(new Set());
const previousStatuses = new Map();

watch(
  () => props.tasks.map((t) => ({ id: t.id, status: t.status })),
  (nextList) => {
    for (const item of nextList) {
      const prev = previousStatuses.get(item.id);
      if (item.status === 'completed' && prev && prev !== 'completed') {
        const nextSet = new Set(celebratingTaskIds.value);
        nextSet.add(item.id);
        celebratingTaskIds.value = nextSet;
        setTimeout(() => {
          const cleanupSet = new Set(celebratingTaskIds.value);
          cleanupSet.delete(item.id);
          celebratingTaskIds.value = cleanupSet;
        }, 950);
      }
      previousStatuses.set(item.id, item.status);
    }
  },
  { immediate: true }
);

function handleQuickToggleComplete(task) {
  const nextStatus = task.status === 'completed' ? 'todo' : 'completed';
  emit('change-status', {
    taskId: task.id,
    status: nextStatus,
  });
}

function handleStatusSelect(taskId, event) {
  emit('change-status', {
    taskId,
    status: event.target.value,
  });
}

function formatDeadline(dateString) {
  if (!dateString) return 'Tanpa deadline';
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function handleDocumentClick(event) {
  if (!event.target.closest('[data-your-filter]')) {
    filterOpen.value = false;
  }
  if (!event.target.closest('[data-your-sort]')) {
    sortOpen.value = false;
  }
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick);
});
</script>

<template>
  <div class="team-tasks-layout">
    <!-- Kolom Kiri: Your Tasks -->
    <section class="panel-box your-tasks-panel">
      <h2 class="panel-heading">Your Tasks</h2>

      <!-- Toolbar Search, Filter, & Sort -->
      <div class="your-toolbar">
        <div class="search-wrap">
          <span class="search-icon">
            <AppIcon name="search" :size="15" />
          </span>
          <input
            v-model="searchQuery"
            type="text"
            class="search-input"
            placeholder="Cari nama tugas..."
          />
        </div>

        <div class="toolbar-btns">
          <!-- Popover Filter -->
          <div class="popover-anchor" data-your-filter>
            <button
              type="button"
              class="tool-btn"
              :class="{ 'tool-btn--active': activeFilterCount > 0 }"
              @click.stop="
                filterOpen = !filterOpen;
                sortOpen = false;
              "
            >
              <AppIcon name="filter" :size="14" />
              <span>Filter</span>
              <span v-if="activeFilterCount > 0" class="filter-badge">{{
                activeFilterCount
              }}</span>
            </button>

            <div v-if="filterOpen" class="popover-panel filter-panel">
              <div class="popover-field">
                <label class="popover-label" for="yt-status">Status</label>
                <select
                  id="yt-status"
                  v-model="filterStatus"
                  class="popover-select"
                >
                  <option value="">Semua Status</option>
                  <option value="todo">To do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div class="popover-field">
                <label class="popover-label" for="yt-priority">Priority</label>
                <select
                  id="yt-priority"
                  v-model="filterPriority"
                  class="popover-select"
                >
                  <option value="">Semua Priority</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>

              <button
                type="button"
                class="popover-reset"
                @click="resetYourFilters"
              >
                Reset Filter
              </button>
            </div>
          </div>

          <!-- Popover Sort -->
          <div class="popover-anchor" data-your-sort>
            <button
              type="button"
              class="tool-btn"
              @click.stop="
                sortOpen = !sortOpen;
                filterOpen = false;
              "
            >
              <AppIcon name="sort" :size="14" />
              <span>{{ currentSortOption.label }}</span>
            </button>

            <div v-if="sortOpen" class="popover-panel sort-panel">
              <button
                v-for="opt in sortOptions"
                :key="opt.key"
                type="button"
                class="sort-opt-btn"
                :class="{ 'sort-opt-btn--active': sortKey === opt.key }"
                @click="selectSort(opt.key)"
              >
                {{ opt.label }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="filteredYourTasks.length === 0" class="empty-box">
        <p class="empty-title">Belum ada tugas untukmu</p>
        <p class="empty-sub">
          {{
            allMyAssignedTasks.length === 0
              ? 'Tugas team yang ditugaskan kepadamu akan muncul di sini.'
              : 'Tidak ada tugas yang cocok dengan filter atau pencarian.'
          }}
        </p>
      </div>

      <div v-else class="your-cards-list">
        <article
          v-for="task in filteredYourTasks"
          :key="task.id"
          class="your-task-card"
          :class="{
            'your-task-card--completed': task.status === 'completed',
            'your-task-card--celebrating': celebratingTaskIds.has(task.id),
          }"
          @click="handleOpenDetail(task)"
        >
          <div class="your-card-left">
            <div class="title-row">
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
                @click.stop="handleQuickToggleComplete(task)"
              >
                <AppIcon
                  v-if="task.status === 'completed'"
                  name="check"
                  :size="12"
                />
              </button>

              <h3 class="card-title">{{ task.title }}</h3>
              <span v-if="task.is_overdue" class="overdue-pill">Overdue</span>
            </div>
            <p class="card-desc">
              {{ task.description || 'Tidak ada deskripsi tambahan.' }}
            </p>
          </div>

          <div class="your-card-right">
            <div class="meta-top-row">
              <div class="meta-col">
                <span class="meta-label">Deadline</span>
                <span
                  class="meta-val"
                  :class="{ 'meta-val--overdue': task.is_overdue }"
                >
                  {{ formatDeadline(task.deadline) }}
                </span>
              </div>

              <div class="meta-col">
                <span class="meta-label">Priority</span>
                <span class="meta-val" :class="`priority-text-${task.priority}`">
                  {{ priorityLabels[task.priority] || task.priority }}
                </span>
              </div>

              <div class="meta-col" @click.stop>
                <label class="meta-label" :for="`your-status-${task.id}`"
                  >Status</label
                >
                <select
                  :id="`your-status-${task.id}`"
                  :value="task.status"
                  class="status-select-box"
                  :class="`status-text-${task.status}`"
                  @change="handleStatusSelect(task.id, $event)"
                >
                  <option value="todo">To do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            <div class="assign-by-block">
              <span class="meta-label">Assign by</span>
              <div class="person-inline">
                <UserAvatar
                  :name="task.created_by_name"
                  :avatar-url="task.created_by_avatar_url"
                  :size="20"
                />
                <span class="person-name">{{ task.created_by_name }}</span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- Kolom Kanan Atas: Your Progress -->
    <div class="progress-slot">
      <PersonalProgressCard
        title="Your Progress"
        subtitle="Ringkasan pekerjaanmu di Team ini"
        :progress="yourProgress"
        bordered
      />
    </div>

    <!-- Kolom Kanan Bawah: Team Tasks (Seluruh Tugas Team) -->
    <section class="panel-box all-team-tasks-panel">
      <div class="team-tasks-head">
        <h2 class="panel-heading">Team Tasks</h2>

        <div class="mini-filters">
          <select v-model="teamStatusFilter" class="mini-select">
            <option value="">All Status</option>
            <option value="todo">To do</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <select v-model="teamAssigneeFilter" class="mini-select">
            <option value="">All Members</option>
            <option value="unassigned">Unassigned</option>
            <option
              v-for="m in members"
              :key="m.user_id"
              :value="String(m.user_id)"
            >
              {{ m.name }}
            </option>
          </select>
        </div>
      </div>

      <div v-if="filteredTeamTasks.length === 0" class="empty-box empty-box--sm">
        Belum ada tugas team yang sesuai.
      </div>

      <div v-else class="compact-list">
        <article
          v-for="task in filteredTeamTasks"
          :key="task.id"
          class="compact-card"
          @click="handleOpenDetail(task)"
        >
          <div class="compact-left">
            <h3 class="compact-title">{{ task.title }}</h3>
            <div class="person-inline">
              <UserAvatar
                v-if="task.assigned_to"
                :name="task.assigned_to_name"
                :avatar-url="task.assigned_to_avatar_url"
                :size="18"
              />
              <span class="compact-assignee">
                {{ task.assigned_to_name || 'Unassigned' }}
              </span>
            </div>
          </div>

          <div class="compact-right">
            <div class="compact-col">
              <span class="compact-label">Assign by</span>
              <span class="compact-val">{{ task.created_by_name }}</span>
            </div>

            <div class="compact-col">
              <span class="compact-label">Priority</span>
              <span
                class="compact-val"
                :class="`priority-text-${task.priority}`"
              >
                {{ priorityLabels[task.priority] || task.priority }}
              </span>
            </div>

            <div class="compact-col">
              <span class="compact-label">Status</span>
              <span class="compact-val" :class="`status-text-${task.status}`">
                {{ statusLabels[task.status] || task.status }}
              </span>
            </div>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.team-tasks-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(300px, 0.95fr);
  grid-template-rows: auto 1fr;
  gap: 16px;
  align-items: start;
}

.your-tasks-panel {
  grid-column: 1;
  grid-row: 1 / 3;
  min-height: 460px;
}

.progress-slot {
  grid-column: 2;
  grid-row: 1;
}

.all-team-tasks-panel {
  grid-column: 2;
  grid-row: 2;
}

.panel-box {
  background-color: #eaf1f3;
  border: none;
  border-radius: 18px;
  padding: 20px;
}

.panel-heading {
  margin: 0 0 14px;
  font-size: 18px;
  font-weight: 700;
  color: var(--color-text);
}

/* Toolbar Your Tasks */
.your-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
}

.search-wrap {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 12px;
  display: inline-flex;
  color: var(--color-text-subtle);
  pointer-events: none;
}

.search-input {
  width: 100%;
  height: 36px;
  padding: 0 12px 0 34px;
  border: 1px solid transparent;
  border-radius: 9999px;
  background-color: var(--color-white);
  font-size: 12px;
  font-weight: 300;
  color: var(--color-text);
  outline: none;
}

.search-input:focus {
  border-color: var(--color-primary);
}

.toolbar-btns {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.popover-anchor {
  position: relative;
}

.tool-btn {
  height: 36px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 9999px;
  background-color: var(--color-white);
  color: var(--color-text);
  font-size: 11.5px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.tool-btn:hover,
.tool-btn--active {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.filter-badge {
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 9999px;
  background-color: var(--color-primary);
  color: var(--color-white);
  font-size: 10px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.popover-panel {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: 14px;
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.14);
  z-index: 35;
}

.filter-panel {
  width: 205px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.popover-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.popover-label {
  font-size: 11px;
  font-weight: 500;
  color: var(--color-text-muted);
}

.popover-select {
  height: 34px;
  padding: 0 10px;
  border: 1px solid var(--color-border);
  border-radius: 9px;
  font-size: 12px;
  color: var(--color-text);
  background-color: var(--color-white);
  outline: none;
}

.popover-reset {
  border: none;
  border-radius: 8px;
  background-color: #eef7f8;
  color: var(--color-primary);
  padding: 7px;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}

.sort-panel {
  width: 175px;
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sort-opt-btn {
  width: 100%;
  padding: 8px 10px;
  border: none;
  border-radius: 8px;
  background: transparent;
  font-size: 12px;
  font-weight: 500;
  color: var(--color-text);
  text-align: left;
  cursor: pointer;
}

.sort-opt-btn:hover {
  background-color: #f4f8f9;
}

.sort-opt-btn--active {
  background-color: #eef7f8;
  color: var(--color-primary);
  font-weight: 600;
}

/* Your Tasks Cards */
.your-cards-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.your-task-card {
  border: 1px solid transparent;
  border-radius: 16px;
  padding: 16px 18px;
  background-color: var(--color-white);
  box-shadow: 0 3px 12px rgba(30, 134, 146, 0.05);
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  cursor: pointer;
  transition: box-shadow 0.15s ease, border-color 0.15s ease;
}

.your-task-card:hover {
  border-color: #cbdce0;
  box-shadow: 0 6px 18px rgba(30, 134, 146, 0.08);
}

.your-task-card--completed {
  background-color: #f8fcf9;
  border-color: rgba(22, 163, 74, 0.24);
}

.your-task-card--completed .card-title {
  color: var(--color-text-muted);
  text-decoration: line-through;
  text-decoration-color: rgba(22, 163, 74, 0.55);
  text-decoration-thickness: 1.5px;
}

.your-task-card--celebrating {
  animation: team-card-complete-pop 0.85s cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes team-card-complete-pop {
  0% {
    transform: scale(1);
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

.your-card-left {
  flex: 1;
  min-width: 0;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}

.card-title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--color-text);
  line-height: 1.3;
}

.overdue-pill {
  padding: 2px 7px;
  border-radius: 9999px;
  background-color: #fef2f2;
  color: #dc2626;
  font-size: 10px;
  font-weight: 600;
}

.card-desc {
  margin: 0;
  font-size: 11.5px;
  font-weight: 300;
  color: var(--color-text-muted);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.your-card-right {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex-shrink: 0;
}

.meta-top-row {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.meta-col {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.meta-label {
  font-size: 10.5px;
  font-weight: 400;
  color: var(--color-text-subtle);
}

.meta-val {
  font-size: 12px;
  font-weight: 600;
  color: var(--color-text);
  white-space: nowrap;
}

.meta-val--overdue {
  color: #dc2626;
}

.status-select-box {
  height: 28px;
  padding: 0 8px;
  border: 1px solid #cbd9de;
  border-radius: 8px;
  background-color: var(--color-white);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.status-select-box:hover,
.status-select-box:focus {
  box-shadow: 0 0 0 3px rgba(30, 134, 146, 0.1);
}

.status-select-box option[value='todo'] {
  color: #64748b;
}

.status-select-box option[value='in_progress'] {
  color: var(--color-primary);
}

.status-select-box option[value='completed'] {
  color: #16a34a;
}

.assign-by-block {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.person-inline {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.person-name {
  font-size: 11.5px;
  font-weight: 500;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Priority & Status Colors */
.priority-text-high {
  color: #dc2626;
}

.priority-text-medium {
  color: #d97706;
}

.priority-text-low {
  color: #16a34a;
}

.status-text-completed {
  color: #16a34a;
  border-color: #16a34a;
  background-color: #f0fdf4;
}

.status-text-in_progress {
  color: var(--color-primary);
  border-color: var(--color-primary);
  background-color: #f2f9fa;
}

.status-text-todo {
  color: #475569;
  border-color: #cbd5e1;
}

/* Team Tasks Compact List */
.team-tasks-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.team-tasks-head .panel-heading {
  margin: 0;
}

.mini-filters {
  display: flex;
  align-items: center;
  gap: 6px;
}

.mini-select {
  height: 28px;
  max-width: 115px;
  padding: 0 10px;
  border: 1px solid transparent;
  border-radius: 9999px;
  background-color: var(--color-white);
  font-size: 11px;
  color: var(--color-text-muted);
  outline: none;
  cursor: pointer;
}

.compact-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 410px;
  overflow-y: auto;
  padding-right: 2px;
}

.compact-card {
  border: 1px solid transparent;
  border-radius: 13px;
  padding: 10px 12px;
  background-color: var(--color-white);
  box-shadow: 0 2px 8px rgba(30, 134, 146, 0.04);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.compact-card:hover {
  border-color: #cbdce0;
  box-shadow: 0 4px 14px rgba(30, 134, 146, 0.09);
}

.compact-left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.compact-title {
  margin: 0;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.compact-assignee {
  font-size: 11px;
  font-weight: 500;
  color: var(--color-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.compact-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.compact-col {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.compact-label {
  font-size: 9.5px;
  color: var(--color-text-subtle);
}

.compact-val {
  font-size: 10.5px;
  font-weight: 600;
  color: var(--color-text);
  white-space: nowrap;
  max-width: 72px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.empty-box {
  padding: 36px 16px;
  text-align: center;
  color: var(--color-text-muted);
  font-size: 12.5px;
}

.empty-box--sm {
  padding: 24px 12px;
}

.empty-title {
  margin: 0 0 4px;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
}

.empty-sub {
  margin: 0;
  font-size: 12px;
}

/* Responsif Tablet & HP: Your Progress -> Your Tasks -> Team Tasks */
@media (max-width: 1080px) {
  .team-tasks-layout {
    grid-template-columns: 1fr;
    grid-template-rows: auto;
  }

  .progress-slot {
    grid-column: 1;
    grid-row: 1;
  }

  .your-tasks-panel {
    grid-column: 1;
    grid-row: 2;
    min-height: 0;
  }

  .all-team-tasks-panel {
    grid-column: 1;
    grid-row: 3;
  }
}

@media (max-width: 680px) {
  .your-toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .toolbar-btns {
    justify-content: flex-end;
  }

  .your-task-card {
    flex-direction: column;
    align-items: stretch;
  }

  .your-card-right {
    padding-top: 10px;
    border-top: 1px solid #f1f5f9;
  }

  .meta-top-row {
    justify-content: space-between;
  }

  .compact-card {
    flex-direction: column;
    align-items: stretch;
  }

  .compact-right {
    justify-content: space-between;
    padding-top: 6px;
    border-top: 1px solid #f1f5f9;
  }
}
</style>
