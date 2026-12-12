<script setup>
import { computed, ref } from 'vue';
import AppIcon from '@/components/common/AppIcon.vue';

const props = defineProps({
  tasks: {
    type: Array,
    default: () => [],
  },
  selectedDate: {
    type: String,
    default: null,
  },
});

const emit = defineEmits(['select-date']);

const today = new Date();
const currentYear = ref(today.getFullYear());
const currentMonth = ref(today.getMonth()); // 0-indexed

const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toLocalDateKey(dateValue) {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return null;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const todayKey = toLocalDateKey(today);

const monthTitle = computed(() => {
  return new Date(currentYear.value, currentMonth.value, 1).toLocaleDateString(
    'en-US',
    {
      month: 'long',
      year: 'numeric',
    }
  );
});

// Mengelompokkan tugas per tanggal YYYY-MM-DD
const tasksByDate = computed(() => {
  const map = {};
  for (const task of props.tasks) {
    if (!task.deadline) continue;
    const key = toLocalDateKey(task.deadline);
    if (!key) continue;
    if (!map[key]) map[key] = [];
    map[key].push(task);
  }
  return map;
});

function getHighestPriorityColor(dayTasks) {
  if (!dayTasks || dayTasks.length === 0) return null;
  if (dayTasks.some((t) => t.priority === 'high' && t.status !== 'completed')) {
    return '#ef4444';
  }
  if (dayTasks.some((t) => t.priority === 'medium' && t.status !== 'completed')) {
    return '#f59e0b';
  }
  if (dayTasks.some((t) => t.status !== 'completed')) {
    return '#22c55e';
  }
  return '#1e8692';
}

const calendarCells = computed(() => {
  const firstDayOfMonth = new Date(currentYear.value, currentMonth.value, 1);
  const startOffset = firstDayOfMonth.getDay();
  const daysInMonth = new Date(
    currentYear.value,
    currentMonth.value + 1,
    0
  ).getDate();
  const prevMonthLastDay = new Date(
    currentYear.value,
    currentMonth.value,
    0
  ).getDate();

  const cells = [];

  // Hari dari bulan sebelumnya
  for (let i = startOffset - 1; i >= 0; i--) {
    const day = prevMonthLastDay - i;
    const dateObj = new Date(currentYear.value, currentMonth.value - 1, day);
    const key = toLocalDateKey(dateObj);
    cells.push({
      key,
      day,
      isCurrentMonth: false,
      tasks: tasksByDate.value[key] || [],
    });
  }

  // Hari bulan berjalan
  for (let day = 1; day <= daysInMonth; day++) {
    const dateObj = new Date(currentYear.value, currentMonth.value, day);
    const key = toLocalDateKey(dateObj);
    cells.push({
      key,
      day,
      isCurrentMonth: true,
      tasks: tasksByDate.value[key] || [],
    });
  }

  // Sisa kotak agar baris kalender genap kelipatan 7
  const remainder = cells.length % 7;
  if (remainder !== 0) {
    const needed = 7 - remainder;
    for (let day = 1; day <= needed; day++) {
      const dateObj = new Date(currentYear.value, currentMonth.value + 1, day);
      const key = toLocalDateKey(dateObj);
      cells.push({
        key,
        day,
        isCurrentMonth: false,
        tasks: tasksByDate.value[key] || [],
      });
    }
  }

  return cells;
});

function prevMonth() {
  if (currentMonth.value === 0) {
    currentMonth.value = 11;
    currentYear.value -= 1;
  } else {
    currentMonth.value -= 1;
  }
}

function nextMonth() {
  if (currentMonth.value === 11) {
    currentMonth.value = 0;
    currentYear.value += 1;
  } else {
    currentMonth.value += 1;
  }
}

function handleCellClick(cell) {
  if (props.selectedDate === cell.key) {
    emit('select-date', null);
  } else {
    emit('select-date', cell.key);
  }
}

function formatReadableSelectedDate(key) {
  if (!key) return '';
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
</script>

<template>
  <section class="calendar-card">
    <div class="calendar-header">
      <h2 class="widget-title">Calendar</h2>
      <router-link to="/calendar" class="detail-pill">
        <span>Detail</span>
        <AppIcon name="arrow-right" :size="13" />
      </router-link>
    </div>

    <div class="month-nav">
      <button
        type="button"
        class="month-btn"
        aria-label="Bulan sebelumnya"
        @click="prevMonth"
      >
        <AppIcon name="chevron-left" :size="15" />
      </button>
      <span class="month-label">{{ monthTitle }}</span>
      <button
        type="button"
        class="month-btn"
        aria-label="Bulan berikutnya"
        @click="nextMonth"
      >
        <AppIcon name="chevron-right" :size="15" />
      </button>
    </div>

    <div class="weekdays-row">
      <span v-for="day in weekDays" :key="day" class="weekday-cell">{{
        day
      }}</span>
    </div>

    <div class="days-grid">
      <button
        v-for="cell in calendarCells"
        :key="cell.key"
        type="button"
        class="day-cell"
        :class="{
          'day-cell--muted': !cell.isCurrentMonth,
          'day-cell--today': cell.key === todayKey,
          'day-cell--selected': cell.key === selectedDate,
        }"
        :title="
          cell.tasks.length
            ? cell.tasks.map((t) => t.title).join(', ')
            : undefined
        "
        @click="handleCellClick(cell)"
      >
        <span class="day-number">{{ cell.day }}</span>
        <span
          v-if="cell.tasks.length > 0"
          class="day-marker"
          :style="{ backgroundColor: getHighestPriorityColor(cell.tasks) }"
        ></span>
      </button>
    </div>

    <div v-if="selectedDate" class="selected-date-banner">
      <span>Tanggal: {{ formatReadableSelectedDate(selectedDate) }}</span>
      <button
        type="button"
        class="reset-date-btn"
        @click="emit('select-date', null)"
      >
        Reset
      </button>
    </div>
  </section>
</template>

<style scoped>
.calendar-card {
  background-color: var(--color-white);
  border-radius: 18px;
  padding: 20px;
  box-shadow: 0 6px 20px rgba(30, 134, 146, 0.06);
}

.calendar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.widget-title {
  margin: 0;
  font-size: 16.5px;
  font-weight: 700;
  color: var(--color-text);
}

.detail-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 11px;
  border-radius: 9999px;
  background-color: #eef7f8;
  color: var(--color-primary);
  font-size: 11.5px;
  font-weight: 600;
  text-decoration: none;
  transition: background-color 0.15s ease;
}

