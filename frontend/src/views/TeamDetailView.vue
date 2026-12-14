<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppShell from '@/components/common/AppShell.vue';
import AppIcon from '@/components/common/AppIcon.vue';
import ConfirmModal from '@/components/common/ConfirmModal.vue';
import TeamOverviewTab from '@/components/team/TeamOverviewTab.vue';
import TeamTasksTab from '@/components/team/TeamTasksTab.vue';
import TeamMembersTab from '@/components/team/TeamMembersTab.vue';
import TeamJoinRequestsTab from '@/components/team/TeamJoinRequestsTab.vue';
import EditTeamModal from '@/components/team/EditTeamModal.vue';
import TeamTaskFormModal from '@/components/team/TeamTaskFormModal.vue';
import TeamTaskDetailModal from '@/components/team/TeamTaskDetailModal.vue';
import TeamMemberProfileModal from '@/components/team/TeamMemberProfileModal.vue';
import { authState } from '@/services/authService';
import { celebrateTaskCompletion } from '@/services/celebrationStore';
import {
  createTeamTask,
  deleteTeam,
  deleteTeamTask,
  fetchMyTeams,
  getJoinRequests,
  getTeamDetail,
  getTeamMembers,
  getTeamTasks,
  regenerateInviteCode,
  removeTeamMember,
  reviewJoinRequest,
  updateTeam,
  updateTeamMemberRole,
  updateTeamTask,
  updateTeamTaskStatus,
} from '@/services/teamService';

const route = useRoute();
const router = useRouter();

const team = ref(null);
const members = ref([]);
const tasks = ref([]);
const joinRequests = ref([]);
const loadingRequests = ref(false);
const reviewingRequestId = ref(null);

const loading = ref(true);
const errorMessage = ref('');
const statusBanner = ref('');

const activeTab = ref('overview');
const regeneratingCode = ref(false);

// Edit & Delete Team Modals
const editTeamOpen = ref(false);
const editTeamSubmitting = ref(false);
const editTeamError = ref('');

const deleteTeamConfirmOpen = ref(false);
const deleteTeamSubmitting = ref(false);

// Create / Edit Team Task Modal
const taskModalOpen = ref(false);
const editingTask = ref(null);
const presetAssigneeId = ref(null);
const taskSubmitting = ref(false);
const taskFormError = ref('');

// Member Profile Modal & Kick / Role State
const memberProfileOpen = ref(false);
const selectedMember = ref(null);
const roleUpdating = ref(false);

const kickConfirmOpen = ref(false);
const kickingMember = ref(null);
const kickSubmitting = ref(false);

// Team Task Detail Modal
const detailModalOpen = ref(false);
const detailTask = ref(null);

// Delete Team Task Confirm Modal
const deleteTaskConfirmOpen = ref(false);
const deletingTask = ref(null);
const deleteTaskSubmitting = ref(false);

const currentUserId = computed(() => authState.user?.id || null);
const isOwner = computed(() => team.value?.my_role === 'owner');
const canManageTeam = computed(() =>
  ['owner', 'manager'].includes(team.value?.my_role)
);

const visibleTabs = computed(() => {
  const base = [
    { key: 'overview', label: 'Overview' },
    { key: 'tasks', label: 'Task' },
    { key: 'members', label: 'Members' },
  ];
  if (canManageTeam.value) {
    base.push({
      key: 'requests',
      label: 'Join Request',
      badge: team.value?.pending_requests_count || 0,
    });
  }
  return base;
});

const recentTasks = computed(() => tasks.value.slice(0, 5));

async function loadWorkspace({ silent = false } = {}) {
  if (!silent) {
    loading.value = true;
  }
  errorMessage.value = '';
  try {
    const teamId = route.params.id;
    const [detailData, tasksData, membersData] = await Promise.all([
      getTeamDetail(teamId),
      getTeamTasks(teamId, { sortBy: 'created_at', order: 'desc' }),
      getTeamMembers(teamId),
    ]);

    team.value = detailData.team;
    tasks.value = tasksData.tasks || [];
    members.value = membersData.members || [];

    if (detailTask.value) {
      const refreshed = tasks.value.find((t) => t.id === detailTask.value.id);
      detailTask.value = refreshed || null;
      if (!refreshed) detailModalOpen.value = false;
    }

    if (selectedMember.value) {
      const refreshedMember = members.value.find(
        (m) => m.user_id === selectedMember.value.user_id
      );
      selectedMember.value = refreshedMember || null;
      if (!refreshedMember) memberProfileOpen.value = false;
    }

    if (activeTab.value === 'requests' && !canManageTeam.value) {
      activeTab.value = 'overview';
    }

    if (['owner', 'manager'].includes(detailData.team?.my_role)) {
      loadJoinRequests();
    } else {
      joinRequests.value = [];
    }

    applyRouteQueryActions();
  } catch (error) {
    if (!silent) {
      team.value = null;
    }
    errorMessage.value =
      error.response?.data?.message || 'Gagal memuat workspace team.';
  } finally {
    loading.value = false;
  }
}

