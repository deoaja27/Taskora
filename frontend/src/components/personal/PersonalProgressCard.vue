<script setup>
defineProps({
  title: {
    type: String,
    default: 'Personal progress',
  },
  subtitle: {
    type: String,
    default: 'Ringkasan semua tugas pribadimu',
  },
  bordered: {
    type: Boolean,
    default: false,
  },
  progress: {
    type: Object,
    required: true,
    default: () => ({
      total: 0,
      todo: 0,
      in_progress: 0,
      completed: 0,
      overdue: 0,
      completion_percentage: 0,
    }),
  },
});
</script>

<template>
  <section class="progress-card" :class="{ 'progress-card--bordered': bordered }">
    <div class="progress-head">
      <h2 class="widget-title">{{ title }}</h2>
      <p class="widget-subtitle">{{ subtitle }}</p>
    </div>

    <div class="progress-summary">
      <div class="progress-ratio">
        <span class="ratio-big">{{ progress.completed }}</span>
        <span class="ratio-rest">/ {{ progress.total }} tugas selesai</span>
      </div>
      <span class="progress-badge">{{ progress.completion_percentage }}%</span>
    </div>

    <div
      class="progress-track"
      role="progressbar"
      :aria-valuenow="progress.completion_percentage"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div
        class="progress-fill"
        :style="{ width: `${progress.completion_percentage}%` }"
      ></div>
    </div>

    <ul class="progress-breakdown">
      <li class="breakdown-row">
        <span class="breakdown-label">
          <span class="status-dot dot-completed"></span>
          <span>Completed</span>
        </span>
        <span class="breakdown-count">{{ progress.completed }} tugas</span>
      </li>
      <li class="breakdown-row">
        <span class="breakdown-label">
          <span class="status-dot dot-progress"></span>
          <span>In Progress</span>
        </span>
        <span class="breakdown-count">{{ progress.in_progress }} tugas</span>
      </li>
      <li class="breakdown-row">
        <span class="breakdown-label">
          <span class="status-dot dot-todo"></span>
          <span>To do</span>
        </span>
        <span class="breakdown-count">{{ progress.todo }} tugas</span>
      </li>
      <li class="breakdown-row">
        <span class="breakdown-label">
          <span class="status-dot dot-overdue"></span>
          <span>Overdue</span>
        </span>
        <span class="breakdown-count breakdown-count--danger">
          {{ progress.overdue }} tugas
        </span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.progress-card {
  background-color: var(--color-white);
  border-radius: 18px;
  padding: 20px;
  box-shadow: 0 6px 20px rgba(30, 134, 146, 0.06);
}

.progress-card--bordered {
  border: 1px solid #e6eff1;
  box-shadow: none;
}

.progress-head {
  margin-bottom: 14px;
}

.widget-title {
  margin: 0 0 4px;
  font-size: 16.5px;
  font-weight: 700;
  color: var(--color-text);
}

.widget-subtitle {
  margin: 0;
  font-size: 12px;
  font-weight: 400;
  color: var(--color-text-muted);
}

.progress-summary {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.progress-ratio {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.ratio-big {
  font-size: 26px;
  font-weight: 700;
  color: var(--color-primary);
  line-height: 1;
}

.ratio-rest {
  font-size: 12.5px;
  font-weight: 400;
  color: var(--color-text-muted);
}

.progress-badge {
  padding: 3px 9px;
  border-radius: 9999px;
  background-color: #e6f4f5;
  color: var(--color-primary);
  font-size: 11.5px;
  font-weight: 600;
}

.progress-track {
  width: 100%;
  height: 8px;
  border-radius: 9999px;
  background-color: #e6eff1;
  overflow: hidden;
  margin-bottom: 16px;
}

.progress-fill {
  height: 100%;
  border-radius: 9999px;
  background-color: var(--color-primary);
  transition: width 0.25s ease;
}

.progress-breakdown {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.breakdown-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12.5px;
}

.breakdown-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--color-text-muted);
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 9999px;
  flex-shrink: 0;
}

.dot-completed {
  background-color: var(--color-primary);
}

.dot-progress {
  background-color: #d97706;
}

.dot-todo {
  background-color: #64748b;
}

.dot-overdue {
  background-color: #dc2626;
}

.breakdown-count {
  font-weight: 500;
  color: var(--color-text);
}

.breakdown-count--danger {
  color: #dc2626;
}
</style>
