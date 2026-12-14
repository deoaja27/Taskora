<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppShell from '@/components/common/AppShell.vue';
import AppIcon from '@/components/common/AppIcon.vue';
import TaskFormModal from '@/components/personal/TaskFormModal.vue';
import { authState } from '@/services/authService';
import { getDashboardData } from '@/services/dashboardService';
import { createPersonalTask } from '@/services/personalTaskService';

const router = useRouter();

const emptyStats = () => ({
  total: 0,
  todo: 0,
  in_progress: 0,
  completed: 0,
  overdue: 0,
  completion_percentage: 0,
});

const loading = ref(true);
const loadError = ref('');
const statusBanner = ref('');

const statsScope = ref('overall');
const taskStatistics = ref({
  overall: emptyStats(),
  personal: emptyStats(),
  team_assigned: emptyStats(),
});
const upcomingTasks = ref([]);
const teams = ref([]);

// Quick Create Personal Task Modal
const createModalOpen = ref(false);
const createSubmitting = ref(false);
const createError = ref('');

const scopeOptions = [
  { key: 'overall', label: 'Semua Tugas' },
  { key: 'personal', label: 'Personal' },
  { key: 'team_assigned', label: 'Tugas Team' },
];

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

const teamDotPalette = ['#8f3d38', '#148f82', '#687182', '#b07b2c', '#5c528f'];

const displayName = computed(() => {
  const full = authState.user?.name?.trim();
  if (!full) return 'User';
  return full;
});

const todayFormatted = computed(() =>
  new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
);

const activeStats = computed(
  () => taskStatistics.value[statsScope.value] || emptyStats()
);

function getTeamDotColor(index) {
  return teamDotPalette[index % teamDotPalette.length];
}

