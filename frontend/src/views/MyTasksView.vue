<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppShell from '@/components/common/AppShell.vue';
import AppIcon from '@/components/common/AppIcon.vue';
import ConfirmModal from '@/components/common/ConfirmModal.vue';
import PersonalProgressCard from '@/components/personal/PersonalProgressCard.vue';
import MiniCalendarWidget from '@/components/personal/MiniCalendarWidget.vue';
import TaskCard from '@/components/personal/TaskCard.vue';
import TaskFormModal from '@/components/personal/TaskFormModal.vue';
import TaskDetailModal from '@/components/personal/TaskDetailModal.vue';
import {
  createPersonalTask,
  deletePersonalTask,
  getPersonalTasks,
  globalTaskSearch,
  updatePersonalTask,
  updatePersonalTaskStatus,
} from '@/services/personalTaskService';
import { celebrateTaskCompletion } from '@/services/celebrationStore';

const route = useRoute();
const router = useRouter();

const tasks = ref([]);
const calendarTasks = ref([]);
const progress = ref({
  total: 0,
  todo: 0,
  in_progress: 0,
  completed: 0,
  overdue: 0,
  completion_percentage: 0,
});

const loading = ref(true);
const loadError = ref('');

// Filter & Sort State
const filterStatus = ref('');
const filterPriority = ref('');
const sortKey = ref('deadline_asc');
const selectedDate = ref(null);
const filterOpen = ref(false);
const sortOpen = ref(false);

// Task Card Overlay Menu
const openMenuTaskId = ref(null);

// Modals State
const formModalOpen = ref(false);
const editingTask = ref(null);
const formSubmitting = ref(false);
const formError = ref('');

const detailModalOpen = ref(false);
const detailTask = ref(null);

const deleteModalOpen = ref(false);
const deletingTask = ref(null);
const deleteSubmitting = ref(false);

const sortOptions = [
  { key: 'deadline_asc', label: 'Deadline terdekat', sortBy: 'deadline', order: 'asc' },
  { key: 'priority_asc', label: 'Prioritas tertinggi', sortBy: 'priority', order: 'asc' },
  { key: 'created_desc', label: 'Terbaru dibuat', sortBy: 'created_at', order: 'desc' },
];

const currentSortOption = computed(
  () => sortOptions.find((opt) => opt.key === sortKey.value) || sortOptions[0]
);

const activeFilterCount = computed(() => {
  let count = 0;
  if (filterStatus.value) count += 1;
  if (filterPriority.value) count += 1;
  return count;
});

