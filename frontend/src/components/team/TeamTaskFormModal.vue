<script setup>
import { computed, ref, watch } from 'vue';
import AppIcon from '@/components/common/AppIcon.vue';

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  task: {
    type: Object,
    default: null,
  },
  members: {
    type: Array,
    default: () => [],
  },
  defaultAssigneeId: {
    type: [Number, String],
    default: null,
  },
  submitting: {
    type: Boolean,
    default: false,
  },
  errorMessage: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['close', 'submit']);

const title = ref('');
const description = ref('');
const priority = ref('high');
const deadline = ref('');
const assignedTo = ref('');
const localError = ref('');
const priorityMenuOpen = ref(false);

const priorityOptions = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const isEditMode = computed(() => Boolean(props.task));

const selectedPriorityLabel = computed(
  () =>
    priorityOptions.find((opt) => opt.value === priority.value)?.label || 'High'
);

function toInputDate(dateString) {
  if (!dateString) return '';
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

watch(
  () => [props.open, props.task, props.defaultAssigneeId],
  ([isOpen]) => {
    if (!isOpen) return;
    localError.value = '';
    priorityMenuOpen.value = false;

    if (props.task) {
      title.value = props.task.title || '';
      description.value = props.task.description || '';
      priority.value = props.task.priority || 'medium';
      deadline.value = toInputDate(props.task.deadline);
      assignedTo.value = props.task.assigned_to
        ? String(props.task.assigned_to)
        : '';
    } else {
      title.value = '';
      description.value = '';
      priority.value = 'high';
      deadline.value = '';
      assignedTo.value = props.defaultAssigneeId
        ? String(props.defaultAssigneeId)
        : '';
    }
  },
  { immediate: true }
);

function handleSubmit() {
  localError.value = '';
  const cleanTitle = title.value.trim();

  if (!cleanTitle) {
    localError.value = 'Judul tugas wajib diisi.';
    return;
  }

  let deadlineIso = null;
  if (deadline.value) {
    const [y, m, d] = deadline.value.split('-').map(Number);
    deadlineIso = new Date(y, m - 1, d, 23, 59, 0).toISOString();
  }

  emit('submit', {
    title: cleanTitle,
    description: description.value.trim(),
    priority: priority.value,
    deadline: deadlineIso,
    assigned_to: assignedTo.value ? Number(assignedTo.value) : null,
    ...(isEditMode.value ? { status: props.task.status } : {}),
  });
}
</script>

<template>
  <div
    v-if="open"
    class="modal-backdrop"
    role="dialog"
    aria-modal="true"
    @click.self="emit('close')"
  >
    <div class="modal-card" @click="priorityMenuOpen = false">
      <h2 class="modal-title">
        {{ isEditMode ? 'Edit Team Task' : 'New Task' }}
      </h2>

      <div v-if="localError || errorMessage" class="modal-alert" role="alert">
        {{ localError || errorMessage }}
      </div>

      <form class="modal-form" @submit.prevent="handleSubmit" novalidate>
        <div class="modal-field">
          <label class="modal-label" for="team-task-title">Title</label>
          <input
            id="team-task-title"
            v-model="title"
            type="text"
            class="modal-input"
            placeholder="click here to add title for your task"
            maxlength="200"
            required
          />
        </div>

        <div class="modal-field">
          <label class="modal-label" for="team-task-assignee">Assign to</label>
          <select
            id="team-task-assignee"
            v-model="assignedTo"
            class="modal-input modal-assignee-select"
          >
            <option value="">Unassigned (Belum ditugaskan)</option>
            <option
              v-for="m in members"
              :key="m.user_id"
              :value="String(m.user_id)"
            >
              {{ m.name }} ({{ m.role }})
            </option>
          </select>
        </div>

        <div class="modal-split-row">
          <div class="modal-field">
            <label class="modal-label" for="team-task-desc">Description</label>
            <textarea
              id="team-task-desc"
              v-model="description"
              class="modal-textarea"
              placeholder="click here to add description for your task"
              rows="4"
            ></textarea>
          </div>

          <div class="modal-side-fields">
            <div class="modal-field">
              <span class="modal-label">Priority</span>
              <div class="priority-dropdown" @click.stop>
                <button
                  type="button"
                  class="priority-trigger"
                  :class="`priority-text-${priority}`"
                  :aria-expanded="priorityMenuOpen"
                  @click="priorityMenuOpen = !priorityMenuOpen"
                >
                  <span>{{ selectedPriorityLabel }}</span>
                  <AppIcon
                    name="chevron-down"
                    :size="15"
                    class="priority-chevron"
                    :class="{ 'priority-chevron--open': priorityMenuOpen }"
                  />
                </button>

                <div v-if="priorityMenuOpen" class="priority-menu" role="listbox">
                  <button
                    v-for="opt in priorityOptions"
                    :key="opt.value"
                    type="button"
                    class="priority-option"
                    :class="[
                      `priority-text-${opt.value}`,
                      { 'priority-option--active': priority === opt.value },
                    ]"
                    @click="
                      priority = opt.value;
                      priorityMenuOpen = false;
                    "
                  >
                    {{ opt.label }}
                  </button>
                </div>
              </div>
            </div>

            <div class="modal-field">
              <label class="modal-label" for="team-task-deadline"
                >Deadline</label
              >
              <input
                id="team-task-deadline"
                v-model="deadline"
                type="date"
                class="modal-input modal-date-input"
              />
            </div>
          </div>
        </div>

        <div class="modal-actions">
          <button
            type="submit"
            class="modal-btn modal-btn--primary"
            :disabled="submitting"
          >
            {{ submitting ? 'Saving...' : 'Save' }}
          </button>
          <button
            type="button"
            class="modal-btn modal-btn--secondary"
            :disabled="submitting"
            @click="emit('close')"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background-color: rgba(15, 23, 42, 0.38);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 16px;
  z-index: 66;
}

