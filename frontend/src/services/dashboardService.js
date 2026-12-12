import api from './api';

/**
 * Mengambil ringkasan data halaman Dashboard utama:
 * - task_statistics: { overall, personal, team_assigned }
 * - upcoming_tasks: daftar tugas aktif dengan deadline terdekat / overdue
 * - teams: daftar team yang diikuti beserta progres penyelesaiannya
 */
export async function getDashboardData() {
  const response = await api.get('/dashboard');
  return response.data;
}