function formatDeadline(dateString) {
  if (!dateString) return 'Tanpa deadline';
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function openCreateTaskModal() {
  createError.value = '';
  statusBanner.value = '';
  createModalOpen.value = true;
}

async function handleCreatePersonalTask(payload) {
  createSubmitting.value = true;
  createError.value = '';
  try {
    await createPersonalTask(payload);
    createModalOpen.value = false;
    statusBanner.value = 'Tugas pribadi baru berhasil ditambahkan.';
    await loadDashboard({ silent: true });
  } catch (error) {
    createError.value =
      error.response?.data?.message || 'Gagal membuat tugas pribadi.';
  } finally {
    createSubmitting.value = false;
  }
}

function openUpcomingTaskDetail(task) {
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

function openTeamWorkspace(teamId) {
  router.push(`/teams/${teamId}`);
}

async function loadDashboard({ silent = false } = {}) {
  if (!silent) {
    loading.value = true;
  }
  loadError.value = '';
  try {
    const data = await getDashboardData();
    if (data.task_statistics) {
      taskStatistics.value = {
        overall: data.task_statistics.overall || emptyStats(),
        personal: data.task_statistics.personal || emptyStats(),
        team_assigned: data.task_statistics.team_assigned || emptyStats(),
      };
    }
    upcomingTasks.value = data.upcoming_tasks || [];
    teams.value = data.teams || [];
  } catch (error) {
    loadError.value =
      error.response?.data?.message || 'Gagal memuat ringkasan dashboard.';
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadDashboard();
});
</script>

<template>
  <AppShell>
    <!-- 1. Welcome Section & Quick Actions -->
    <div class="welcome-head">
      <div class="welcome-copy">
        <h1 class="welcome-title">Welcome back, {{ displayName }}!</h1>
        <p class="welcome-subtitle">
          {{ todayFormatted }} · Here's your productivity overview.
        </p>
      </div>

      <div class="welcome-actions">
        <button
          type="button"
          class="action-btn action-btn--secondary"
          @click="router.push('/calendar')"
        >
          <AppIcon name="calendar" :size="15" />
          <span>Calendar</span>
        </button>

        <button
          type="button"
          class="action-btn action-btn--primary"
          @click="openCreateTaskModal"
        >
          <AppIcon name="plus" :size="16" />
          <span>New Task</span>
        </button>
      </div>
    </div>

    <div v-if="statusBanner" class="status-banner" role="status">
      <span>{{ statusBanner }}</span>
      <button
        type="button"
        class="banner-close"
        aria-label="Tutup pesan"
        @click="statusBanner = ''"
      >
        <AppIcon name="close" :size="14" />
      </button>
    </div>

    <div v-if="loadError" class="error-banner" role="alert">
      <span>{{ loadError }}</span>
      <button type="button" class="retry-btn" @click="loadDashboard()">
        Coba Lagi
      </button>
    </div>

    <!-- Kanvas Putih Utama Dashboard -->
    <section class="dashboard-surface" :class="{ 'is-loading': loading }">
      <!-- 2. Task Statistics (Bento Grid 6 Kartu) -->
      <div class="stats-header">
        <h2 class="section-title">Task Statistics</h2>

        <div
          class="scope-pills"
          role="tablist"
          aria-label="Filter cakupan statistik tugas"
        >
          <button
            v-for="opt in scopeOptions"
            :key="opt.key"
            type="button"
            role="tab"
            :aria-selected="statsScope === opt.key"
            class="scope-pill"
            :class="{ 'scope-pill--active': statsScope === opt.key }"
            @click="statsScope = opt.key"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <div class="bento-stats">
        <div class="stat-tile tile-total">
          <span class="tile-label">Total Task</span>
          <strong class="tile-value tile-value--xl">{{
            activeStats.total
          }}</strong>
        </div>

        <div class="stat-tile tile-neutral tile-progress">
          <span class="tile-label">In Progress</span>
          <strong class="tile-value">{{ activeStats.in_progress }}</strong>
        </div>

        <div class="stat-tile tile-neutral tile-todo">
          <span class="tile-label">To do</span>
          <strong class="tile-value">{{ activeStats.todo }}</strong>
        </div>

        <div class="stat-tile tile-completed">
          <span class="tile-label">Completed</span>
          <strong class="tile-value">{{ activeStats.completed }}</strong>
        </div>

        <div class="stat-tile tile-overdue">
          <span class="tile-label">Overdue</span>
          <strong class="tile-value">{{ activeStats.overdue }}</strong>
        </div>

        <div class="stat-tile tile-neutral tile-percentage">
          <span class="tile-label">Percentage</span>
          <strong class="tile-value tile-value--pct"
            >{{ activeStats.completion_percentage }}%</strong
          >
        </div>
      </div>

      <!-- 3. Layout 2 Kolom Bawah: Upcoming Tasks & My Teams Progress -->
      <div class="dashboard-columns">
        <!-- Kolom Kiri: Upcoming Tasks -->
        <section class="soft-panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">Upcoming Tasks</h2>
              <p class="panel-subtitle">
                Tenggat terdekat dari tugas pribadi & tugas Team Anda
              </p>
            </div>

            <button
              type="button"
              class="panel-link-btn"
              @click="router.push('/my-tasks')"
            >
              <span>My Task</span>
              <AppIcon name="arrow-right" :size="13" />
            </button>
          </div>

          <div v-if="loading" class="panel-empty">Memuat daftar tugas...</div>

          <div v-else-if="upcomingTasks.length === 0" class="panel-empty">
            <p class="empty-text">
              Belum ada tugas aktif dengan tenggat waktu terdekat.
            </p>
            <button
              type="button"
              class="empty-cta-btn"
              @click="openCreateTaskModal"
            >
              <AppIcon name="plus" :size="14" />
              <span>Tambah Tugas Pribadi</span>
            </button>
          </div>

          <div v-else class="upcoming-list">
            <button
              v-for="task in upcomingTasks"
              :key="`${task.task_type}-${task.id}`"
              type="button"
              class="upcoming-card"
              @click="openUpcomingTaskDetail(task)"
            >
              <div class="upcoming-main">
                <div class="upcoming-title-row">
                  <span class="upcoming-title">{{ task.title }}</span>
                  <span v-if="task.is_overdue" class="overdue-badge"
                    >Overdue</span
                  >
                </div>

                <div class="upcoming-meta">
                  <span
                    class="source-tag"
                    :class="
                      task.task_type === 'team'
                        ? 'source-tag--team'
                        : 'source-tag--personal'
                    "
                  >
                    <AppIcon
                      v-if="task.task_type === 'team'"
                      name="teams"
                      :size="12"
                    />
                    <span>{{
                      task.task_type === 'team' ? task.team_name : 'My Task'
                    }}</span>
                  </span>
                  <span class="meta-sep">·</span>
                  <span
                    class="deadline-text"
                    :class="{ 'deadline-text--overdue': task.is_overdue }"
                  >
                    {{ formatDeadline(task.deadline) }}
                  </span>
                </div>
              </div>

              <div class="upcoming-side">
                <span
                  class="priority-text"
                  :class="`priority-text--${task.priority}`"
                >
                  {{ priorityLabels[task.priority] || task.priority }}
                </span>
                <span class="status-pill" :class="`status-pill--${task.status}`">
                  {{ statusLabels[task.status] || task.status }}
                </span>
              </div>
            </button>
          </div>
        </section>

        <!-- Kolom Kanan: My Teams & Team Progress -->
        <section class="soft-panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title">My Teams & Progress</h2>
              <p class="panel-subtitle">
                Progres kolaborasi di seluruh Team yang Anda ikuti
              </p>
            </div>

            <button
              type="button"
              class="panel-link-btn"
              @click="router.push('/teams')"
            >
              <span>Kelola Team</span>
              <AppIcon name="arrow-right" :size="13" />
            </button>
          </div>

          <div v-if="loading" class="panel-empty">Memuat daftar team...</div>

          <div v-else-if="teams.length === 0" class="panel-empty">
            <p class="empty-text">
              Anda belum tergabung dalam Team mana pun.
            </p>
            <button
              type="button"
              class="empty-cta-btn"
              @click="router.push('/teams')"
            >
              <AppIcon name="teams" :size="14" />
              <span>Buat atau Gabung Team</span>
            </button>
          </div>

          <div v-else class="teams-list">
            <button
              v-for="(team, index) in teams"
              :key="team.id"
              type="button"
              class="team-progress-card"
              @click="openTeamWorkspace(team.id)"
            >
              <div class="team-card-top">
                <div class="team-name-wrap">
                  <span
                    class="team-dot"
                    :style="{ backgroundColor: getTeamDotColor(index) }"
                  ></span>
                  <span class="team-name">{{ team.name }}</span>
                </div>

                <span class="role-badge">{{
                  roleLabels[team.my_role] || team.my_role
                }}</span>
              </div>

              <div class="team-card-meta">
                <span>{{ team.member_count }} anggota</span>
                <span class="meta-sep">·</span>
                <span
                  >{{ team.completed_tasks }} / {{ team.total_tasks }} tugas
                  selesai</span
                >
                <template v-if="team.overdue_tasks > 0">
                  <span class="meta-sep">·</span>
                  <span class="team-overdue-note"
                    >{{ team.overdue_tasks }} overdue</span
                  >
                </template>
              </div>

              <div class="team-progress-wrap">
                <div class="team-progress-labels">
                  <span class="progress-caption">Progress</span>
                  <strong class="progress-pct"
                    >{{ team.completion_percentage }}%</strong
                  >
                </div>
                <div class="progress-track">
                  <div
                    class="progress-fill"
                    :style="{ width: `${team.completion_percentage}%` }"
                  ></div>
                </div>
              </div>
            </button>
          </div>
        </section>
      </div>
    </section>

    <!-- Modal Quick Create Personal Task -->
    <TaskFormModal
      :open="createModalOpen"
      :task="null"
      :submitting="createSubmitting"
      :error-message="createError"
      @close="createModalOpen = false"
      @submit="handleCreatePersonalTask"
    />
  </AppShell>
</template>

<style scoped>
/* 1. Welcome Header */
.welcome-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}

.welcome-title {
  margin: 0 0 4px;
  font-size: 22px;
  font-weight: 700;
  color: var(--color-text);
  letter-spacing: -0.01em;
}

.welcome-subtitle {
  margin: 0;
  font-size: 13px;
  color: var(--color-text-muted);
}

.welcome-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border-radius: 999px;
  padding: 9px 18px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition:
    background-color 0.16s ease,
    border-color 0.16s ease,
    transform 0.12s ease;
}

