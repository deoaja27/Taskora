import crypto from 'node:crypto';
import { getClient, query } from '../db/index.js';
import { AppError } from '../middleware/errorHandler.js';

function parsePositiveInt(value, label = 'ID') {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new AppError(`Invalid ${label}`, 400);
  }
  return num;
}

function validateTeamInput({ name, description }, { requireName = true } = {}) {
  const result = {};

  if (name !== undefined || requireName) {
    const cleanName = typeof name === 'string' ? name.trim() : '';
    if (cleanName.length < 2 || cleanName.length > 100) {
      throw new AppError('Team name must be between 2 and 100 characters', 400);
    }
    result.name = cleanName;
  }

  if (description !== undefined) {
    if (description !== null && typeof description !== 'string') {
      throw new AppError('Description must be a string', 400);
    }
    result.description = description ? description.trim() : '';
  }

  return result;
}

async function generateUniqueInviteCode(dbClient = null) {
  const exec = dbClient ? dbClient.query.bind(dbClient) : query;

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = crypto.randomBytes(4).toString('hex').toUpperCase();
    const existing = await exec(
      'SELECT id FROM teams WHERE invite_code = $1',
      [code]
    );
    if (existing.rowCount === 0) {
      return code;
    }
  }

  throw new AppError('Failed to generate unique invitation code', 500);
}

/**
 * Mengambil seluruh Team yang diikuti pengguna beserta role & ringkasan progresnya.
 */
export async function listMyTeams(userId) {
  const result = await query(
    `SELECT
       t.id,
       t.name,
       t.description,
       t.owner_id,
       owner_user.name AS owner_name,
       owner_user.avatar_url AS owner_avatar_url,
       CASE WHEN tm.role IN ('owner', 'manager') THEN t.invite_code ELSE NULL END AS invite_code,
       t.created_at,
       tm.role AS my_role,
       tm.joined_at,
       (SELECT COUNT(*)::int FROM team_members m WHERE m.team_id = t.id) AS member_count,
       COALESCE(
         (
           SELECT json_agg(sub)
           FROM (
             SELECT u.id AS user_id, u.name, u.avatar_url
             FROM team_members m
             INNER JOIN users u ON u.id = m.user_id
             WHERE m.team_id = t.id
             ORDER BY
               CASE m.role WHEN 'owner' THEN 1 WHEN 'manager' THEN 2 ELSE 3 END ASC,
               m.joined_at ASC
             LIMIT 3
           ) sub
         ),
         '[]'::json
       ) AS member_previews,
       (SELECT COUNT(*)::int FROM tasks tk WHERE tk.team_id = t.id AND tk.task_type = 'team') AS total_tasks,
       (SELECT COUNT(*)::int FROM tasks tk WHERE tk.team_id = t.id AND tk.task_type = 'team' AND tk.status = 'completed') AS completed_tasks
     FROM team_members tm
     INNER JOIN teams t ON t.id = tm.team_id
     INNER JOIN users owner_user ON owner_user.id = t.owner_id
     WHERE tm.user_id = $1
     ORDER BY tm.joined_at DESC`,
    [userId]
  );

  return result.rows.map((row) => ({
    ...row,
    completion_percentage:
      row.total_tasks === 0
        ? 0
        : Math.round((row.completed_tasks / row.total_tasks) * 100),
  }));
}

/**
 * Membuat Team baru dalam satu transaksi database agar Team dan anggota Owner
 * selalu terbuat bersamaan secara atomik.
 */