async function loadJoinRequests() {
  if (!route.params.id) return;
  loadingRequests.value = true;
  try {
    const data = await getJoinRequests(route.params.id);
    joinRequests.value = data.requests || [];
  } catch {
    joinRequests.value = [];
  } finally {
    loadingRequests.value = false;
  }
}

async function handleReviewJoinRequest({ request, action }) {
  if (!team.value || !request) return;
  reviewingRequestId.value = request.id;
  errorMessage.value = '';
  try {
    await reviewJoinRequest(team.value.id, request.id, action);
    statusBanner.value =
      action === 'approve'
        ? `${request.user_name} disetujui bergabung sebagai Member.`
        : `Permintaan bergabung ${request.user_name} telah ditolak.`;
    await Promise.all([
      loadWorkspace({ silent: true }),
      fetchMyTeams().catch(() => {}),
    ]);
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message ||
      'Gagal memproses permintaan bergabung.';
  } finally {
    reviewingRequestId.value = null;
  }
}

async function handleRegenerateCode() {
  if (!team.value) return;
  regeneratingCode.value = true;
  statusBanner.value = '';
  try {
    const data = await regenerateInviteCode(team.value.id);
    team.value = {
      ...team.value,
      invite_code: data.invite_code,
    };
    statusBanner.value = 'Invitation code berhasil diperbarui.';
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || 'Gagal membuat ulang kode undangan.';
  } finally {
    regeneratingCode.value = false;
  }
}

function openEditTeamModal() {
  editTeamError.value = '';
  statusBanner.value = '';
  editTeamOpen.value = true;
}

async function handleUpdateTeam(payload) {
  if (!team.value) return;
  editTeamSubmitting.value = true;
  editTeamError.value = '';
  try {
    await updateTeam(team.value.id, payload);
    editTeamOpen.value = false;
    await loadWorkspace({ silent: true });
    statusBanner.value = 'Informasi team berhasil diperbarui.';
  } catch (error) {
    editTeamError.value =
      error.response?.data?.message || 'Gagal memperbarui informasi team.';
  } finally {
    editTeamSubmitting.value = false;
  }
}

function handleRequestDeleteTeam() {
  editTeamOpen.value = false;
  deleteTeamConfirmOpen.value = true;
}

async function handleConfirmDeleteTeam() {
  if (!team.value) return;
  deleteTeamSubmitting.value = true;
  try {
    await deleteTeam(team.value.id);
    deleteTeamConfirmOpen.value = false;
    router.push('/teams');
  } catch (error) {
    deleteTeamConfirmOpen.value = false;
    errorMessage.value =
      error.response?.data?.message || 'Gagal menghapus team.';
  } finally {
    deleteTeamSubmitting.value = false;
  }
}

function openNewTaskModal() {
  editingTask.value = null;
  presetAssigneeId.value = null;
  taskFormError.value = '';
  statusBanner.value = '';
  taskModalOpen.value = true;
}

function openNewTaskForMember(member) {
  editingTask.value = null;
  presetAssigneeId.value = member.user_id;
  taskFormError.value = '';
  statusBanner.value = '';
  taskModalOpen.value = true;
}

function openMemberProfile(member) {
  selectedMember.value = member;
  memberProfileOpen.value = true;
}

async function handleToggleMemberRole(member) {
  if (!team.value || !member) return;
  const nextRole = member.role === 'manager' ? 'member' : 'manager';
  roleUpdating.value = true;
  errorMessage.value = '';
  try {
    await updateTeamMemberRole(team.value.id, member.user_id, nextRole);
    statusBanner.value = `Role ${member.name} berhasil diubah menjadi ${nextRole}.`;
    await loadWorkspace({ silent: true });
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || 'Gagal mengubah role anggota.';
  } finally {
    roleUpdating.value = false;
  }
}

function openKickMemberConfirm(member) {
  kickingMember.value = member;
  kickConfirmOpen.value = true;
}