.action-btn:active {
  transform: scale(0.98);
}

.action-btn--secondary {
  background-color: var(--color-white);
  color: var(--color-text);
  border: 1px solid #d7e2e6;
}

.action-btn--secondary:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.action-btn--primary {
  background-color: var(--color-primary);
  color: var(--color-white);
  border: 1px solid var(--color-primary);
}

.action-btn--primary:hover {
  background-color: var(--color-primary-hover);
}

/* Status & Error Banners */
.status-banner,
.error-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 16px;
  border-radius: 14px;
  margin-bottom: 14px;
  font-size: 13px;
  font-weight: 500;
}

.status-banner {
  background-color: #e6f5f0;
  color: #0f6a4b;
}

.banner-close {
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
  display: inline-flex;
  padding: 2px;
}

.error-banner {
  background-color: #fef2f2;
  color: #b91c1c;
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

/* Main White Surface */
.dashboard-surface {
  background-color: var(--color-white);
  border-radius: 22px;
  padding: 24px 26px 28px;
  box-shadow: 0 2px 12px rgba(17, 24, 39, 0.025);
  transition: opacity 0.18s ease;
}

.dashboard-surface.is-loading {
  opacity: 0.72;
}

/* 2. Task Statistics Header & Scope Filter */
.stats-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}

