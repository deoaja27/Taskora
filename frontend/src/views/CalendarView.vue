<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppShell from '@/components/common/AppShell.vue';
import AppIcon from '@/components/common/AppIcon.vue';
import { getCalendarTasks } from '@/services/calendarService';

const router = useRouter();

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const scopeOptions = [
  { key: 'mine', label: 'Tugas Saya' },
  { key: 'personal', label: 'Personal' },
  { key: 'team_all', label: 'Semua Tugas Team' },
];

const now = new Date();
const currentYear = ref(now.getFullYear());
const currentMonth = ref(now.getMonth()); // 0 - 11
const activeScope = ref('mine');

const allTasks = ref([]);
const loading = ref(true);
const loadError = ref('');

// Tanggal aktif untuk panel bawah di layar HP & modal "+N lainnya" di desktop
const selectedDateKey = ref(toDateKey(now));
const overflowDayModalOpen = ref(false);
const overflowDateKey = ref(null);

function toDateKey(dateInput) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const todayKey = toDateKey(now);

const monthTitle = computed(
  () => `${monthNames[currentMonth.value]} ${currentYear.value}`
);

const filteredTasks = computed(() =>
  allTasks.value.filter((task) => {
    if (!task.deadline) return false;
    if (activeScope.value === 'personal') {
      return task.task_type === 'personal';
    }
    if (activeScope.value === 'mine') {
      return (
        task.task_type === 'personal' ||
        (task.task_type === 'team' && Boolean(task.is_assigned_to_me))
      );
    }
    // 'team_all': tugas pribadi + seluruh tugas dari semua team yang diikuti
    return true;
  })
);

const tasksByDate = computed(() => {
  const map = new Map();
  const priorityRank = { high: 1, medium: 2, low: 3 };

  for (const task of filteredTasks.value) {
    const key = toDateKey(task.deadline);
    if (!key) continue;
    if (!map.has(key)) {
      map.set(key, []);
    }
    map.get(key).push(task);
  }

  for (const list of map.values()) {
    list.sort((a, b) => {
      // Tugas belum selesai tampil lebih atas dibanding yang sudah selesai
      const aDone = a.status === 'completed' ? 1 : 0;
      const bDone = b.status === 'completed' ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;

      const pDiff =
        (priorityRank[a.priority] || 9) - (priorityRank[b.priority] || 9);
      if (pDiff !== 0) return pDiff;

      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    });
  }

  return map;
});

const calendarCells = computed(() => {
  const year = currentYear.value;
  const month = currentMonth.value;

  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 (Sun) - 6 (Sat)
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalSlots = Math.ceil((firstDayOfWeek + daysInMonth) / 7) * 7;

  const cells = [];

  for (let i = 0; i < totalSlots; i += 1) {
    const dayNumber = i - firstDayOfWeek + 1;
    if (dayNumber < 1 || dayNumber > daysInMonth) {
      cells.push({
        slotKey: `empty-${year}-${month}-${i}`,
        inMonth: false,
        dayNumber: null,
        dateKey: null,
        isToday: false,
        tasks: [],
      });
    } else {
      const m = String(month + 1).padStart(2, '0');
      const d = String(dayNumber).padStart(2, '0');
      const dateKey = `${year}-${m}-${d}`;
      cells.push({
        slotKey: dateKey,
        inMonth: true,
        dayNumber,
        dateKey,
        isToday: dateKey === todayKey,
        tasks: tasksByDate.value.get(dateKey) || [],
      });
    }
  }

  return cells;
});

const selectedMobileTasks = computed(
  () => tasksByDate.value.get(selectedDateKey.value) || []
);

const overflowModalTasks = computed(() =>
  overflowDateKey.value ? tasksByDate.value.get(overflowDateKey.value) || [] : []
);