export async function createTeam(userId, payload) {
  const data = validateTeamInput(payload, { requireName: true });
  const description = data.description ?? '';

  const client = await getClient();
  try {
    await client.query('BEGIN');

    const inviteCode = await generateUniqueInviteCode(client);

    const teamResult = await client.query(
      `INSERT INTO teams (name, description, owner_id, invite_code)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, description, owner_id, invite_code, created_at`,
      [data.name, description, userId, inviteCode]
    );

    const team = teamResult.rows[0];

    await client.query(
      `INSERT INTO team_members (team_id, user_id, role)
       VALUES ($1, $2, 'owner')`,
      [team.id, userId]
    );

    await client.query('COMMIT');

    return {
      ...team,
      my_role: 'owner',
      member_count: 1,
      total_tasks: 0,
      completed_tasks: 0,
      completion_percentage: 0,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Mengambil detail informasi Team dan ringkasan statistik Team Dashboard.
 */
export async function getTeamDetail(teamId, currentRole) {
  const [teamResult, statsResult, pendingResult] = await Promise.all([
    query(
      `SELECT
         t.id,
         t.name,
         t.description,
         t.owner_id,
         u.name AS owner_name,
         u.avatar_url AS owner_avatar_url,
         t.invite_code,
         t.created_at,
         (SELECT COUNT(*)::int FROM team_members m WHERE m.team_id = t.id) AS member_count
       FROM teams t
       INNER JOIN users u ON u.id = t.owner_id
       WHERE t.id = $1`,
      [teamId]
    ),
    query(
      `SELECT
         COUNT(*)::int AS total,
         COUNT(*) FILTER (WHERE status = 'todo')::int AS todo,
         COUNT(*) FILTER (WHERE status = 'in_progress')::int AS in_progress,
         COUNT(*) FILTER (WHERE status = 'completed')::int AS completed,
         COUNT(*) FILTER (
           WHERE deadline IS NOT NULL AND deadline < NOW() AND status <> 'completed'
         )::int AS overdue
       FROM tasks
       WHERE task_type = 'team' AND team_id = $1`,
      [teamId]
    ),
    ['owner', 'manager'].includes(currentRole)
      ? query(
        `SELECT COUNT(*)::int AS pending_count
           FROM team_join_requests
           WHERE team_id = $1 AND status = 'pending'`,
        [teamId]
      )
      : Promise.resolve({ rows: [{ pending_count: 0 }] }),
  ]);

  if (teamResult.rowCount === 0) {
    throw new AppError('Team not found', 404);
  }

  const team = teamResult.rows[0];
  const stats = statsResult.rows[0];
  const completion_percentage =
    stats.total === 0 ? 0 : Math.round((stats.completed / stats.total) * 100);

  return {
    id: team.id,
    name: team.name,
    description: team.description,
    owner_id: team.owner_id,
    owner_name: team.owner_name,
    owner_avatar_url: team.owner_avatar_url,
    invite_code: ['owner', 'manager'].includes(currentRole)
      ? team.invite_code
      : null,
    member_count: team.member_count,
    my_role: currentRole,
    pending_requests_count: pendingResult.rows[0].pending_count,
    created_at: team.created_at,
    progress: {
      ...stats,
      completion_percentage,
    },
  };
}

/**
 * Mengubah nama atau deskripsi Team (khusus Owner).
 */
export async function updateTeam(teamId, payload) {
  const data = validateTeamInput(payload, { requireName: false });

  const existing = await query(
    'SELECT id, name, description FROM teams WHERE id = $1',
    [teamId]
  );
  if (existing.rowCount === 0) {
    throw new AppError('Team not found', 404);
  }

  const nextName = data.name ?? existing.rows[0].name;
  const nextDescription =
    data.description !== undefined
      ? data.description
      : existing.rows[0].description;

  const result = await query(
    `UPDATE teams
     SET name = $1, description = $2
     WHERE id = $3
     RETURNING id, name, description, owner_id, invite_code, created_at`,
    [nextName, nextDescription, teamId]
  );

  return result.rows[0];
}

/**
 * Menghapus Team secara permanen (khusus Owner).
 */
export async function deleteTeam(teamId) {
  const result = await query(
    'DELETE FROM teams WHERE id = $1 RETURNING id',
    [teamId]
  );

  if (result.rowCount === 0) {
    throw new AppError('Team not found', 404);
  }

  return result.rows[0];
}

/**
 * Membuat ulang invitation code Team (khusus Owner & Manager).
 */
export async function regenerateInviteCode(teamId) {
  const newCode = await generateUniqueInviteCode();

  const result = await query(
    `UPDATE teams
     SET invite_code = $1
     WHERE id = $2
     RETURNING id, invite_code`,
    [newCode, teamId]
  );

  if (result.rowCount === 0) {
    throw new AppError('Team not found', 404);
  }

  return result.rows[0];
}

/**
 * Melihat pratinjau informasi Team berdasarkan invitation code sebelum mengirim join request.
 */
export async function previewTeamByInviteCode(userId, inviteCodeRaw) {
  const cleanCode =
    typeof inviteCodeRaw === 'string' ? inviteCodeRaw.trim().toUpperCase() : '';

  if (!cleanCode) {
    throw new AppError('Invitation code is required', 400);
  }

  const teamResult = await query(
    `SELECT
       t.id,
       t.name,
       t.description,
       u.name AS owner_name,
       (SELECT COUNT(*)::int FROM team_members m WHERE m.team_id = t.id) AS member_count,
       EXISTS(
         SELECT 1 FROM team_members m WHERE m.team_id = t.id AND m.user_id = $2
       ) AS already_member,
       EXISTS(
         SELECT 1 FROM team_join_requests r
         WHERE r.team_id = t.id AND r.user_id = $2 AND r.status = 'pending'
       ) AS has_pending_request
     FROM teams t
     INNER JOIN users u ON u.id = t.owner_id
     WHERE UPPER(t.invite_code) = $1`,
    [cleanCode, userId]
  );

  if (teamResult.rowCount === 0) {
    throw new AppError('Team with this invitation code was not found', 404);
  }

  return teamResult.rows[0];
}

/**
 * Mengajukan permintaan bergabung ke Team menggunakan invitation code.
 * Tidak langsung memberikan akses menjadi member; wajib menunggu approval Owner/Manager.
 */
export async function requestJoinTeam(userId, inviteCodeRaw) {
  const cleanCode =
    typeof inviteCodeRaw === 'string' ? inviteCodeRaw.trim().toUpperCase() : '';

  if (!cleanCode) {
    throw new AppError('Invitation code is required', 400);
  }

  const teamResult = await query(
    `SELECT t.id, t.name, t.description, u.name AS owner_name
     FROM teams t
     INNER JOIN users u ON u.id = t.owner_id
     WHERE UPPER(t.invite_code) = $1`,
    [cleanCode]
  );

  if (teamResult.rowCount === 0) {
    throw new AppError('Team with this invitation code was not found', 404);
  }

  const team = teamResult.rows[0];

  const memberCheck = await query(
    'SELECT id FROM team_members WHERE team_id = $1 AND user_id = $2',
    [team.id, userId]
  );
  if (memberCheck.rowCount > 0) {
    throw new AppError('You are already a member of this team', 409);
  }

  const pendingCheck = await query(
    `SELECT id FROM team_join_requests
     WHERE team_id = $1 AND user_id = $2 AND status = 'pending'`,
    [team.id, userId]
  );
  if (pendingCheck.rowCount > 0) {
    throw new AppError(
      'You already have a pending join request for this team',
      409
    );
  }

  const requestResult = await query(
    `INSERT INTO team_join_requests (team_id, user_id, status)
     VALUES ($1, $2, 'pending')
     RETURNING id, team_id, user_id, status, created_at`,
    [team.id, userId]
  );

  return {
    team,
    request: requestResult.rows[0],
  };
}

/**
 * Melihat daftar permintaan bergabung yang berstatus pending (khusus Owner & Manager).
 */
export async function listJoinRequests(teamId) {
  const result = await query(
    `SELECT
       r.id,
       r.team_id,
       r.user_id,
       u.name AS user_name,
       u.email AS user_email,
       u.avatar_url AS user_avatar_url,
       r.status,
       r.created_at
     FROM team_join_requests r
     INNER JOIN users u ON u.id = r.user_id
     WHERE r.team_id = $1 AND r.status = 'pending'
     ORDER BY r.created_at ASC`,
    [teamId]
  );

  return result.rows;
}

/**
 * Menyetujui atau menolak permintaan bergabung ke Team dalam satu transaksi.
 */
export async function reviewJoinRequest(
  teamId,
  requestIdParam,
  reviewerId,
  action
) {
  const requestId = parsePositiveInt(requestIdParam, 'request ID');

  if (!['approve', 'reject'].includes(action)) {
    throw new AppError("Action must be either 'approve' or 'reject'", 400);
  }

  const client = await getClient();
  try {
    await client.query('BEGIN');

    const reqResult = await client.query(
      `SELECT id, team_id, user_id, status
       FROM team_join_requests
       WHERE id = $1 AND team_id = $2
       FOR UPDATE`,
      [requestId, teamId]
    );

    if (reqResult.rowCount === 0) {
      throw new AppError('Join request not found', 404);
    }

    const joinRequest = reqResult.rows[0];
    if (joinRequest.status !== 'pending') {
      throw new AppError('This join request has already been reviewed', 400);
    }

    const nextStatus = action === 'approve' ? 'approved' : 'rejected';

    const updatedResult = await client.query(
      `UPDATE team_join_requests
       SET status = $1, reviewed_by = $2, reviewed_at = NOW()
       WHERE id = $3
       RETURNING id, team_id, user_id, status, reviewed_by, created_at, reviewed_at`,
      [nextStatus, reviewerId, requestId]
    );

    if (action === 'approve') {
      await client.query(
        `INSERT INTO team_members (team_id, user_id, role)
         VALUES ($1, $2, 'member')
         ON CONFLICT (team_id, user_id) DO NOTHING`,
        [teamId, joinRequest.user_id]
      );
    }

    await client.query('COMMIT');
    return updatedResult.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