.section-title {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: var(--color-text);
}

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
  padding: 5px 13px;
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

/* Bento Grid 6 Kartu (seragam dengan TeamOverviewTab) */
.bento-stats {
  display: grid;
  grid-template-columns: 1.05fr 1.15fr 1.05fr 0.62fr;
  grid-template-rows: 74px 74px;
  gap: 12px;
  margin-bottom: 20px;
}

.stat-tile {
  border-radius: 16px;
  padding: 14px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.tile-total {
  grid-column: 1;
  grid-row: 1 / 3;
  background-color: var(--color-primary);
  color: var(--color-white);
  flex-direction: column;
  align-items: stretch;
}

.tile-progress {
  grid-column: 2;
  grid-row: 1;
}

.tile-todo {
  grid-column: 2;
  grid-row: 2;
}

.tile-completed {
  grid-column: 3;
  grid-row: 1;
  background-color: #159e30;
  color: var(--color-white);
}

.tile-overdue {
  grid-column: 3;
  grid-row: 2;
  background-color: #c93333;
  color: var(--color-white);
}

.tile-percentage {
  grid-column: 4;
  grid-row: 1 / 3;
  flex-direction: column;
  align-items: stretch;
}

.tile-neutral {
  background-color: #eaf1f3;
  color: var(--color-text);
}

.tile-label {
  font-size: 12.5px;
  font-weight: 500;
  align-self: flex-start;
}

.tile-total .tile-label {
  font-size: 14.5px;
}

.tile-value {
  font-size: 32px;
  font-weight: 600;
  line-height: 1;
}

.tile-value--xl {
  font-size: 46px;
  align-self: flex-end;
}

.tile-value--pct {
  font-size: 32px;
  align-self: flex-end;
}

/* 3. Layout 2 Kolom Bawah */
.dashboard-columns {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.95fr);
  gap: 16px;
  align-items: start;
}

.soft-panel {
  min-width: 0;
  width: 100%;
  box-sizing: border-box;
  background-color: #eaf1f3;
  border-radius: 18px;
  padding: 18px 18px 20px;
}

.panel-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.panel-header > div {
  min-width: 0;
  flex: 1;
}

.panel-title {
  margin: 0 0 3px;
  font-size: 16px;
  font-weight: 700;
  color: var(--color-text);
}

.panel-subtitle {
  margin: 0;
  font-size: 12px;
  color: var(--color-text-muted);
}

.panel-link-btn {
  border: none;
  background-color: var(--color-white);
  color: var(--color-primary);
  border-radius: 999px;
  padding: 6px 12px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.15s ease;
}

.panel-link-btn:hover {
  background-color: #f4f9fa;
}

.panel-empty {
  background-color: var(--color-white);
  border-radius: 14px;
  padding: 26px 18px;
  text-align: center;
  font-size: 13px;
  color: var(--color-text-muted);
}

.empty-text {
  margin: 0 0 12px;
}

.empty-cta-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--color-primary);
  background-color: var(--color-white);
  color: var(--color-primary);
  border-radius: 999px;
  padding: 7px 14px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.empty-cta-btn:hover {
  background-color: var(--color-primary);
  color: var(--color-white);
}

/* Upcoming Tasks Cards */
.upcoming-list,
.teams-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.upcoming-card {
  width: 100%;
  border: 1px solid transparent;
  background-color: var(--color-white);
  border-radius: 14px;
  padding: 13px 15px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  text-align: left;
  font-family: inherit;
  cursor: pointer;
  transition:
    border-color 0.16s ease,
    transform 0.12s ease,
    box-shadow 0.16s ease;
}

.upcoming-card:hover {
  border-color: rgba(30, 134, 146, 0.38);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(17, 24, 39, 0.05);
}

.upcoming-main {
  min-width: 0;
  flex: 1;
}