function toLocalDateKey(dateValue) {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const displayedTasks = computed(() => {
  if (!selectedDate.value) return tasks.value;
  return tasks.value.filter(
    (task) => task.deadline && toLocalDateKey(task.deadline) === selectedDate.value
  );
});

async function fetchTasks({ refreshCalendar = false } = {}) {
  loading.value = true;
  loadError.value = '';
  try {
    const sortOpt = currentSortOption.value;
    const data = await getPersonalTasks({
      status: filterStatus.value,
      priority: filterPriority.value,
      search: globalTaskSearch.value,
      sortBy: sortOpt.sortBy,
      order: sortOpt.order,
    });

    tasks.value = data.tasks || [];
    progress.value = data.progress || progress.value;

    const hasNoFilters =
      !filterStatus.value &&
      !filterPriority.value &&
      !globalTaskSearch.value.trim();

    if (hasNoFilters) {
      calendarTasks.value = tasks.value;
    } else if (refreshCalendar) {
      const allData = await getPersonalTasks();
      calendarTasks.value = allData.tasks || [];
    }

    if (detailTask.value) {
      const refreshed =
        tasks.value.find((t) => t.id === detailTask.value.id) ||
        calendarTasks.value.find((t) => t.id === detailTask.value.id);
      detailTask.value = refreshed || null;
      if (!refreshed) detailModalOpen.value = false;
    }

    applyDeepLinkedTask();
  } catch (error) {
    loadError.value =
      error.response?.data?.message || 'Gagal memuat daftar tugas pribadi.';
  } finally {
    loading.value = false;
  }
}

let searchDebounceTimer = null;
watch(globalTaskSearch, () => {
  clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(() => {
    fetchTasks();
  }, 250);
});

function selectSort(key) {
  sortKey.value = key;
  sortOpen.value = false;
  fetchTasks();
}

function applyFilters() {
  filterOpen.value = false;
  fetchTasks();
}

function resetFilters() {
  filterStatus.value = '';
  filterPriority.value = '';
  selectedDate.value = null;
  filterOpen.value = false;
  fetchTasks();
}

function toggleTaskMenu(taskId) {
  openMenuTaskId.value = openMenuTaskId.value === taskId ? null : taskId;
}

function openCreateModal() {
  openMenuTaskId.value = null;
  editingTask.value = null;
  formError.value = '';
  formModalOpen.value = true;
}

function openEditModal(task) {
  openMenuTaskId.value = null;
  detailModalOpen.value = false;
  editingTask.value = task;
  formError.value = '';
  formModalOpen.value = true;
}

function openDetailModal(task) {
  openMenuTaskId.value = null;
  detailTask.value = task;
  detailModalOpen.value = true;
}

function applyDeepLinkedTask() {
  const targetId = Number(route.query.taskId);
  if (!Number.isInteger(targetId) || targetId <= 0) return;

  const matched =
    tasks.value.find((t) => t.id === targetId) ||
    calendarTasks.value.find((t) => t.id === targetId);

  if (matched) {
    openDetailModal(matched);
  }

  router.replace({ path: route.path, query: {} });
}

watch(
  () => route.query.taskId,
  (newTaskId) => {
    if (newTaskId && !loading.value) {
      applyDeepLinkedTask();
    }
  }
);

function openDeleteModal(task) {
  openMenuTaskId.value = null;
  deletingTask.value = task;
  deleteModalOpen.value = true;
}

async function handleFormSubmit(payload) {
  formSubmitting.value = true;
  formError.value = '';
  try {
    if (editingTask.value) {
      await updatePersonalTask(editingTask.value.id, payload);
    } else {
      await createPersonalTask(payload);
    }
    formModalOpen.value = false;
    editingTask.value = null;
    await fetchTasks({ refreshCalendar: true });
  } catch (error) {
    formError.value =
      error.response?.data?.message || 'Gagal menyimpan tugas.';
  } finally {
    formSubmitting.value = false;
  }
}

async function handleStatusChange({ taskId, status }) {
  const existingTask =
    tasks.value.find((t) => t.id === taskId) ||
    calendarTasks.value.find((t) => t.id === taskId);
  const previousStatus = existingTask?.status || 'todo';

  try {
    await updatePersonalTaskStatus(taskId, status);
    await fetchTasks({ refreshCalendar: true });

    if (status === 'completed' && previousStatus !== 'completed') {
      const isGrand =
        progress.value.total > 0 &&
        progress.value.completed === progress.value.total;

      celebrateTaskCompletion({
        title: existingTask?.title || '',
        isGrand,
        onUndo: async () => {
          await updatePersonalTaskStatus(taskId, previousStatus);
          await fetchTasks({ refreshCalendar: true });
        },
      });
    }
  } catch (error) {
    loadError.value =
      error.response?.data?.message || 'Gagal memperbarui status tugas.';
  }
}

async function handleConfirmDelete() {
  if (!deletingTask.value) return;
  deleteSubmitting.value = true;
  try {
    await deletePersonalTask(deletingTask.value.id);
    deleteModalOpen.value = false;
    deletingTask.value = null;
    await fetchTasks({ refreshCalendar: true });
  } catch (error) {
    loadError.value =
      error.response?.data?.message || 'Gagal menghapus tugas.';
  } finally {
    deleteSubmitting.value = false;
  }
}

function handleDocumentClick(event) {
  if (!event.target.closest('[data-task-menu]')) {
    openMenuTaskId.value = null;
  }
  if (!event.target.closest('[data-filter-root]')) {
    filterOpen.value = false;
  }
  if (!event.target.closest('[data-sort-root]')) {
    sortOpen.value = false;
  }
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick);
  fetchTasks({ refreshCalendar: true });
});

onBeforeUnmount(() => {
  clearTimeout(searchDebounceTimer);
  document.removeEventListener('click', handleDocumentClick);
});
</script>