async function handleConfirmKickMember() {
  if (!team.value || !kickingMember.value) return;
  kickSubmitting.value = true;
  try {
    const removedName = kickingMember.value.name;
    await removeTeamMember(team.value.id, kickingMember.value.user_id);
    kickConfirmOpen.value = false;
    kickingMember.value = null;
    memberProfileOpen.value = false;
    selectedMember.value = null;
    statusBanner.value = `${removedName} telah dikeluarkan dari team.`;
    await Promise.all([
      loadWorkspace({ silent: true }),
      fetchMyTeams().catch(() => {}),
    ]);
  } catch (error) {
    kickConfirmOpen.value = false;
    errorMessage.value =
      error.response?.data?.message || 'Gagal mengeluarkan anggota dari team.';
  } finally {
    kickSubmitting.value = false;
  }
}

function openEditTaskModal(task) {
  detailModalOpen.value = false;
  editingTask.value = task;
  taskFormError.value = '';
  statusBanner.value = '';
  taskModalOpen.value = true;
}

function openTaskDetailModal(task) {
  detailTask.value = task;
  detailModalOpen.value = true;
}

function applyRouteQueryActions() {
  const requestedTab = route.query.tab;
  const targetTaskId = Number(route.query.taskId);
  const hasQuery = Boolean(requestedTab || route.query.taskId);

  if (
    requestedTab &&
    ['overview', 'tasks', 'members', 'requests'].includes(requestedTab)
  ) {
    if (requestedTab !== 'requests' || canManageTeam.value) {
      activeTab.value = requestedTab;
    }
  }

  if (Number.isInteger(targetTaskId) && targetTaskId > 0) {
    activeTab.value = 'tasks';
    const matchedTask = tasks.value.find((t) => t.id === targetTaskId);
    if (matchedTask) {
      openTaskDetailModal(matchedTask);
    }
  }

  if (hasQuery) {
    router.replace({ path: route.path, query: {} });
  }
}

watch(
  () => [route.query.tab, route.query.taskId],
  ([newTab, newTaskId]) => {
    if ((newTab || newTaskId) && !loading.value && team.value) {
      applyRouteQueryActions();
    }
  }
);

function openDeleteTaskConfirm(task) {
  detailModalOpen.value = false;
  deletingTask.value = task;
  deleteTaskConfirmOpen.value = true;
}

async function handleSubmitTeamTask(payload) {
  if (!team.value) return;
  taskSubmitting.value = true;
  taskFormError.value = '';
  try {
    if (editingTask.value) {
      await updateTeamTask(team.value.id, editingTask.value.id, payload);
      statusBanner.value = 'Tugas team berhasil diperbarui.';
    } else {
      await createTeamTask(team.value.id, payload);
      statusBanner.value = 'Tugas team baru berhasil dibuat.';
    }
    taskModalOpen.value = false;
    editingTask.value = null;
    await Promise.all([
      loadWorkspace({ silent: true }),
      fetchMyTeams().catch(() => {}),
    ]);
  } catch (error) {
    taskFormError.value =
      error.response?.data?.message || 'Gagal menyimpan tugas team.';
  } finally {
    taskSubmitting.value = false;
  }
}

async function handleChangeTaskStatus({ taskId, status }) {
  if (!team.value) return;
  const targetTeamId = team.value.id;
  const existingTask = tasks.value.find((t) => t.id === taskId);
  const previousStatus = existingTask?.status || 'todo';

  errorMessage.value = '';
  try {
    await updateTeamTaskStatus(targetTeamId, taskId, status);
    await Promise.all([
      loadWorkspace({ silent: true }),
      fetchMyTeams().catch(() => {}),
    ]);

    if (status === 'completed' && previousStatus !== 'completed') {
      const myTasks = tasks.value.filter(
        (t) => t.assigned_to === currentUserId.value
      );
      const isGrand =
        myTasks.length > 0 &&
        myTasks.every((t) => t.status === 'completed');

      celebrateTaskCompletion({
        title: existingTask?.title || '',
        isGrand,
        onUndo: async () => {
          await updateTeamTaskStatus(targetTeamId, taskId, previousStatus);
          await Promise.all([
            loadWorkspace({ silent: true }),
            fetchMyTeams().catch(() => {}),
          ]);
        },
      });
    }
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || 'Gagal memperbarui status tugas.';
  }
}

async function handleConfirmDeleteTask() {
  if (!team.value || !deletingTask.value) return;
  deleteTaskSubmitting.value = true;
  try {
    await deleteTeamTask(team.value.id, deletingTask.value.id);
    deleteTaskConfirmOpen.value = false;
    deletingTask.value = null;
    statusBanner.value = 'Tugas team berhasil dihapus.';
    await Promise.all([
      loadWorkspace({ silent: true }),
      fetchMyTeams().catch(() => {}),
    ]);
  } catch (error) {
    deleteTaskConfirmOpen.value = false;
    errorMessage.value =
      error.response?.data?.message || 'Gagal menghapus tugas team.';
  } finally {
    deleteTaskSubmitting.value = false;
  }
}

