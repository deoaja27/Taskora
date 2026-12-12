import { getClient, query } from '../db/index.js';
import { AppError } from '../middleware/errorHandler.js';

const VALID_PRIORITIES = ['low', 'medium', 'high'];
const VALID_STATUSES = ['todo', 'in_progress', 'completed'];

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

function resolveSortClause(sortBy = 'deadline', order = 'asc') {
  const normalizedOrder =
    typeof order === 'string' && order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

  const sortMap = {
    deadline: `t.deadline ${normalizedOrder} NULLS LAST, t.created_at DESC`,
    priority: `CASE t.priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 END ${normalizedOrder}, t.deadline ASC NULLS LAST`,
    created_at: `t.created_at ${normalizedOrder}`,
  };

  if (!sortMap[sortBy]) {
    throw new AppError(
      'Invalid sortBy parameter. Allowed values: deadline, priority, created_at',
      400
    );
  }

  return sortMap[sortBy];
}

async function ensureAssigneeIsTeamMember(dbClient, teamId, assigneeId) {
  const exec = dbClient ? dbClient.query.bind(dbClient) : query;
  const check = await exec(
    'SELECT 1 FROM team_members WHERE team_id = $1 AND user_id = $2',
    [teamId, assigneeId]
  );
  if (check.rowCount === 0) {
    throw new AppError(
      'Assigned user must be a valid member of this team',
      400
    );
  }
}

async function fetchSingleTeamTask(teamId, taskId, dbClient = null) {
  const exec = dbClient ? dbClient.query.bind(dbClient) : query;
  const result = await exec(
    `SELECT
       t.id,
       t.title,
       t.description,
       t.deadline,
       t.priority,
       t.status,
       t.task_type,
       t.created_by,
       creator.name AS created_by_name,
       creator.avatar_url AS created_by_avatar_url,
       t.team_id,
       t.created_at,
       t.updated_at,
       (t.deadline IS NOT NULL AND t.deadline < NOW() AND t.status <> 'completed') AS is_overdue,
       ta.user_id AS assigned_to,
       assignee.name AS assigned_to_name,
       assignee.email AS assigned_to_email,
       assignee.avatar_url AS assigned_to_avatar_url
     FROM tasks t
     INNER JOIN users creator ON creator.id = t.created_by
     LEFT JOIN task_assignees ta ON ta.task_id = t.id
     LEFT JOIN users assignee ON assignee.id = ta.user_id
     WHERE t.id = $1 AND t.team_id = $2 AND t.task_type = 'team'`,
    [taskId, teamId]
  );

  if (result.rowCount === 0) {
    throw new AppError('Team task not found', 404);
  }

  return result.rows[0];
}

/**
 * Mengambil seluruh tugas Team beserta informasi pembuat & assignee-nya.
 */
export async function listTeamTasks(teamId, filters = {}) {
  const conditions = [`t.task_type = 'team'`, `t.team_id = $1`];
  const params = [teamId];

  if (filters.status) {
    params.push(validateStatus(filters.status));
    conditions.push(`t.status = $${params.length}`);
  }

  if (filters.priority) {
    params.push(validatePriority(filters.priority));
    conditions.push(`t.priority = $${params.length}`);
  }

  if (filters.assigned_to) {
    const assigneeId = parsePositiveInt(filters.assigned_to, 'assigned_to');
    params.push(assigneeId);
    conditions.push(`ta.user_id = $${params.length}`);
  }

  if (typeof filters.search === 'string' && filters.search.trim()) {
    params.push(`%${filters.search.trim()}%`);
    conditions.push(
      `(t.title ILIKE $${params.length} OR t.description ILIKE $${params.length})`
    );
  }

  const orderBy = resolveSortClause(
    filters.sortBy || 'deadline',
    filters.order || 'asc'
  );

  const result = await query(
    `SELECT
       t.id,
       t.title,
       t.description,
       t.deadline,
       t.priority,
       t.status,
       t.task_type,
       t.created_by,
       creator.name AS created_by_name,
       creator.avatar_url AS created_by_avatar_url,
       t.team_id,
       t.created_at,
       t.updated_at,
       (t.deadline IS NOT NULL AND t.deadline < NOW() AND t.status <> 'completed') AS is_overdue,
       ta.user_id AS assigned_to,
       assignee.name AS assigned_to_name,
       assignee.email AS assigned_to_email,
       assignee.avatar_url AS assigned_to_avatar_url
     FROM tasks t
     INNER JOIN users creator ON creator.id = t.created_by
     LEFT JOIN task_assignees ta ON ta.task_id = t.id
     LEFT JOIN users assignee ON assignee.id = ta.user_id
     WHERE ${conditions.join(' AND ')}
     ORDER BY ${orderBy}`,
    params
  );

  return result.rows;
}

/**
 * Membuat tugas Team baru (khusus Owner & Manager) dan menugaskannya jika ada assigned_to.
 */
