<script setup>
import UserAvatar from '@/components/common/UserAvatar.vue';

const props = defineProps({
  members: {
    type: Array,
    default: () => [],
  },
  tasks: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['select-member']);

const roleLabels = {
  owner: 'Owner',
  manager: 'Manager',
  member: 'Member',
};

const avatarPalette = ['#fb7185', '#1e8692', '#0d9488', '#6366f1', '#d97706'];

function getMemberCompletionPct(userId) {
  const memberTasks = props.tasks.filter((t) => t.assigned_to === userId);
  if (memberTasks.length === 0) return 0;
  const completed = memberTasks.filter((t) => t.status === 'completed').length;
  return Math.round((completed / memberTasks.length) * 100);
}
</script>

<template>
  <div class="members-tab">
    <p class="members-count-text">Total Members : {{ members.length }}</p>

    <div v-if="members.length === 0" class="members-empty">
      Belum ada anggota di team ini.
    </div>

    <div v-else class="members-grid">
      <button
        v-for="(member, idx) in members"
        :key="member.user_id"
        type="button"
        class="member-card"
        @click="emit('select-member', member)"
      >
        <div class="member-top">
          <UserAvatar
            :name="member.name"
            :avatar-url="member.avatar_url"
            :size="56"
            :bg-color="avatarPalette[idx % avatarPalette.length]"
          />

          <div class="member-identity">
            <span class="member-name">{{ member.name }}</span>
            <span class="member-role">
              {{ roleLabels[member.role] || member.role }}
            </span>
          </div>
        </div>

        <div class="member-progress">
          <div class="member-pct-row">
            <span class="member-pct">
              {{ getMemberCompletionPct(member.user_id) }}%
            </span>
          </div>
          <div class="member-track">
            <div
              class="member-fill"
              :style="{ width: `${getMemberCompletionPct(member.user_id)}%` }"
            ></div>
          </div>
        </div>
      </button>
    </div>
  </div>
</template>

<style scoped>
.members-tab {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.members-count-text {
  margin: 0;
  font-size: 13px;
  font-weight: 400;
  color: var(--color-text-muted);
}

.members-empty {
  padding: 36px 16px;
  text-align: center;
  font-size: 13px;
  color: var(--color-text-muted);
}

.members-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.member-card {
  width: 100%;
  background-color: #eaf1f3;
  border: 1px solid var(--color-primary);
  border-radius: 16px;
  padding: 16px 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: left;
  cursor: pointer;
  transition: transform 0.14s ease, box-shadow 0.14s ease,
    background-color 0.14s ease;
}

.member-card:hover {
  background-color: #e1ecef;
  box-shadow: 0 8px 20px rgba(30, 134, 146, 0.12);
  transform: translateY(-1px);
}

.member-top {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.member-identity {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.member-name {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.member-role {
  font-size: 10.5px;
  font-weight: 400;
  color: var(--color-text-muted);
}

.member-progress {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.member-pct-row {
  display: flex;
  justify-content: flex-end;
}

.member-pct {
  font-size: 10px;
  font-weight: 500;
  color: var(--color-text-muted);
}

.member-track {
  width: 100%;
  height: 4px;
  border-radius: 9999px;
  background-color: #d3e0e3;
  overflow: hidden;
}

.member-fill {
  height: 100%;
  border-radius: 9999px;
  background-color: var(--color-primary);
  transition: width 0.25s ease;
}

@media (max-width: 1120px) {
  .members-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 820px) {
  .members-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 520px) {
  .members-grid {
    grid-template-columns: 1fr;
  }
}
</style>