watch(
  () => route.params.id,
  () => {
    activeTab.value = 'overview';
    statusBanner.value = '';
    loadWorkspace();
  }
);

onMounted(loadWorkspace);
</script>

<template>
  <AppShell>
    <div v-if="loading" class="state-card">Memuat workspace team...</div>

    <div v-else-if="errorMessage && !team" class="error-card" role="alert">
      <p>{{ errorMessage }}</p>
      <router-link to="/teams" class="back-link">← Kembali ke My Team</router-link>
    </div>

    <template v-else-if="team">
      <!-- Judul Team -->
      <h1 class="workspace-title">{{ team.name }}</h1>

      <!-- Baris Navigasi Tab & Tombol Aksi -->
      <div class="workspace-bar">
        <div class="tabs-group" role="tablist">
          <button
            v-for="tab in visibleTabs"
            :key="tab.key"
            type="button"
            role="tab"
            class="tab-pill"
            :class="{ 'tab-pill--active': activeTab === tab.key }"
            :aria-selected="activeTab === tab.key"
            @click="activeTab = tab.key"
          >
            <span>{{ tab.label }}</span>
            <span v-if="tab.badge > 0" class="tab-badge">{{ tab.badge }}</span>
          </button>
        </div>

        <div class="bar-actions">
          <button
            v-if="isOwner"
            type="button"
            class="bar-btn bar-btn--secondary"
            @click="openEditTeamModal"
          >
            <AppIcon name="edit" :size="15" />
            <span>Edit Team</span>
          </button>

          <button
            v-if="canManageTeam"
            type="button"
            class="bar-btn bar-btn--primary"
            @click="openNewTaskModal"
          >
            <AppIcon name="plus" :size="15" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      <div v-if="statusBanner" class="info-banner" role="status">
        {{ statusBanner }}
      </div>
      <div v-if="errorMessage" class="error-banner" role="alert">
        {{ errorMessage }}
      </div>

      <!-- Kontainer Putih Utama Team Workspace -->
      <section class="workspace-canvas">
        <TeamOverviewTab
          v-if="activeTab === 'overview'"
          :team="team"
          :recent-tasks="recentTasks"
          :regenerating="regeneratingCode"
          @regenerate-code="handleRegenerateCode"
          @open-tasks-tab="activeTab = 'tasks'"
        />

        <TeamTasksTab
          v-else-if="activeTab === 'tasks'"
          :tasks="tasks"
          :members="members"
          :current-user-id="currentUserId"
          @open-detail="openTaskDetailModal"
          @change-status="handleChangeTaskStatus"
        />

        <TeamMembersTab
          v-else-if="activeTab === 'members'"
          :members="members"
          :tasks="tasks"
          @select-member="openMemberProfile"
        />

        <TeamJoinRequestsTab
          v-else-if="activeTab === 'requests' && canManageTeam"
          :requests="joinRequests"
          :loading="loadingRequests"
          :processing-id="reviewingRequestId"
          @review="handleReviewJoinRequest"
          @refresh="loadJoinRequests"
        />
      </section>

      <!-- Modal Edit Team (+ Delete Team) -->
      <EditTeamModal
        :open="editTeamOpen"
        :team="team"
        :submitting="editTeamSubmitting"
        :error-message="editTeamError"
        @close="editTeamOpen = false"
        @submit="handleUpdateTeam"
        @request-delete="handleRequestDeleteTeam"
      />

      <!-- Konfirmasi Delete Team -->
      <ConfirmModal
        :open="deleteTeamConfirmOpen"
        title="Hapus Team?"
        :message="`Team '${team.name}' beserta seluruh anggota dan tugas di dalamnya akan dihapus permanen.`"
        confirm-text="Delete Team"
        :loading="deleteTeamSubmitting"
        @cancel="deleteTeamConfirmOpen = false"
        @confirm="handleConfirmDeleteTeam"
      />

      <!-- Modal Profil Statistik Member -->
      <TeamMemberProfileModal
        :open="memberProfileOpen"
        :member="selectedMember"
        :tasks="tasks"
        :current-user-role="team.my_role"
        :role-updating="roleUpdating"
        @close="memberProfileOpen = false"
        @add-task-for-member="openNewTaskForMember"
        @toggle-role="handleToggleMemberRole"
        @kick-member="openKickMemberConfirm"
        @open-task-detail="openTaskDetailModal"
      />

      <!-- Konfirmasi Kick Member -->
      <ConfirmModal
        :open="kickConfirmOpen"
        title="Keluarkan Anggota?"
        :message="`Apakah Anda yakin ingin mengeluarkan '${kickingMember?.name || ''}' dari team ini?`"
        confirm-text="Kick Member"
        :loading="kickSubmitting"
        @cancel="kickConfirmOpen = false"
        @confirm="handleConfirmKickMember"
      />

      <!-- Modal New / Edit Team Task -->
      <TeamTaskFormModal
        :open="taskModalOpen"
        :task="editingTask"
        :members="members"
        :default-assignee-id="presetAssigneeId"
        :submitting="taskSubmitting"
        :error-message="taskFormError"
        @close="taskModalOpen = false"
        @submit="handleSubmitTeamTask"
      />

      <!-- Modal Detail Tugas Team -->
      <TeamTaskDetailModal
        :open="detailModalOpen"
        :task="detailTask"
        :current-user-id="currentUserId"
        :can-manage-tasks="canManageTeam"
        @close="detailModalOpen = false"
        @edit="openEditTaskModal"
        @delete="openDeleteTaskConfirm"
        @change-status="handleChangeTaskStatus"
      />

      <!-- Konfirmasi Delete Tugas Team -->
      <ConfirmModal
        :open="deleteTaskConfirmOpen"
        title="Hapus Tugas Team?"
        :message="`Tugas '${deletingTask?.title || ''}' akan dihapus permanen dari team ini.`"
        confirm-text="Delete"
        :loading="deleteTaskSubmitting"
        @cancel="deleteTaskConfirmOpen = false"
        @confirm="handleConfirmDeleteTask"
      />
    </template>
  </AppShell>
