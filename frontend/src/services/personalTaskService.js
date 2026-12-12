import { ref } from 'vue';
import api from './api';

// State pencarian global dari Top Bar AppShell agar tersinkronisasi dengan My Tasks
export const globalTaskSearch = ref('');

export async function getPersonalTasks(filters = {}) {
  const params = {};

  if (filters.status) params.status = filters.status;
  if (filters.priority) params.priority = filters.priority;
  if (filters.search && filters.search.trim()) {
    params.search = filters.search.trim();
  }
  if (filters.sortBy) params.sortBy = filters.sortBy;
  if (filters.order) params.order = filters.order;

  const response = await api.get('/tasks/personal', { params });
  return response.data;
}

export async function createPersonalTask(payload) {
  const response = await api.post('/tasks/personal', payload);
  return response.data;
}

export async function updatePersonalTask(taskId, payload) {
  const response = await api.put(`/tasks/personal/${taskId}`, payload);
  return response.data;
}

export async function updatePersonalTaskStatus(taskId, status) {
  const response = await api.patch(`/tasks/personal/${taskId}/status`, {
    status,
  });
  return response.data;
}

export async function deletePersonalTask(taskId) {
  const response = await api.delete(`/tasks/personal/${taskId}`);
  return response.data;
}