export async function createTeamTask(teamId, creatorId, payload) {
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
  const priority = validatePriority(payload?.priority, 'medium');
  const status = validateStatus(payload?.status, 'todo');

  const hasAssignee =
    payload?.assigned_to !== undefined &&
    payload?.assigned_to !== null &&
    payload?.assigned_to !== '';
  const assigneeId = hasAssignee
    ? parsePositiveInt(payload.assigned_to, 'assigned_to')
    : null;

  const client = await getClient();
  try {
    await client.query('BEGIN');

    if (assigneeId !== null) {
      await ensureAssigneeIsTeamMember(client, teamId, assigneeId);
    }

    const taskResult = await client.query(
      `INSERT INTO tasks (title, description, deadline, priority, status, task_type, created_by, team_id)
       VALUES ($1, $2, $3, $4, $5, 'team', $6, $7)
       RETURNING id`,
      [cleanTitle, cleanDescription, deadline, priority, status, creatorId, teamId]
    );

    const taskId = taskResult.rows[0].id;

    if (assigneeId !== null) {
      await client.query(
        `INSERT INTO task_assignees (task_id, user_id)
         VALUES ($1, $2)`,
        [taskId, assigneeId]
      );
    }

    const createdTask = await fetchSingleTeamTask(teamId, taskId, client);
    await client.query('COMMIT');
    return createdTask;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Mengedit tugas Team beserta penugasan anggotanya (khusus Owner & Manager).
 */
export async function updateTeamTask(teamId, taskIdParam, payload) {
  const taskId = parsePositiveInt(taskIdParam, 'task ID');
  const existing = await fetchSingleTeamTask(teamId, taskId);

  const rawTitle = payload?.title !== undefined ? payload.title : existing.title;
  const cleanTitle = typeof rawTitle === 'string' ? rawTitle.trim() : '';
  if (!cleanTitle || cleanTitle.length > 200) {
    throw new AppError('Task title must be between 1 and 200 characters', 400);
  }

  let cleanDescription = existing.description;
  if (payload?.description !== undefined) {
    if (payload.description !== null && typeof payload.description !== 'string') {
      throw new AppError('Description must be a string', 400);
    }
    cleanDescription = payload.description ? payload.description.trim() : '';
  }

  const deadline =
    payload?.deadline !== undefined
      ? validateDeadline(payload.deadline)
      : existing.deadline;
  const priority = validatePriority(payload?.priority ?? existing.priority);
  const status = validateStatus(payload?.status ?? existing.status);

  const shouldUpdateAssignee = payload?.assigned_to !== undefined;
  let nextAssigneeId = existing.assigned_to;
  if (shouldUpdateAssignee) {
    if (payload.assigned_to === null || payload.assigned_to === '') {
      nextAssigneeId = null;
    } else {
      nextAssigneeId = parsePositiveInt(payload.assigned_to, 'assigned_to');
    }
  }

  const client = await getClient();
  try {
    await client.query('BEGIN');

    if (shouldUpdateAssignee && nextAssigneeId !== null) {
      await ensureAssigneeIsTeamMember(client, teamId, nextAssigneeId);
    }

    await client.query(
      `UPDATE tasks
       SET title = $1,
           description = $2,
           deadline = $3,
           priority = $4,
           status = $5
       WHERE id = $6 AND team_id = $7 AND task_type = 'team'`,
      [cleanTitle, cleanDescription, deadline, priority, status, taskId, teamId]
    );

    if (shouldUpdateAssignee) {
      await client.query('DELETE FROM task_assignees WHERE task_id = $1', [
        taskId,
      ]);
      if (nextAssigneeId !== null) {
        await client.query(
          `INSERT INTO task_assignees (task_id, user_id)
           VALUES ($1, $2)`,
          [taskId, nextAssigneeId]
        );
      }
    }

    const updatedTask = await fetchSingleTeamTask(teamId, taskId, client);
    await client.query('COMMIT');
    return updatedTask;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Mengubah status tugas Team:
 * - Owner & Manager dapat mengubah status tugas mana pun di Team.
 * - Member HANYA boleh mengubah status tugas yang ditugaskan kepadanya.
 */
export async function updateTeamTaskStatus(
  teamId,
  taskIdParam,
  actorUserId,
  actorRole,
  status
) {
  const taskId = parsePositiveInt(taskIdParam, 'task ID');
  const validStatus = validateStatus(status);

  const existing = await fetchSingleTeamTask(teamId, taskId);

  if (actorRole === 'member' && existing.assigned_to !== actorUserId) {
    throw new AppError(
      'Forbidden. Members can only update status of tasks assigned to them.',
      403
    );
  }

  await query(
    `UPDATE tasks
     SET status = $1
     WHERE id = $2 AND team_id = $3 AND task_type = 'team'`,
    [validStatus, taskId, teamId]
  );

  return fetchSingleTeamTask(teamId, taskId);
}

/**
 * Menghapus tugas Team (khusus Owner & Manager).
 */
export async function deleteTeamTask(teamId, taskIdParam) {
  const taskId = parsePositiveInt(taskIdParam, 'task ID');

  const result = await query(
    `DELETE FROM tasks
     WHERE id = $1 AND team_id = $2 AND task_type = 'team'
     RETURNING id`,
    [taskId, teamId]
  );

  if (result.rowCount === 0) {
    throw new AppError('Team task not found', 404);
  }

  return result.rows[0];
}