</template>

<style scoped>
.workspace-title {
  margin: 0 0 12px;
  font-size: 22px;
  font-weight: 700;
  color: var(--color-text);
}

.workspace-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}

.tabs-group {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.tab-pill {
  height: 32px;
  padding: 0 16px;
  border-radius: 9999px;
  border: 1px solid transparent;
  background-color: var(--color-white);
  color: var(--color-text);
  font-size: 12px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease;
}

.tab-pill:hover {
  color: var(--color-primary);
}

.tab-pill--active {
  border-color: var(--color-primary);
  color: var(--color-primary);
  font-weight: 600;
}

.tab-badge {
  min-width: 17px;
  height: 17px;
  padding: 0 5px;
  border-radius: 9999px;
  background-color: #dc2626;
  color: var(--color-white);
  font-size: 10px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.bar-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.bar-btn {
  height: 36px;
  padding: 0 16px;
  border-radius: 9999px;
  font-size: 12.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.bar-btn--secondary {
  border: 1px solid #e2ecef;
  background-color: var(--color-white);
  color: var(--color-text);
}

.bar-btn--secondary:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.bar-btn--primary {
  border: none;
  background-color: var(--color-primary);
  color: var(--color-white);
  box-shadow: 0 6px 16px rgba(30, 134, 146, 0.2);
}

.bar-btn--primary:hover {
  background-color: var(--color-primary-hover);
}

.info-banner {
  padding: 10px 14px;
  border-radius: 12px;
  background-color: var(--color-info-bg);
  border: 1px solid var(--color-info-border);
  color: var(--color-info-text);
  font-size: 12.5px;
  margin-bottom: 12px;
}

.error-banner {
  padding: 10px 14px;
  border-radius: 12px;
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-border);
  color: var(--color-error-text);
  font-size: 12.5px;
  margin-bottom: 12px;
}

.workspace-canvas {
  background-color: var(--color-white);
  border-radius: 20px;
  padding: 22px;
  min-height: 500px;
  box-shadow: 0 6px 22px rgba(30, 134, 146, 0.05);
}

.state-card,
.error-card {
  background-color: var(--color-white);
  border-radius: 18px;
  padding: 32px 24px;
  text-align: center;
  font-size: 13.5px;
  color: var(--color-text-muted);
}

.error-card {
  color: var(--color-error-text);
}

.back-link {
  display: inline-block;
  margin-top: 8px;
  color: var(--color-primary);
  font-weight: 600;
  text-decoration: none;
}

@media (max-width: 640px) {
  .workspace-canvas {
    padding: 16px 14px;
  }

  .bar-actions {
    width: 100%;
  }

  .bar-btn {
    flex: 1;
    justify-content: center;
  }
}
</style>
