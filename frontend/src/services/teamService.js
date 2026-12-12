import { reactive, readonly } from 'vue';
import api from './api';

// State reaktif bersama agar daftar "Your team" di sidebar AppShell selalu sinkron
const state = reactive({
  teams: [],
  loaded: false,
  loading: false,
});

export const teamStore = readonly(state);

export async function fetchMyTeams() {
  state.loading = true;
  try {
    const response = await api.get('/teams');
    state.teams = response.data.teams || [];
    state.loaded = true;
    return state.teams;
  } finally {
    state.loading = false;
  }
}

export async function ensureMyTeamsLoaded() {
  if (state.loaded || state.loading) {
    return state.teams;
  }
  try {
    return await fetchMyTeams();
  } catch {
    return [];
  }
}

export async function createTeam({ name, description }) {
  const response = await api.post('/teams', { name, description });
  await fetchMyTeams();
  return response.data;
}

export async function updateTeam(teamId, { name, description }) {
  const response = await api.patch(`/teams/${teamId}`, { name, description });
  await fetchMyTeams();
  return response.data;
}

export async function deleteTeam(teamId) {
  const response = await api.delete(`/teams/${teamId}`);
  await fetchMyTeams();
  return response.data;
}

export async function regenerateInviteCode(teamId) {
  const response = await api.post(`/teams/${teamId}/invitations`);
  return response.data;
}

export async function previewTeamByInviteCode(code) {
  const response = await api.get('/teams/preview', {
    params: { code },
  });
  return response.data;
}

export async function requestJoinTeam(inviteCode) {
  const response = await api.post('/teams/join', {
    invite_code: inviteCode,
  });
  return response.data;
}

export async function getTeamDetail(teamId) {
  const response = await api.get(`/teams/${teamId}`);
  return response.data;
}

export async function getTeamMembers(teamId) {
  const response = await api.get(`/teams/${teamId}/members`);
  return response.data;
}

export async function updateTeamMemberRole(teamId, userId, role) {
  const response = await api.patch(`/teams/${teamId}/members/${userId}/role`, {
    role,
  });
  return response.data;
}

export async function removeTeamMember(teamId, userId) {
  const response = await api.delete(`/teams/${teamId}/members/${userId}`);
  return response.data;
}

export async function getJoinRequests(teamId) {
  const response = await api.get(`/teams/${teamId}/join-requests`);
  return response.data;
}

export async function reviewJoinRequest(teamId, requestId, action) {
  const response = await api.patch(
    `/teams/${teamId}/join-requests/${requestId}`,
    { action }
  );
  return response.data;
}

export async function getTeamTasks(teamId, filters = {}) {
  const params = {};
  if (filters.status) params.status = filters.status;
  if (filters.priority) params.priority = filters.priority;
  if (filters.assigned_to) params.assigned_to = filters.assigned_to;
  if (filters.search && filters.search.trim()) {
    params.search = filters.search.trim();
  }
  if (filters.sortBy) params.sortBy = filters.sortBy;
  if (filters.order) params.order = filters.order;

  const response = await api.get(`/teams/${teamId}/tasks`, { params });
  return response.data;
}

export async function createTeamTask(teamId, payload) {
  const response = await api.post(`/teams/${teamId}/tasks`, payload);
  return response.data;
}

export async function updateTeamTask(teamId, taskId, payload) {
  const response = await api.put(`/teams/${teamId}/tasks/${taskId}`, payload);
  return response.data;
}

export async function updateTeamTaskStatus(teamId, taskId, status) {
  const response = await api.patch(`/teams/${teamId}/tasks/${taskId}/status`, {
    status,
  });
  return response.data;
}

export async function deleteTeamTask(teamId, taskId) {
  const response = await api.delete(`/teams/${teamId}/tasks/${taskId}`);
  return response.data;
}

export function clearTeamStore() {
  state.teams = [];
  state.loaded = false;
}