function syncSelectedDateForCurrentMonth() {
  const prefix = `${currentYear.value}-${String(currentMonth.value + 1).padStart(2, '0')}-`;
  if (selectedDateKey.value && selectedDateKey.value.startsWith(prefix)) {
    return;
  }
  if (todayKey && todayKey.startsWith(prefix)) {
    selectedDateKey.value = todayKey;
    return;
  }
  selectedDateKey.value = `${prefix}01`;
}

function goPrevMonth() {
  if (currentMonth.value === 0) {
    currentMonth.value = 11;
    currentYear.value -= 1;
  } else {
    currentMonth.value -= 1;
  }
  syncSelectedDateForCurrentMonth();
}

function goNextMonth() {
  if (currentMonth.value === 11) {
    currentMonth.value = 0;
    currentYear.value += 1;
  } else {
    currentMonth.value += 1;
  }
  syncSelectedDateForCurrentMonth();
}

function handleSelectCell(cell) {
  if (!cell.inMonth) return;
  selectedDateKey.value = cell.dateKey;
}

function openOverflowModal(dateKey) {
  overflowDateKey.value = dateKey;
  overflowDayModalOpen.value = true;
}

function closeOverflowModal() {
  overflowDayModalOpen.value = false;
  overflowDateKey.value = null;
}

function navigateToTaskDetail(task) {
  overflowDayModalOpen.value = false;
  if (task.task_type === 'team' && task.team_id) {
    router.push({
      path: `/teams/${task.team_id}`,
      query: {
        tab: 'tasks',
        taskId: String(task.id),
      },
    });
  } else {
    router.push({
      path: '/my-tasks',
      query: {
        taskId: String(task.id),
      },
    });
  }
}

