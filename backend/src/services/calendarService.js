import { query } from '../db/index.js';
import { AppError } from '../middleware/errorHandler.js';

const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;
const VALID_TYPES = ['all', 'personal', 'team'];

function resolveMonthRange(monthStr) {
  if (!MONTH_REGEX.test(monthStr)) {
    throw new AppError('Invalid month format. Expected YYYY-MM', 400);
  }

  const [year, month] = monthStr.split('-').map(Number);
  const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
  const end = new Date(Date.UTC(year, month, 1, 0, 0, 0));

  return {
    start: start.toISOString(),
    end: end.toISOString(),
  };
}

/**
 * Mengambil seluruh tugas terjadwal (memiliki deadline) milik pengguna
 * baik tugas pribadi maupun tugas dari Team yang diikuti pengguna.
 */
export async function listCalendarTasks(userId, filters = {}) {
  const typeFilter = filters.type || 'all';
  if (!VALID_TYPES.includes(typeFilter)) {
    throw new AppError(
      `Invalid type filter. Allowed values: ${VALID_TYPES.join(', ')}`,
      400
    );
  }

  const conditions = [
    't.deadline IS NOT NULL',
    `(
      (t.task_type = 'personal' AND t.created_by = $1)
      OR
      (t.task_type = 'team' AND tm_member.user_id IS NOT NULL)
    )`,
  ];
  const params = [userId];

  if (typeFilter === 'personal' || typeFilter === 'team') {
    params.push(typeFilter);
    conditions.push(`t.task_type = $${params.length}`);
  }

  if (filters.month) {
    const { start, end } = resolveMonthRange(filters.month);
    params.push(start);
    conditions.push(`t.deadline >= $${params.length}`);
    params.push(end);
    conditions.push(`t.deadline < $${params.length}`);
  }

  const result = await query(
    `SELECT
       t.id,
       t.title,
       t.description,
       t.deadline,
       t.priority,
       t.status,
       t.task_type,
       t.team_id,
       tm.name AS team_name,
       ta.user_id AS assigned_to,
       assignee.name AS assigned_to_name,
       (ta.user_id = $1) AS is_assigned_to_me,
       (t.deadline < NOW() AND t.status <> 'completed') AS is_overdue
     FROM tasks t
     LEFT JOIN teams tm ON tm.id = t.team_id
     LEFT JOIN team_members tm_member
       ON tm_member.team_id = t.team_id AND tm_member.user_id = $1
     LEFT JOIN task_assignees ta ON ta.task_id = t.id
     LEFT JOIN users assignee ON assignee.id = ta.user_id
     WHERE ${conditions.join(' AND ')}
     ORDER BY t.deadline ASC`,
    params
  );

  return result.rows;
}
