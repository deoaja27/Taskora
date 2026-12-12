import api from './api';

/**
 * Mengambil seluruh tugas terjadwal (gabungan Personal Tasks & Team Tasks).
 * @param {{ month?: string, type?: 'all' | 'personal' | 'team' }} filters
 */
export async function getCalendarTasks(filters = {}) {
  const params = {};
  if (filters.month) params.month = filters.month;
  if (filters.type) params.type = filters.type;

  const response = await api.get('/calendar', { params });
  return response.data;
}
