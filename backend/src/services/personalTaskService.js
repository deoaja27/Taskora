import { query } from '../db/index.js';
import { AppError } from '../middleware/errorHandler.js';

const VALID_PRIORITIES = ['low', 'medium', 'high'];
const VALID_STATUSES = ['todo', 'in_progress', 'completed'];

const TASK_SELECT_COLUMNS = `
  id,
  title,
  description,
  deadline,
  priority,
  status,
  task_type,
  created_by,
  team_id,
  created_at,
  updated_at,
  (deadline IS NOT NULL AND deadline < NOW() AND status <> 'completed') AS is_overdue
`;

function parsePositiveInt(value, label = 'ID') {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new AppError(`Invalid ${label}`, 400);
  }
  return num;
}

function validatePriority(priority, defaultValue = null) {
  if (priority === undefined || priority === null || priority === '') {
    if (defaultValue !== null) return defaultValue;
    throw new AppError('Priority is required', 400);
  }
  if (!VALID_PRIORITIES.includes(priority)) {
    throw new AppError(
      `Invalid priority. Allowed values: ${VALID_PRIORITIES.join(', ')}`,
      400
    );
  }
  return priority;
}

function validateStatus(status, defaultValue = null) {
  if (status === undefined || status === null || status === '') {
    if (defaultValue !== null) return defaultValue;
    throw new AppError('Status is required', 400);
  }
  if (!VALID_STATUSES.includes(status)) {
    throw new AppError(
      `Invalid status. Allowed values: ${VALID_STATUSES.join(', ')}`,
      400
    );
  }
  return status;
}

function validateDeadline(deadline) {
  if (deadline === undefined || deadline === null || deadline === '') {
    return null;
  }
  const parsed = new Date(deadline);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError('Invalid deadline date format', 400);
  }
  return parsed.toISOString();
}

function validateTaskPayload(payload, { isUpdate = false } = {}) {
  const rawTitle = payload?.title;
  const cleanTitle = typeof rawTitle === 'string' ? rawTitle.trim() : '';

  if (!cleanTitle || cleanTitle.length > 200) {
    throw new AppError('Task title must be between 1 and 200 characters', 400);
  }

  let cleanDescription = '';
  if (payload?.description !== undefined && payload?.description !== null) {
    if (typeof payload.description !== 'string') {
      throw new AppError('Description must be a string', 400);
    }
    cleanDescription = payload.description.trim();
  }

  const deadline = validateDeadline(payload?.deadline);
  const priority = validatePriority(payload?.priority, isUpdate ? null : 'medium');
  const status = validateStatus(payload?.status, isUpdate ? null : 'todo');

  return {
    title: cleanTitle,
    description: cleanDescription,
    deadline,
    priority,
    status,
  };
}

/**
 * Mengubah parameter sortBy & order menjadi klausa ORDER BY yang aman (whitelist)
 * agar tidak rentan terhadap SQL Injection.
 */
function resolveSortClause(sortBy = 'deadline', order = 'asc') {
  const normalizedOrder = order === 'desc' ? 'DESC' : 'ASC';

  const sortMap = {
    deadline: `deadline ${normalizedOrder} NULLS LAST, created_at DESC`,
    priority: `CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 END ${normalizedOrder}, deadline ASC NULLS LAST`,
    created_at: `created_at ${normalizedOrder}`,
  };

  if (!sortMap[sortBy]) {
    throw new AppError(
      'Invalid sortBy parameter. Allowed values: deadline, priority, created_at',
      400
    );
  }

  return sortMap[sortBy];
}

/**
 * Menghitung ringkasan progres seluruh tugas pribadi milik pengguna.
 */
export async function getPersonalTaskProgress(userId) {
  const result = await query(
    `SELECT
       COUNT(*)::int AS total,
       COUNT(*) FILTER (WHERE status = 'todo')::int AS todo,
       COUNT(*) FILTER (WHERE status = 'in_progress')::int AS in_progress,
       COUNT(*) FILTER (WHERE status = 'completed')::int AS completed,
       COUNT(*) FILTER (
         WHERE deadline IS NOT NULL AND deadline < NOW() AND status <> 'completed'
       )::int AS overdue
     FROM tasks
     WHERE task_type = 'personal' AND created_by = $1`,
    [userId]
  );

  const stats = result.rows[0];
  const completion_percentage =
    stats.total === 0 ? 0 : Math.round((stats.completed / stats.total) * 100);

  return {
    ...stats,
    completion_percentage,
  };
}

/**
 * Mengambil daftar tugas pribadi dengan filter, sorting, serta ringkasan progres.
 */
