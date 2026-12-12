<script setup>
import { computed, ref } from 'vue';
import AppIcon from '@/components/common/AppIcon.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';

const props = defineProps({
  team: {
    type: Object,
    required: true,
  },
  recentTasks: {
    type: Array,
    default: () => [],
  },
  regenerating: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['regenerate-code', 'open-tasks-tab']);

const copied = ref(false);

const stats = computed(
  () =>
    props.team.progress || {
      total: 0,
      todo: 0,
      in_progress: 0,
      completed: 0,
      overdue: 0,
      completion_percentage: 0,
    }
);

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

async function handleCopyCode() {
  if (!props.team.invite_code) return;
  try {
    await navigator.clipboard.writeText(props.team.invite_code);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch {
    copied.value = false;
  }
}

function formatDeadline(dateString) {
  if (!dateString) return 'Tanpa deadline';
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
</script>

<template>
  <div class="overview-wrap">
    <!-- Bento Grid 6 Kartu Statistik -->
    <div class="bento-stats">
      <div class="stat-tile tile-total">
        <span class="tile-label">Total Task</span>
        <strong class="tile-value tile-value--xl">{{ stats.total }}</strong>
      </div>

      <div class="stat-tile tile-neutral tile-progress">
        <span class="tile-label">In Progress</span>
        <strong class="tile-value">{{ stats.in_progress }}</strong>
      </div>

      <div class="stat-tile tile-neutral tile-todo">
        <span class="tile-label">To do</span>
        <strong class="tile-value">{{ stats.todo }}</strong>
      </div>

      <div class="stat-tile tile-completed">
        <span class="tile-label">Completed</span>
        <strong class="tile-value">{{ stats.completed }}</strong>
      </div>

      <div class="stat-tile tile-overdue">
        <span class="tile-label">Overdue</span>
        <strong class="tile-value">{{ stats.overdue }}</strong>
      </div>

      <div class="stat-tile tile-neutral tile-percentage">
        <span class="tile-label">Percentage</span>
        <strong class="tile-value tile-value--pct">
          {{ stats.completion_percentage }}%
        </strong>
      </div>
    </div>

    <!-- Banner Invitation Code (Khusus Owner & Manager) -->
    <div v-if="team.invite_code" class="invite-banner">
      <div class="invite-info">
        <span class="invite-label">Invitation Code</span>
        <span class="invite-code-text">{{ team.invite_code }}</span>
      </div>

      <div class="invite-actions">
        <button
          type="button"
          class="invite-btn invite-btn--secondary"
          :disabled="regenerating"
          @click="emit('regenerate-code')"
        >
          <AppIcon name="refresh" :size="14" />
          <span>{{ regenerating ? 'Membuat...' : 'Buat Ulang' }}</span>
        </button>

        <button
          type="button"
          class="invite-btn invite-btn--primary"
          @click="handleCopyCode"
        >
          <AppIcon name="copy" :size="14" />
          <span>{{ copied ? 'Tersalin!' : 'Salin Kode' }}</span>
        </button>
      </div>
    </div>

    <!-- Ruang Bawah Overview: Deskripsi Team + Tugas Terbaru -->
    <div class="overview-bottom-grid">
      <!-- Kartu Deskripsi & Info Team -->
      <section class="bottom-box about-box">
        <h3 class="section-heading">About Team</h3>
        <p class="about-desc">
          {{ team.description || 'Belum ada deskripsi untuk team ini.' }}
        </p>

        <div class="about-meta">
          <div class="about-meta-row">
            <span class="about-meta-key">Owner</span>
            <span class="about-owner">
              <UserAvatar
                :name="team.owner_name"
                :avatar-url="team.owner_avatar_url"
                :size="22"
              />
              <span>{{ team.owner_name }}</span>
            </span>
          </div>
          <div class="about-meta-row">
            <span class="about-meta-key">Total Anggota</span>
            <strong class="about-meta-val">{{ team.member_count }} Orang</strong>
          </div>
          <div class="about-meta-row">
            <span class="about-meta-key">Role Anda</span>
            <span class="about-role-chip">{{ team.my_role }}</span>
          </div>
        </div>
      </section>

      <!-- Daftar Ringkas Tugas Team Terbaru -->
      <section class="bottom-box recent-tasks-box">
        <div class="recent-head">
          <h3 class="section-heading">Recent Team Tasks</h3>
          <button
            type="button"
            class="see-all-btn"
            @click="emit('open-tasks-tab')"
          >
            <span>Lihat Semua</span>
            <AppIcon name="arrow-right" :size="13" />
          </button>
        </div>

        <div v-if="recentTasks.length === 0" class="recent-empty">
          Belum ada tugas di team ini.
        </div>

        <ul v-else class="recent-list">
          <li v-for="task in recentTasks" :key="task.id" class="recent-item">
            <div class="recent-main">
              <div class="recent-title-row">
                <span class="recent-title">{{ task.title }}</span>
                <span v-if="task.is_overdue" class="mini-overdue">Overdue</span>
              </div>
              <div class="recent-sub">
                <span class="recent-assignee">
                  <UserAvatar
                    v-if="task.assigned_to"
                    :name="task.assigned_to_name"
                    :avatar-url="task.assigned_to_avatar_url"
                    :size="18"
                  />
                  <span>{{
                    task.assigned_to_name || 'Unassigned'
                  }}</span>
                </span>
                <span>·</span>
                <span>{{ formatDeadline(task.deadline) }}</span>
              </div>
            </div>

            <div class="recent-badges">
              <span
                class="priority-chip"
                :class="`priority-${task.priority}`"
              >
                {{ priorityLabels[task.priority] || task.priority }}
              </span>
              <span class="status-chip" :class="`status-${task.status}`">
                {{ statusLabels[task.status] || task.status }}
              </span>
            </div>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
.overview-wrap {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* Bento Statistics Grid */
.bento-stats {
  display: grid;
  grid-template-columns: 1.05fr 1.15fr 1.05fr 0.62fr;
  grid-template-rows: 74px 74px;
  gap: 12px;
}

.stat-tile {
  border-radius: 16px;
  padding: 14px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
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

/* Invitation Code Banner */
.invite-banner {
  background-color: #eaf1f3;
  border-radius: 16px;
  padding: 16px 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.invite-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.invite-label {
  font-size: 11.5px;
  font-weight: 400;
  color: var(--color-text-muted);
}

.invite-code-text {
  font-size: 28px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--color-primary);
  line-height: 1.15;
}

.invite-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.invite-btn {
  height: 34px;
  padding: 0 14px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: background-color 0.15s ease, opacity 0.15s ease;
}

.invite-btn--primary {
  border: none;
  background-color: var(--color-primary);
  color: var(--color-white);
}

.invite-btn--primary:hover {
  background-color: var(--color-primary-hover);
}

.invite-btn--secondary {
  border: 1px solid #cbd5e1;
  background-color: var(--color-white);
  color: var(--color-text);
}

.invite-btn--secondary:hover:not(:disabled) {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.invite-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Bottom Section: About Team & Recent Tasks */
.overview-bottom-grid {
  display: grid;
  grid-template-columns: 290px minmax(0, 1fr);
  gap: 14px;
  margin-top: 4px;
}

.bottom-box {
  background-color: #f7fafb;
  border: 1px solid #e6eff1;
  border-radius: 16px;
  padding: 18px 20px;
}

.section-heading {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--color-text);
}

.about-desc {
  margin: 10px 0 16px;
  font-size: 12.5px;
  font-weight: 300;
  color: var(--color-text-muted);
  line-height: 1.55;
  white-space: pre-wrap;
}

.about-meta {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid #e6eff1;
}

.about-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
}

.about-meta-key {
  color: var(--color-text-muted);
}

.about-meta-val {
  color: var(--color-text);
  font-weight: 600;
}

.about-owner {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-weight: 600;
  color: var(--color-text);
}

.about-role-chip {
  padding: 3px 9px;
  border-radius: 9999px;
  background-color: #e6f4f5;
  color: var(--color-primary);
  font-size: 11px;
  font-weight: 600;
  text-transform: capitalize;
}

.recent-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.see-all-btn {
  border: none;
  background: transparent;
  color: var(--color-primary);
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  padding: 0;
}

.see-all-btn:hover {
  text-decoration: underline;
}

.recent-empty {
  padding: 22px 10px;
  text-align: center;
  font-size: 12.5px;
  color: var(--color-text-muted);
}

.recent-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.recent-item {
  background-color: var(--color-white);
  border: 1px solid #edf2f5;
  border-radius: 12px;
  padding: 11px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.recent-main {
  min-width: 0;
}

.recent-title-row {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 4px;
}

.recent-title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mini-overdue {
  padding: 1px 7px;
  border-radius: 9999px;
  background-color: #fef2f2;
  color: #dc2626;
  font-size: 10px;
  font-weight: 600;
  flex-shrink: 0;
}

.recent-sub {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11.5px;
  color: var(--color-text-muted);
}

.recent-assignee {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.recent-badges {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.priority-chip,
.status-chip {
  padding: 3px 9px;
  border-radius: 9999px;
  font-size: 11px;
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

.status-completed {
  background-color: #f0fdf4;
  color: #16a34a;
}

.status-in_progress {
  background-color: #eef7f8;
  color: var(--color-primary);
}

.status-todo {
  background-color: #f1f5f9;
  color: #64748b;
}

@media (max-width: 960px) {
  .bento-stats {
    grid-template-columns: 1fr 1fr;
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

  .overview-bottom-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .bento-stats {
    gap: 8px;
  }

  .stat-tile {
    padding: 12px 14px;
  }

  .tile-value,
  .tile-value--xl,
  .tile-value--pct {
    font-size: 24px;
  }

  .invite-banner {
    flex-direction: column;
    align-items: flex-start;
    padding: 14px 16px;
  }

  .invite-code-text {
    font-size: 22px;
  }

  .invite-actions {
    width: 100%;
  }

  .invite-btn {
    flex: 1;
    justify-content: center;
  }

  .recent-item {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