<template>
  <AppShell>
    <!-- Header Halaman -->
    <div class="page-head">
      <div>
        <h1 class="page-title">Here is your Task</h1>
        <p class="page-subtitle">Here's your productivity overview.</p>
      </div>

      <button type="button" class="new-task-btn" @click="openCreateModal">
        <AppIcon name="plus" :size="16" />
        <span>New Task</span>
      </button>
    </div>

    <!-- Layout 2 Kolom (Desktop) / 1 Kolom Prioritas Progress (HP) -->
    <div class="mytasks-layout">
      <!-- Kolom Daftar Tugas -->
      <div class="tasks-column">
        <!-- Toolbar Search, Filter, & Sort -->
        <div class="tasks-toolbar">
          <div class="local-search-wrap">
            <span class="local-search-icon">
              <AppIcon name="search" :size="15" />
            </span>
            <input
              v-model="globalTaskSearch"
              type="text"
              class="local-search-input"
              placeholder="Cari nama tugas..."
            />
          </div>

          <div class="toolbar-actions">
            <!-- Popover Filter -->
            <div class="popover-anchor" data-filter-root>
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
                <span v-if="activeFilterCount > 0" class="filter-count">{{
                  activeFilterCount
                }}</span>
              </button>

              <div v-if="filterOpen" class="popover-panel filter-panel">
                <div class="popover-field">
                  <label class="popover-label" for="filter-status">Status</label>
                  <select
                    id="filter-status"
                    v-model="filterStatus"
                    class="popover-select"
                    @change="applyFilters"
                  >
                    <option value="">Semua Status</option>
                    <option value="todo">To do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div class="popover-field">
                  <label class="popover-label" for="filter-priority"
                    >Priority</label
                  >
                  <select
                    id="filter-priority"
                    v-model="filterPriority"
                    class="popover-select"
                    @change="applyFilters"
                  >
                    <option value="">Semua Priority</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <button
                  type="button"
                  class="popover-reset-btn"
                  @click="resetFilters"
                >
                  Reset Filter
                </button>
              </div>
            </div>

            <!-- Popover Sort -->
            <div class="popover-anchor" data-sort-root>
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
                  class="sort-option-btn"
                  :class="{ 'sort-option-btn--active': sortKey === opt.key }"
                  @click="selectSort(opt.key)"
                >
                  {{ opt.label }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div v-if="loadError" class="tasks-alert" role="alert">
          {{ loadError }}
        </div>

        <!-- Daftar Kartu Tugas -->
        <div v-if="loading" class="tasks-state-box">Memuat tugas...</div>

        <div v-else-if="displayedTasks.length === 0" class="tasks-state-box">
          <p class="empty-title">Belum ada tugas yang cocok</p>
          <p class="empty-sub">
            {{
              selectedDate || activeFilterCount > 0 || globalTaskSearch
                ? 'Coba ubah filter, pencarian, atau reset tanggal kalender.'
                : 'Klik tombol "+ New Task" untuk membuat tugas pribadimu yang pertama.'
            }}
          </p>
        </div>

        <div v-else class="tasks-list">
          <TaskCard
            v-for="task in displayedTasks"
            :key="task.id"
            :task="task"
            :menu-open="openMenuTaskId === task.id"
            @open-detail="openDetailModal"
            @toggle-menu="toggleTaskMenu"
            @edit="openEditModal"
            @delete="openDeleteModal"
            @change-status="handleStatusChange"
          />
        </div>
      </div>

      <!-- Widget Kanan Atas (Di HP naik ke urutan 1) -->
      <div class="progress-widget-wrap">
        <PersonalProgressCard :progress="progress" />
      </div>

      <!-- Widget Kanan Bawah -->
      <div class="calendar-widget-wrap">
        <MiniCalendarWidget
          :tasks="calendarTasks"
          :selected-date="selectedDate"
          @select-date="selectedDate = $event"
        />
      </div>
    </div>

    <!-- Modal Create / Edit Task -->
    <TaskFormModal
      :open="formModalOpen"
      :task="editingTask"
      :submitting="formSubmitting"
      :error-message="formError"
      @close="formModalOpen = false"
      @submit="handleFormSubmit"
    />

    <!-- Modal Detail Tugas -->
    <TaskDetailModal
      :open="detailModalOpen"
      :task="detailTask"
      @close="detailModalOpen = false"
      @edit="openEditModal"
    />

    <!-- Modal Konfirmasi Hapus -->
    <ConfirmModal
      :open="deleteModalOpen"
      title="Hapus Tugas?"
      :message="`Tugas '${deletingTask?.title || ''}' akan dihapus permanen.`"
      confirm-text="Delete"
      :loading="deleteSubmitting"
      @cancel="deleteModalOpen = false"
      @confirm="handleConfirmDelete"
    />
  </AppShell>
</template>

<style scoped>
.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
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

.new-task-btn {
  height: 40px;
  padding: 0 18px;
  border: none;
  border-radius: 9999px;
  background-color: var(--color-primary);
  color: var(--color-white);
  font-size: 13px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  flex-shrink: 0;
  box-shadow: 0 6px 16px rgba(30, 134, 146, 0.22);
  transition: background-color 0.15s ease;
}

.new-task-btn:hover {
  background-color: var(--color-primary-hover);
}

/* Grid 2 Kolom Desktop */
.mytasks-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 310px;
  grid-template-rows: auto 1fr;
  gap: 18px;
  align-items: start;
}