.upcoming-title-row {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 5px;
}

.upcoming-title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--color-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.overdue-badge {
  font-size: 10px;
  font-weight: 700;
  color: #b91c1c;
  background-color: #fee2e2;
  padding: 2px 7px;
  border-radius: 999px;
  flex-shrink: 0;
}

.upcoming-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 11.5px;
  color: var(--color-text-muted);
}

.source-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-weight: 500;
}

.source-tag--team {
  color: var(--color-primary);
}

.source-tag--personal {
  color: #556268;
}

.meta-sep {
  color: #b0bcc1;
}

.deadline-text--overdue {
  color: #c93333;
  font-weight: 600;
}

.upcoming-side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  flex-shrink: 0;
}

.priority-text {
  font-size: 11.5px;
  font-weight: 700;
}

.priority-text--high {
  color: #e02424;
}

.priority-text--medium {
  color: #d98a06;
}

.priority-text--low {
  color: #159e30;
}

.status-pill {
  font-size: 10.5px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 999px;
  background-color: #eef3f5;
  color: #4b5563;
}

.status-pill--in_progress {
  background-color: #e4f3f5;
  color: var(--color-primary);
}

/* Team Progress Cards */
.team-progress-card {
  width: 100%;
  border: 1px solid transparent;
  background-color: var(--color-white);
  border-radius: 14px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-align: left;
  font-family: inherit;
  cursor: pointer;
  transition:
    border-color 0.16s ease,
    transform 0.12s ease,
    box-shadow 0.16s ease;
}

.team-progress-card:hover {
  border-color: rgba(30, 134, 146, 0.38);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(17, 24, 39, 0.05);
}

.team-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.team-name-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.team-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.team-name {
  font-size: 14px;
  font-weight: 700;
  color: var(--color-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.role-badge {
  font-size: 11px;
  font-weight: 600;
  color: var(--color-text);
  border: 1px solid #d0dce0;
  padding: 2px 9px;
  border-radius: 999px;
  flex-shrink: 0;
}

.team-card-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 11.5px;
  color: var(--color-text-muted);
}

.team-overdue-note {
  color: #c93333;
  font-weight: 600;
}

.team-progress-wrap {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 2px;
}

.team-progress-labels {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
}

.progress-caption {
  color: var(--color-text-muted);
}

.progress-pct {
  color: var(--color-primary);
  font-weight: 700;
}

.progress-track {
  width: 100%;
  height: 6px;
  background-color: #e4ecef;
  border-radius: 999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: var(--color-primary);
  border-radius: 999px;
  transition: width 0.25s ease;
}

/* Responsif Tablet & HP */
@media (max-width: 1024px) {
  .bento-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: auto;
  }

  .tile-total,
  .tile-progress,
  .tile-todo,
  .tile-completed,
  .tile-overdue,
  .tile-percentage {
    grid-column: auto;
    grid-row: auto;
    flex-direction: row;
    align-items: center;
    min-height: 70px;
  }

  .tile-value--xl,
  .tile-value--pct {
    font-size: 30px;
    align-self: center;
  }

  .dashboard-columns {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 640px) {
  .dashboard-surface {
    padding: 18px 14px 20px;
    border-radius: 18px;
    overflow: hidden;
  }

  .welcome-title {
    font-size: 19px;
  }

  .welcome-actions {
    width: 100%;
  }

  .action-btn {
    flex: 1;
    justify-content: center;
  }

  .bento-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
  }

  .stat-tile {
    padding: 12px 12px;
    min-width: 0;
    gap: 6px;
  }

  .tile-label,
  .tile-total .tile-label {
    font-size: 11.5px;
    line-height: 1.25;
    align-self: center;
  }

  .tile-value,
  .tile-value--xl,
  .tile-value--pct {
    font-size: 21px;
    flex-shrink: 0;
  }

  .soft-panel {
    padding: 14px 12px 15px;
  }

  .panel-header {
    gap: 8px;
    flex-wrap: wrap;
  }

  .panel-empty {
    padding: 20px 12px;
  }

  .empty-cta-btn {
    max-width: 100%;
    white-space: normal;
    text-align: center;
  }

  .upcoming-card {
    flex-direction: column;
    align-items: flex-start;
  }

  .upcoming-side {
    width: 100%;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding-top: 6px;
    border-top: 1px solid #f0f4f6;
  }
}
</style>