function formatFullDateLabel(dateKey) {
  if (!dateKey) return '';
  const [y, m, d] = dateKey.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function getTaskTooltip(task) {
  const source =
    task.task_type === 'team'
      ? `Team: ${task.team_name || 'My Team'}`
      : 'My Task (Personal)';
  const priorityLabel =
    task.priority === 'high'
      ? 'High'
      : task.priority === 'medium'
        ? 'Medium'
        : 'Low';
  const statusLabel =
    task.status === 'completed'
      ? 'Completed'
      : task.status === 'in_progress'
        ? 'In Progress'
        : 'To do';
  return `${task.title} • ${source} • Priority: ${priorityLabel} • Status: ${statusLabel}`;
}

async function fetchTasks() {
  loading.value = true;
  loadError.value = '';
  try {
    const data = await getCalendarTasks({ type: 'all' });
    allTasks.value = data.tasks || [];
  } catch (error) {
    loadError.value =
      error.response?.data?.message || 'Gagal memuat jadwal tugas kalender.';
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  syncSelectedDateForCurrentMonth();
  fetchTasks();
});
</script>

<template>
  <AppShell>
    <!-- Header Halaman -->
    <div class="page-head">
      <h1 class="page-title">Calendar</h1>
    </div>

    <!-- Kanvas Putih Utama Kalender -->
    <section class="calendar-surface">
      <!-- Baris Bulan, Filter Cakupan, & Panah Navigasi -->
      <div class="calendar-topbar">
        <h2 class="month-heading">{{ monthTitle }}</h2>

        <div class="calendar-controls">
          <!-- Filter Cakupan Tugas -->
          <div class="scope-pills" role="tablist" aria-label="Filter cakupan tugas kalender">
            <button
              v-for="opt in scopeOptions"
              :key="opt.key"
              type="button"
              role="tab"
              :aria-selected="activeScope === opt.key"
              class="scope-pill"
              :class="{ 'scope-pill--active': activeScope === opt.key }"
              @click="activeScope = opt.key"
            >
              {{ opt.label }}
            </button>
          </div>

          <!-- Tombol Panah Bulan Sebelumnya & Berikutnya -->
          <div class="month-arrows">
            <button
              type="button"
              class="month-arrow-btn"
              aria-label="Bulan sebelumnya"
              @click="goPrevMonth"
            >
              <AppIcon name="arrow-left" :size="16" />
            </button>
            <button
              type="button"
              class="month-arrow-btn"
              aria-label="Bulan berikutnya"
              @click="goNextMonth"
            >
              <AppIcon name="arrow-right" :size="16" />
            </button>
          </div>
        </div>
      </div>

      <div v-if="loadError" class="calendar-alert" role="alert">
        <span>{{ loadError }}</span>
        <button type="button" class="retry-btn" @click="fetchTasks">Coba Lagi</button>
      </div>

      <!-- Header Nama Hari (Sun - Sat) -->
      <div class="weekday-header" aria-hidden="true">
        <div v-for="day in weekdays" :key="day" class="weekday-label">
          {{ day }}
        </div>
      </div>

      <!-- Grid Bulanan 7 Kolom -->
      <div
        class="calendar-grid"
        :class="{ 'calendar-grid--loading': loading }"
      >
        <div
          v-for="cell in calendarCells"
          :key="cell.slotKey"
          class="calendar-cell"
          :class="{
            'calendar-cell--empty': !cell.inMonth,
            'calendar-cell--today': cell.isToday,
            'calendar-cell--selected':
              cell.inMonth && cell.dateKey === selectedDateKey,
          }"
          @click="handleSelectCell(cell)"
        >
          <template v-if="cell.inMonth">
            <!-- Angka Tanggal di Kanan Atas -->
            <div class="cell-head">
              <span
                class="cell-day-num"
                :class="{ 'cell-day-num--today': cell.isToday }"
              >
                {{ cell.dayNumber }}
              </span>
            </div>

            <!-- Daftar Kartu Penanda Tugas (Desktop & Tablet) -->
            <div class="cell-tasks-desktop">
              <button
                v-for="task in cell.tasks.slice(0, 3)"
                :key="`${task.task_type}-${task.id}`"
                type="button"
                class="task-marker-card"
                :class="[
                  `marker-priority--${task.priority || 'medium'}`,
                  { 'marker-completed': task.status === 'completed' },
                ]"
                :title="getTaskTooltip(task)"
                @click.stop="navigateToTaskDetail(task)"
              >
                <span
                  v-if="task.task_type === 'team'"
                  class="marker-icon"
                  aria-label="Tugas Team"
                >
                  <AppIcon name="teams" :size="12" />
                </span>
                <span
                  v-if="task.status === 'completed'"
                  class="marker-check"
                  aria-label="Completed"
                >
                  <AppIcon name="check" :size="11" />
                </span>
                <span class="marker-title">{{ task.title }}</span>
              </button>

              <button
                v-if="cell.tasks.length > 3"
                type="button"
                class="more-markers-btn"
                @click.stop="openOverflowModal(cell.dateKey)"
              >
                +{{ cell.tasks.length - 3 }} lainnya
              </button>
            </div>

            <!-- Titik Indikator Warna (Khusus Layar HP <= 768px) -->
            <div v-if="cell.tasks.length > 0" class="cell-dots-mobile">
              <span
                v-for="task in cell.tasks.slice(0, 4)"
                :key="`dot-${task.task_type}-${task.id}`"
                class="mobile-priority-dot"
                :class="[
                  `dot-priority--${task.priority || 'medium'}`,
                  { 'dot-completed': task.status === 'completed' },
                ]"
              ></span>
              <span v-if="cell.tasks.length > 4" class="mobile-dot-more">+</span>
            </div>
          </template>
        </div>
      </div>

      <!-- Panel Daftar Kartu Tugas Tanggal Terpilih (Khusus Layar HP <= 768px) -->
      <div class="mobile-day-agenda">
        <div class="mobile-agenda-head">
          <h3 class="mobile-agenda-title">
            {{ formatFullDateLabel(selectedDateKey) }}
          </h3>
          <span class="mobile-agenda-count">
            {{ selectedMobileTasks.length }} tugas
          </span>
        </div>

        <div v-if="selectedMobileTasks.length === 0" class="mobile-agenda-empty">
          Tidak ada tenggat tugas pada tanggal ini.
        </div>

        <div v-else class="mobile-agenda-list">
          <button
            v-for="task in selectedMobileTasks"
            :key="`mob-${task.task_type}-${task.id}`"
            type="button"
            class="task-marker-card task-marker-card--mobile"
            :class="[
              `marker-priority--${task.priority || 'medium'}`,
              { 'marker-completed': task.status === 'completed' },
            ]"
            @click="navigateToTaskDetail(task)"
          >
            <div class="mobile-marker-main">
              <span v-if="task.task_type === 'team'" class="marker-icon">
                <AppIcon name="teams" :size="14" />
              </span>
              <span v-if="task.status === 'completed'" class="marker-check">
                <AppIcon name="check" :size="12" />
              </span>
              <span class="marker-title">{{ task.title }}</span>
            </div>
            <span class="mobile-marker-sub">
              {{ task.task_type === 'team' ? task.team_name : 'My Task' }}
            </span>
          </button>
        </div>
      </div>
    </section>

    <!-- Modal Daftar Lengkap Tugas pada 1 Tanggal ("+N lainnya") -->
    <div
      v-if="overflowDayModalOpen"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      @click.self="closeOverflowModal"
    >
      <div class="day-modal-card">
        <div class="day-modal-header">
          <div>
            <h3 class="day-modal-title">
              {{ formatFullDateLabel(overflowDateKey) }}
            </h3>
            <p class="day-modal-subtitle">
              Klik kartu tugas untuk membuka halaman dan detail tugasnya.
            </p>
          </div>
          <button
            type="button"
            class="day-modal-close"
            aria-label="Tutup daftar tugas"
            @click="closeOverflowModal"
          >
            <AppIcon name="close" :size="18" />
          </button>
        </div>

        <div class="day-modal-list">
          <button
            v-for="task in overflowModalTasks"
            :key="`ov-${task.task_type}-${task.id}`"
            type="button"
            class="task-marker-card task-marker-card--expanded"
            :class="[
              `marker-priority--${task.priority || 'medium'}`,
              { 'marker-completed': task.status === 'completed' },
            ]"
            @click="navigateToTaskDetail(task)"
          >
            <div class="expanded-marker-top">
              <span v-if="task.task_type === 'team'" class="marker-icon">
                <AppIcon name="teams" :size="14" />
              </span>
              <span v-if="task.status === 'completed'" class="marker-check">
                <AppIcon name="check" :size="12" />
              </span>
              <span class="marker-title">{{ task.title }}</span>
            </div>
            <div class="expanded-marker-meta">
              <span>{{
                task.task_type === 'team' ? task.team_name : 'My Task'
              }}</span>
              <span>•</span>
              <span>{{
                task.status === 'completed'
                  ? 'Completed'
                  : task.status === 'in_progress'
                    ? 'In Progress'
                    : 'To do'
              }}</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  </AppShell>
