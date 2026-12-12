<script setup>
import { onMounted, ref } from 'vue';
import AppShell from '@/components/common/AppShell.vue';
import AppIcon from '@/components/common/AppIcon.vue';
import TeamCard from '@/components/team/TeamCard.vue';
import CreateTeamModal from '@/components/team/CreateTeamModal.vue';
import JoinTeamModal from '@/components/team/JoinTeamModal.vue';
import {
  createTeam,
  fetchMyTeams,
  teamStore,
} from '@/services/teamService';

const loading = ref(true);
const loadError = ref('');
const statusMessage = ref('');

const createModalOpen = ref(false);
const createSubmitting = ref(false);
const createError = ref('');

const joinModalOpen = ref(false);

async function loadTeams() {
  loading.value = true;
  loadError.value = '';
  try {
    await fetchMyTeams();
  } catch (error) {
    loadError.value =
      error.response?.data?.message || 'Gagal memuat daftar team.';
  } finally {
    loading.value = false;
  }
}

function openCreateModal() {
  createError.value = '';
  statusMessage.value = '';
  createModalOpen.value = true;
}

function openJoinModal() {
  statusMessage.value = '';
  joinModalOpen.value = true;
}

async function handleCreateTeam(payload) {
  createSubmitting.value = true;
  createError.value = '';
  try {
    const result = await createTeam(payload);
    createModalOpen.value = false;
    statusMessage.value = `Team "${result.team?.name || payload.name}" berhasil dibuat.`;
  } catch (error) {
    createError.value =
      error.response?.data?.message || 'Gagal membuat team.';
  } finally {
    createSubmitting.value = false;
  }
}

function handleJoinRequested(teamName) {
  joinModalOpen.value = false;
  statusMessage.value = `Permintaan bergabung ke "${teamName}" telah dikirim dan menunggu persetujuan Owner/Manager.`;
}

onMounted(() => {
  loadTeams();
});
</script>

<template>
  <AppShell>
    <div class="page-head">
      <div>
        <h1 class="page-title">My Team</h1>
        <p class="page-subtitle">Here's your productivity overview.</p>
      </div>

      <div class="head-actions">
        <button
          type="button"
          class="action-btn action-btn--secondary"
          @click="openCreateModal"
        >
          <AppIcon name="plus-circle" :size="16" />
          <span>Create Team</span>
        </button>

        <button
          type="button"
          class="action-btn action-btn--primary"
          @click="openJoinModal"
        >
          <AppIcon name="login" :size="16" />
          <span>Join Team</span>
        </button>
      </div>
    </div>

    <div v-if="statusMessage" class="banner-info" role="status">
      {{ statusMessage }}
    </div>

    <div v-if="loadError" class="banner-error" role="alert">
      {{ loadError }}
    </div>

    <div v-if="loading && teamStore.teams.length === 0" class="teams-state-box">
      Memuat daftar team...
    </div>

    <div v-else-if="teamStore.teams.length === 0" class="teams-state-box">
      <p class="empty-title">Anda belum tergabung di team mana pun</p>
      <p class="empty-sub">
        Klik <strong>Create Team</strong> untuk membuat tim baru, atau
        <strong>Join Team</strong> jika sudah memiliki kode undangan.
      </p>
    </div>

    <div v-else class="teams-grid">
      <TeamCard
        v-for="team in teamStore.teams"
        :key="team.id"
        :team="team"
      />
    </div>

    <CreateTeamModal
      :open="createModalOpen"
      :submitting="createSubmitting"
      :error-message="createError"
      @close="createModalOpen = false"
      @submit="handleCreateTeam"
    />

    <JoinTeamModal
      :open="joinModalOpen"
      @close="joinModalOpen = false"
      @requested="handleJoinRequested"
    />
  </AppShell>
</template>

<style scoped>
.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 22px;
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

.head-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.action-btn {
  height: 40px;
  padding: 0 18px;
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.action-btn--secondary {
  border: 1px solid #e2ecef;
  background-color: var(--color-white);
  color: var(--color-text);
}

.action-btn--secondary:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.action-btn--primary {
  border: none;
  background-color: var(--color-primary);
  color: var(--color-white);
  box-shadow: 0 6px 16px rgba(30, 134, 146, 0.22);
}

.action-btn--primary:hover {
  background-color: var(--color-primary-hover);
}

.banner-info {
  padding: 12px 16px;
  border-radius: 12px;
  background-color: var(--color-info-bg);
  border: 1px solid var(--color-info-border);
  color: var(--color-info-text);
  font-size: 13px;
  margin-bottom: 16px;
}

.banner-error {
  padding: 12px 16px;
  border-radius: 12px;
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-border);
  color: var(--color-error-text);
  font-size: 13px;
  margin-bottom: 16px;
}

.teams-state-box {
  background-color: var(--color-white);
  border-radius: 18px;
  padding: 40px 20px;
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

.teams-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

@media (max-width: 860px) {
  .teams-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .page-head {
    flex-direction: column;
    align-items: flex-start;
  }

  .page-title {
    font-size: 20px;
  }

  .head-actions {
    width: 100%;
  }

  .action-btn {
    flex: 1;
    justify-content: center;
    padding: 0 12px;
  }
}
</style>