.detail-pill:hover {
  background-color: #dceff1;
}

.month-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.month-btn {
  width: 26px;
  height: 26px;
  border: 1px solid #e5eef0;
  border-radius: 8px;
  background-color: var(--color-white);
  color: var(--color-text-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.month-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.month-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text);
}

.weekdays-row {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  margin-bottom: 6px;
}

.weekday-cell {
  text-align: center;
  font-size: 10.5px;
  font-weight: 500;
  color: var(--color-text-subtle);
}

.days-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 3px;
}

.day-cell {
  position: relative;
  height: 34px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
  color: var(--color-text);
  font-size: 11.5px;
  font-weight: 500;
  padding: 0;
}

.day-cell:hover {
  background-color: #f3f9fa;
}

.day-cell--muted {
  color: #cbd5e1;
}

.day-cell--today {
  border-color: var(--color-primary);
  color: var(--color-primary);
  font-weight: 700;
}

.day-cell--selected {
  background-color: var(--color-primary);
  color: var(--color-white);
}

.day-cell--selected:hover {
  background-color: var(--color-primary-hover);
}

.day-cell--selected .day-marker {
  border: 1px solid var(--color-white);
}

.day-marker {
  width: 14px;
  height: 4px;
  border-radius: 9999px;
}

.selected-date-banner {
  margin-top: 12px;
  padding: 8px 10px;
  border-radius: 10px;
  background-color: #eef7f8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
  color: var(--color-info-text);
}

.reset-date-btn {
  border: none;
  background: transparent;
  color: var(--color-primary);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
}
</style>