</template>

<style scoped>
.page-head {
  margin-bottom: 16px;
}

.page-title {
  margin: 0;
  font-size: 21px;
  font-weight: 700;
  color: var(--color-text);
  letter-spacing: -0.01em;
}

/* Kanvas putih utama sesuai mockup */
.calendar-surface {
  background-color: var(--color-white);
  border-radius: 22px;
  padding: 26px 28px 30px;
  box-shadow: 0 2px 12px rgba(17, 24, 39, 0.025);
}

.calendar-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 22px;
}

.month-heading {
  margin: 0;
  font-size: 23px;
  font-weight: 500;
  color: var(--color-text);
  letter-spacing: -0.01em;
}

.calendar-controls {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

/* Filter cakupan tugas */
.scope-pills {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background-color: #eef4f6;
  padding: 4px;
  border-radius: 999px;
}

.scope-pill {
  border: none;
  background: transparent;
  color: #5b6970;
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  padding: 5px 12px;
  border-radius: 999px;
  cursor: pointer;
  transition:
    background-color 0.16s ease,
    color 0.16s ease,
    box-shadow 0.16s ease;
}

.scope-pill:hover {
  color: var(--color-text);
}

.scope-pill--active {
  background-color: var(--color-white);
  color: var(--color-primary);
  font-weight: 600;
  box-shadow: 0 1px 4px rgba(17, 24, 39, 0.08);
}

/* Tombol navigasi panah bulat #1E8692 sesuai mockup */
.month-arrows {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.month-arrow-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: none;
  background-color: var(--color-primary);
  color: var(--color-white);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition:
    background-color 0.16s ease,
    transform 0.12s ease;
}

.month-arrow-btn:hover {
  background-color: var(--color-primary-hover);
}

.month-arrow-btn:active {
  transform: scale(0.95);
}

.calendar-alert {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  margin-bottom: 14px;
  border-radius: 12px;
  background-color: #fef2f2;
  color: #b91c1c;
  font-size: 13px;
}

.retry-btn {
  border: 1px solid #fecaca;
  background-color: var(--color-white);
  color: #b91c1c;
  border-radius: 8px;
  padding: 4px 10px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

/* Baris label hari Sun - Sat */
.weekday-header {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  margin-bottom: 10px;
}

.weekday-label {
  text-align: center;
  font-size: 12.5px;
  font-weight: 500;
  color: #8c979d;
}

/* Grid kotak tanggal 7 kolom dengan garis tipis sesuai mockup */
.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  border-top: 1px solid #d5dde1;
  border-left: 1px solid #d5dde1;
  transition: opacity 0.18s ease;
}

.calendar-grid--loading {
  opacity: 0.6;
}

.calendar-cell {
  min-height: 124px;
  padding: 8px 7px 9px;
  border-right: 1px solid #d5dde1;
  border-bottom: 1px solid #d5dde1;
  background-color: var(--color-white);
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.calendar-cell--empty {
  background-color: #fcfdfe;
}

.calendar-cell--today {
  background-color: rgba(30, 134, 146, 0.035);
}

.cell-head {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 6px;
}

.cell-day-num {
  font-size: 13px;
  font-weight: 500;
  color: #2c3539;
  line-height: 1;
  padding: 4px 6px;
  border-radius: 999px;
}

.cell-day-num--today {
  background-color: var(--color-primary);
  color: var(--color-white);
  font-weight: 700;
}

/* Daftar kartu penanda tugas di dalam kotak tanggal */
.cell-tasks-desktop {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.task-marker-card {
  width: 100%;
  border: none;
  border-radius: 7px;
  padding: 6px 8px;
  display: flex;
  align-items: center;
  gap: 5px;
  text-align: left;
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
  color: var(--color-white);
  cursor: pointer;
  min-width: 0;
  transition:
    filter 0.15s ease,
    transform 0.12s ease;
}

.task-marker-card:hover {
  filter: brightness(0.94);
  transform: translateY(-1px);
}

/* Warna berdasarkan Priority sesuai kesepakatan /grill-me */
.marker-priority--high {
  background-color: #f42829;
}

.marker-priority--medium {
  background-color: #e09600;
}

.marker-priority--low {
  background-color: #198f28;
}

/* Tampilan sedikit lebih lembut jika tugas sudah Completed */
.marker-completed {
  opacity: 0.68;
}

.marker-completed .marker-title {
  text-decoration: line-through;
}

.marker-icon,
.marker-check {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.marker-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.25;
}

.more-markers-btn {
  border: none;
  background-color: #eef4f6;
  color: var(--color-primary);
  border-radius: 6px;
  padding: 4px 7px;
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.more-markers-btn:hover {
  background-color: #dfecee;
}

/* Elemen khusus HP disembunyikan di desktop */
.cell-dots-mobile,
.mobile-day-agenda {
  display: none;
}

/* Modal "+N lainnya" */
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  background-color: rgba(15, 23, 42, 0.36);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
}

.day-modal-card {
  width: 100%;
  max-width: 440px;
  max-height: 82vh;
  background-color: var(--color-white);
  border-radius: 20px;
  padding: 22px 22px 24px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 44px rgba(15, 23, 42, 0.18);
}

.day-modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.day-modal-title {
  margin: 0 0 4px;
  font-size: 17px;
  font-weight: 700;
  color: var(--color-text);
}

.day-modal-subtitle {
  margin: 0;
  font-size: 12.5px;
  color: var(--color-text-muted);
}

.day-modal-close {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background-color: #f1f5f7;
  color: #4b5563;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.day-modal-close:hover {
  background-color: #e2eaee;
}

.day-modal-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow-y: auto;
  padding-right: 2px;
}

.task-marker-card--expanded {
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 10px 12px;
  border-radius: 10px;
  font-size: 13px;
}

.expanded-marker-top {
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  min-width: 0;
}

.expanded-marker-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 400;
  opacity: 0.92;
}

/* Responsif Tablet */
@media (max-width: 1024px) {
  .calendar-surface {
    padding: 20px 18px 24px;
  }

  .calendar-cell {
    min-height: 106px;
    padding: 6px 5px 8px;
  }
}

/* Responsif HP (<= 768px) */
@media (max-width: 768px) {
  .calendar-surface {
    padding: 18px 14px 20px;
    border-radius: 18px;
  }

  .calendar-topbar {
    margin-bottom: 16px;
  }

  .month-heading {
    font-size: 19px;
  }

  .calendar-controls {
    width: 100%;
    justify-content: space-between;
  }

  .scope-pills {
    overflow-x: auto;
    max-width: 100%;
  }

  .scope-pill {
    font-size: 11px;
    padding: 5px 10px;
    white-space: nowrap;
  }

  .weekday-label {
    font-size: 11.5px;
  }

  .cell-tasks-desktop {
    display: none;
  }

  .calendar-cell {
    min-height: 58px;
    padding: 6px 4px;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
  }

  .calendar-cell--empty {
    cursor: default;
  }

  .calendar-cell--selected {
    background-color: rgba(30, 134, 146, 0.11);
    box-shadow: inset 0 0 0 1.5px var(--color-primary);
  }

  .cell-head {
    justify-content: center;
    margin-bottom: 4px;
  }

  .cell-day-num {
    font-size: 12.5px;
    padding: 3px 6px;
  }

  .cell-dots-mobile {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    min-height: 8px;
  }

  .mobile-priority-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .dot-priority--high {
    background-color: #f42829;
  }

  .dot-priority--medium {
    background-color: #e09600;
  }

  .dot-priority--low {
    background-color: #198f28;
  }

  .dot-completed {
    opacity: 0.45;
  }

  .mobile-dot-more {
    font-size: 9px;
    font-weight: 700;
    color: var(--color-primary);
    line-height: 1;
  }

  /* Panel daftar kartu tugas di bawah kalender untuk layar HP */
  .mobile-day-agenda {
    display: block;
    margin-top: 18px;
    padding-top: 16px;
    border-top: 1px solid #e5ecef;
  }

  .mobile-agenda-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 12px;
  }

  .mobile-agenda-title {
    margin: 0;
    font-size: 14px;
    font-weight: 700;
    color: var(--color-text);
  }

  .mobile-agenda-count {
    font-size: 12px;
    font-weight: 600;
    color: var(--color-primary);
    background-color: #eaf3f5;
    padding: 3px 9px;
    border-radius: 999px;
    flex-shrink: 0;
  }

  .mobile-agenda-empty {
    padding: 16px 12px;
    text-align: center;
    font-size: 12.5px;
    color: var(--color-text-muted);
    background-color: #f6f9fa;
    border-radius: 12px;
  }

  .mobile-agenda-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .task-marker-card--mobile {
    padding: 10px 12px;
    border-radius: 10px;
    font-size: 12.5px;
    justify-content: space-between;
    gap: 10px;
  }

  .mobile-marker-main {
    display: flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
  }

  .mobile-marker-sub {
    font-size: 11px;
    font-weight: 500;
    opacity: 0.9;
    flex-shrink: 0;
  }
}
</style>