export async function listPersonalTasks(userId, filters = {}) {
  const conditions = [`task_type = 'personal'`, `created_by = $1`];
  const params = [userId];

  if (filters.status) {
    const validStatus = validateStatus(filters.status);
    params.push(validStatus);
    conditions.push(`status = $${params.length}`);
  }

  if (filters.priority) {
    const validPriority = validatePriority(filters.priority);
    params.push(validPriority);
    conditions.push(`priority = $${params.length}`);
  }

  if (typeof filters.search === 'string' && filters.search.trim()) {
    params.push(`%${filters.search.trim()}%`);
    conditions.push(
      `(title ILIKE $${params.length} OR description ILIKE $${params.length})`
    );
  }

  const orderBy = resolveSortClause(
    filters.sortBy || 'deadline',
    filters.order || 'asc'
  );

  const [tasksResult, progress] = await Promise.all([
    query(
      `SELECT ${TASK_SELECT_COLUMNS}
       FROM tasks
       WHERE ${conditions.join(' AND ')}
       ORDER BY ${orderBy}`,
      params
    ),
    getPersonalTaskProgress(userId),
  ]);

  return {
    tasks: tasksResult.rows,
    progress,
  };
}

/**
 * Mengambil detail satu tugas pribadi milik pengguna.
 */
export async function getPersonalTaskById(userId, taskIdParam) {
  const taskId = parsePositiveInt(taskIdParam, 'task ID');

  const result = await query(
    `SELECT ${TASK_SELECT_COLUMNS}
     FROM tasks
     WHERE id = $1 AND task_type = 'personal' AND created_by = $2`,
    [taskId, userId]
  );

  if (result.rowCount === 0) {
    throw new AppError('Personal task not found', 404);
  }

  return result.rows[0];
}

/**
 * Membuat tugas pribadi baru untuk pengguna yang sedang login.
 */
export async function createPersonalTask(userId, payload) {
  const data = validateTaskPayload(payload, { isUpdate: false });

  const result = await query(
    `INSERT INTO tasks (title, description, deadline, priority, status, task_type, created_by, team_id)
     VALUES ($1, $2, $3, $4, $5, 'personal', $6, NULL)
     RETURNING ${TASK_SELECT_COLUMNS}`,
    [data.title, data.description, data.deadline, data.priority, data.status, userId]
  );

  return result.rows[0];
}

/**
 * Memperbarui seluruh field tugas pribadi milik pengguna.
 */
export async function updatePersonalTask(userId, taskIdParam, payload) {
  const taskId = parsePositiveInt(taskIdParam, 'task ID');
  const existing = await getPersonalTaskById(userId, taskId);

  const mergedPayload = {
    title: payload?.title ?? existing.title,
    description:
      payload?.description !== undefined ? payload.description : existing.description,
    deadline: payload?.deadline !== undefined ? payload.deadline : existing.deadline,
    priority: payload?.priority ?? existing.priority,
    status: payload?.status ?? existing.status,
  };

  const data = validateTaskPayload(mergedPayload, { isUpdate: true });

  const result = await query(
    `UPDATE tasks
     SET title = $1,
         description = $2,
         deadline = $3,
         priority = $4,
         status = $5
     WHERE id = $6 AND task_type = 'personal' AND created_by = $7
     RETURNING ${TASK_SELECT_COLUMNS}`,
    [
      data.title,
      data.description,
      data.deadline,
      data.priority,
      data.status,
      taskId,
      userId,
    ]
  );

  return result.rows[0];
}

/**
 * Mengubah status tugas pribadi dengan cepat.
 */
export async function updatePersonalTaskStatus(userId, taskIdParam, status) {
  const taskId = parsePositiveInt(taskIdParam, 'task ID');
  const validStatus = validateStatus(status);

  const result = await query(
    `UPDATE tasks
     SET status = $1
     WHERE id = $2 AND task_type = 'personal' AND created_by = $3
     RETURNING ${TASK_SELECT_COLUMNS}`,
    [validStatus, taskId, userId]
  );

  if (result.rowCount === 0) {
    throw new AppError('Personal task not found', 404);
  }

  return result.rows[0];
}

/**
 * Menghapus tugas pribadi milik pengguna.
 */
export async function deletePersonalTask(userId, taskIdParam) {
  const taskId = parsePositiveInt(taskIdParam, 'task ID');

  const result = await query(
    `DELETE FROM tasks
     WHERE id = $1 AND task_type = 'personal' AND created_by = $2
     RETURNING id`,
    [taskId, userId]
  );

  if (result.rowCount === 0) {
    throw new AppError('Personal task not found', 404);
  }

  return result.rows[0];
}
