<script setup>
import { computed } from 'vue';
import UserAvatar from '@/components/common/UserAvatar.vue';

const props = defineProps({
  team: {
    type: Object,
    required: true,
  },
});

const avatarPalette = ['#1E8692', '#334155', '#0D9488', '#D97706', '#6366F1'];

const roleLabels = {
  owner: 'Owner',
  manager: 'Manager',
  member: 'Member',
};

function getInitials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'U'
  );
}

const previewMembers = computed(() => {
  if (Array.isArray(props.team.member_previews)) {
    return props.team.member_previews.slice(0, 3);
  }
  return [];
});

const extraMembersCount = computed(() => {
  const total = props.team.member_count || 0;
  return total > 3 ? total - 3 : 0;
});
</script>

<template>
  <article class="team-card">
    <div class="team-card-head">
      <h2 class="team-name">{{ team.name }}</h2>
      <p class="team-desc">
        {{ team.description || 'Belum ada deskripsi untuk team ini.' }}
      </p>
    </div>

    <div class="team-meta-grid">
      <!-- Owner -->
      <div class="meta-block">
        <span class="meta-label">Owner</span>
        <div class="owner-cell">
          <UserAvatar
            :name="team.owner_name"
            :avatar-url="team.owner_avatar_url"
            :size="24"
          />
          <span class="owner-name">{{ team.owner_name || 'Owner' }}</span>
        </div>
      </div>

      <!-- Member -->
      <div class="meta-block">
        <span class="meta-label">Member</span>
        <div class="member-stack-wrap">
          <div class="member-stack">
            <UserAvatar
              v-for="(m, idx) in previewMembers"
              :key="m.user_id"
              :name="m.name"
              :avatar-url="m.avatar_url"
              :size="24"
              :bg-color="avatarPalette[idx % avatarPalette.length]"
              bordered
              class="stack-avatar"
            />
          </div>
          <span v-if="extraMembersCount > 0" class="extra-count">
            +{{ extraMembersCount }}
          </span>
          <span v-else-if="team.member_count" class="member-total-text">
            {{ team.member_count }}
          </span>
        </div>
      </div>

      <!-- Role -->
      <div class="meta-block">
        <span class="meta-label">Role</span>
        <span class="role-badge">
          {{ roleLabels[team.my_role] || team.my_role }}
        </span>
      </div>
    </div>

    <!-- Progress -->
    <div class="team-progress-section">
      <div class="progress-row">
        <span class="progress-label">Progress</span>
        <span class="progress-percent">{{ team.completion_percentage }}%</span>
      </div>
      <div class="progress-track">
        <div
          class="progress-fill"
          :style="{ width: `${team.completion_percentage}%` }"
        ></div>
      </div>
    </div>

    <router-link :to="`/teams/${team.id}`" class="view-details-btn">
      View Details
    </router-link>
  </article>
</template>

<style scoped>
.team-card {
  background-color: var(--color-white);
  border-radius: 18px;
  padding: 22px 24px;
  box-shadow: 0 6px 20px rgba(30, 134, 146, 0.06);
  border: 1px solid rgba(226, 232, 240, 0.7);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.team-name {
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 700;
  color: var(--color-text);
  line-height: 1.25;
}

.team-desc {
  margin: 0;
  font-size: 12px;
  font-weight: 300;
  color: var(--color-text-muted);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 36px;
}

.team-meta-grid {
  display: grid;
  grid-template-columns: 1.3fr 1fr auto;
  gap: 12px;
  align-items: start;
}

.meta-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.meta-label {
  font-size: 10.5px;
  font-weight: 400;
  color: var(--color-text-subtle);
}

.owner-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.avatar-circle {
  width: 24px;
  height: 24px;
  border-radius: 9999px;
  color: var(--color-white);
  font-size: 10px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.owner-avatar {
  background-color: #1f2937;
}

.owner-name {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.member-stack-wrap {
  display: flex;
  align-items: center;
  gap: 5px;
}

.member-stack {
  display: flex;
  align-items: center;
}

.stack-avatar {
  border: 2px solid var(--color-white);
}

.stack-avatar + .stack-avatar {
  margin-left: -8px;
}

.extra-count,
.member-total-text {
  font-size: 11px;
  font-weight: 500;
  color: var(--color-text-muted);
}

.role-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 600;
  color: var(--color-text);
  background-color: var(--color-white);
}

.team-progress-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.progress-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.progress-label {
  font-size: 10.5px;
  font-weight: 400;
  color: var(--color-text-subtle);
}

.progress-percent {
  font-size: 12px;
  font-weight: 700;
  color: var(--color-primary);
}

.progress-track {
  width: 100%;
  height: 5px;
  border-radius: 9999px;
  background-color: #e6eff1;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 9999px;
  background-color: var(--color-primary);
  transition: width 0.25s ease;
}

.view-details-btn {
  width: 100%;
  height: 38px;
  border-radius: 9999px;
  border: 1px solid var(--color-primary);
  background-color: var(--color-white);
  color: var(--color-primary);
  font-size: 12.5px;
  font-weight: 600;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.view-details-btn:hover {
  background-color: var(--color-primary);
  color: var(--color-white);
}

@media (max-width: 520px) {
  .team-card {
    padding: 18px 16px;
  }

  .team-meta-grid {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