.modal-card {
  width: 100%;
  max-width: 540px;
  background-color: #f4f8f9;
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 22px;
  padding: 28px 28px 24px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.22);
}

.modal-title {
  margin: 0 0 18px;
  font-size: 24px;
  font-weight: 700;
  color: var(--color-text);
}

.modal-alert {
  padding: 10px 14px;
  border-radius: 10px;
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-border);
  color: var(--color-error-text);
  font-size: 12.5px;
  margin-bottom: 14px;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.modal-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.modal-label {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--color-text);
}

.modal-input,
.modal-textarea {
  width: 100%;
  border: 1px solid #e2ecef;
  border-radius: 12px;
  background-color: var(--color-white);
  font-size: 13px;
  font-weight: 300;
  color: var(--color-text);
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.modal-input {
  height: 40px;
  padding: 0 14px;
}

.modal-assignee-select {
  font-weight: 400;
  cursor: pointer;
}

.modal-textarea {
  padding: 12px 14px;
  resize: vertical;
  min-height: 112px;
  line-height: 1.5;
}

.modal-input::placeholder,
.modal-textarea::placeholder {
  color: #b0b7c3;
}

.modal-input:focus,
.modal-textarea:focus,
.priority-trigger:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(30, 134, 146, 0.12);
}

.priority-dropdown {
  position: relative;
}

.priority-trigger {
  width: 100%;
  height: 40px;
  padding: 0 14px;
  border: 1px solid #e2ecef;
  border-radius: 12px;
  background-color: var(--color-white);
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  outline: none;
}

.priority-chevron {
  transition: transform 0.15s ease;
}

.priority-chevron--open {
  transform: rotate(180deg);
}

.priority-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  padding: 6px;
  border-radius: 12px;
  background-color: var(--color-white);
  border: 1px solid #e2ecef;
  box-shadow: 0 12px 26px rgba(15, 23, 42, 0.14);
  display: flex;
  flex-direction: column;
  gap: 2px;
  z-index: 20;
}

.priority-option {
  width: 100%;
  padding: 8px 10px;
  border: none;
  border-radius: 8px;
  background: transparent;
  font-size: 13px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}

.priority-option:hover,
.priority-option--active {
  background-color: #f4f8f9;
}

.priority-text-high {
  color: #dc2626;
}

.priority-text-medium {
  color: #d97706;
}

.priority-text-low {
  color: #16a34a;
}

.modal-split-row {
  display: grid;
  grid-template-columns: 1fr 165px;
  gap: 14px;
  align-items: start;
}

.modal-side-fields {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.modal-date-input {
  font-weight: 400;
}

.modal-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 6px;
}

.modal-btn {
  width: 100%;
  height: 42px;
  border-radius: 9999px;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, opacity 0.15s ease;
}

.modal-btn--primary {
  border: none;
  background-color: var(--color-primary);
  color: var(--color-white);
}

.modal-btn--primary:hover:not(:disabled) {
  background-color: var(--color-primary-hover);
}

.modal-btn--secondary {
  border: 1px solid #e2ecef;
  background-color: var(--color-white);
  color: var(--color-text);
}

.modal-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

@media (max-width: 560px) {
  .modal-card {
    padding: 22px 18px;
  }

  .modal-split-row {
    grid-template-columns: 1fr;
  }
}
</style>