.tasks-column {
  grid-column: 1;
  grid-row: 1 / 3;
  min-width: 0;
}

.progress-widget-wrap {
  grid-column: 2;
  grid-row: 1;
}

.calendar-widget-wrap {
  grid-column: 2;
  grid-row: 2;
}

/* Toolbar Search + Filter + Sort */
.tasks-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.local-search-wrap {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
}

.local-search-icon {
  position: absolute;
  left: 14px;
  display: inline-flex;
  color: var(--color-text-subtle);
  pointer-events: none;
}

.local-search-input {
  width: 100%;
  height: 38px;
  padding: 0 14px 0 38px;
  border: 1px solid #e5eef0;
  border-radius: 9999px;
  background-color: var(--color-white);
  font-size: 12.5px;
  font-weight: 300;
  color: var(--color-text);
  outline: none;
}

.local-search-input::placeholder {
  color: var(--color-text-subtle);
}

.local-search-input:focus {
  border-color: var(--color-primary);
}

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.popover-anchor {
  position: relative;
}

.tool-btn {
  height: 38px;
  padding: 0 14px;
  border: 1px solid #e5eef0;
  border-radius: 9999px;
  background-color: var(--color-white);
  color: var(--color-text);
  font-size: 12px;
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

.filter-count {
  min-width: 17px;
  height: 17px;
  padding: 0 5px;
  border-radius: 9999px;
  background-color: var(--color-primary);
  color: var(--color-white);
  font-size: 10.5px;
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
  width: 210px;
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
  font-size: 12.5px;
  color: var(--color-text);
  background-color: var(--color-white);
  outline: none;
}

.popover-reset-btn {
  border: none;
  border-radius: 8px;
  background-color: #eef7f8;
  color: var(--color-primary);
  padding: 7px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.sort-panel {
  width: 180px;
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sort-option-btn {
  width: 100%;
  padding: 8px 10px;
  border: none;
  border-radius: 9px;
  background: transparent;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--color-text);
  text-align: left;
  cursor: pointer;
}

.sort-option-btn:hover {
  background-color: #f4f8f9;
}

.sort-option-btn--active {
  background-color: #eef7f8;
  color: var(--color-primary);
  font-weight: 600;
}

.tasks-alert {
  padding: 12px 14px;
  border-radius: 12px;
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-border);
  color: var(--color-error-text);
  font-size: 13px;
  margin-bottom: 14px;
}

.tasks-state-box {
  background-color: var(--color-white);
  border-radius: 16px;
  padding: 36px 20px;
  text-align: center;
  color: var(--color-text-muted);
  font-size: 13.5px;
}

.empty-title {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text);
}

.empty-sub {
  margin: 0;
  font-size: 12.5px;
  color: var(--color-text-muted);
}

.tasks-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* Responsif Tablet & HP: Progress di atas, lalu Daftar Tugas, lalu Calendar */
@media (max-width: 1024px) {
  .mytasks-layout {
    grid-template-columns: 1fr;
    grid-template-rows: auto;
  }

  .progress-widget-wrap {
    grid-column: 1;
    grid-row: 1;
  }

  .tasks-column {
    grid-column: 1;
    grid-row: 2;
  }

  .calendar-widget-wrap {
    grid-column: 1;
    grid-row: 3;
  }
}

@media (max-width: 640px) {
  .page-head {
    align-items: flex-start;
  }

  .page-title {
    font-size: 20px;
  }

  .tasks-toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .toolbar-actions {
    justify-content: flex-end;
  }
}
</style>
