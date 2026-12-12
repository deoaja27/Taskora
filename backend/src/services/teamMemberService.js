import { getClient, query } from '../db/index.js';
import { AppError } from '../middleware/errorHandler.js';

const ASSIGNABLE_ROLES = ['manager', 'member'];

function parsePositiveInt(value, label = 'ID') {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new AppError(`Invalid ${label}`, 400);
  }
  return num;
}

/**
 * Mengambil seluruh anggota Team beserta role dan waktu bergabungnya.
 */
export async function listTeamMembers(teamId) {
  const result = await query(
    `SELECT
       tm.id,
       tm.team_id,
       tm.user_id,
       u.name,
       u.email,
       u.avatar_url,
       tm.role,
       tm.joined_at
     FROM team_members tm
     INNER JOIN users u ON u.id = tm.user_id
     WHERE tm.team_id = $1
     ORDER BY
       CASE tm.role
         WHEN 'owner' THEN 1
         WHEN 'manager' THEN 2
         ELSE 3
       END ASC,
       tm.joined_at ASC`,
    [teamId]
  );

  return result.rows;
}

/**
 * Mengangkat Member menjadi Manager atau menurunkan Manager menjadi Member.
 * Hanya boleh dipanggil oleh Owner Team.
 */
export async function updateMemberRole(
  teamId,
  targetUserIdParam,
  actorUserId,
  newRole
) {
  const targetUserId = parsePositiveInt(targetUserIdParam, 'user ID');

  if (!ASSIGNABLE_ROLES.includes(newRole)) {
    throw new AppError(
      `Invalid role. Allowed values: ${ASSIGNABLE_ROLES.join(', ')}`,
      400
    );
  }

  if (targetUserId === actorUserId) {
    throw new AppError('Owner cannot change their own role', 400);
  }

  const targetResult = await query(
    `SELECT id, role
     FROM team_members
     WHERE team_id = $1 AND user_id = $2`,
    [teamId, targetUserId]
  );

  if (targetResult.rowCount === 0) {
    throw new AppError('Team member not found', 404);
  }

  if (targetResult.rows[0].role === 'owner') {
    throw new AppError('Cannot change the role of the team owner', 400);
  }

  const updated = await query(
    `UPDATE team_members
     SET role = $1
     WHERE team_id = $2 AND user_id = $3
     RETURNING id, team_id, user_id, role, joined_at`,
    [newRole, teamId, targetUserId]
  );

  return updated.rows[0];
}

/**
 * Menghapus anggota dari Team sesuai aturan RBAC:
 * - Owner boleh menghapus Manager atau Member (tidak boleh menghapus dirinya sendiri).
 * - Manager hanya boleh menghapus Member (tidak boleh menghapus Owner atau Manager lain).
 * Sekaligus membersihkan penugasan tugas tim milik anggota yang dihapus.
 */
export async function removeTeamMember(
  teamId,
  targetUserIdParam,
  actorRole
) {
  const targetUserId = parsePositiveInt(targetUserIdParam, 'user ID');

  const client = await getClient();
  try {
    await client.query('BEGIN');

    const targetResult = await client.query(
      `SELECT id, role
       FROM team_members
       WHERE team_id = $1 AND user_id = $2
       FOR UPDATE`,
      [teamId, targetUserId]
    );

    if (targetResult.rowCount === 0) {
      throw new AppError('Team member not found', 404);
    }

    const targetRole = targetResult.rows[0].role;

    if (targetRole === 'owner') {
      throw new AppError('Cannot remove the team owner', 403);
    }

    if (actorRole === 'manager' && targetRole !== 'member') {
      throw new AppError(
        'Managers can only remove members with the member role',
        403
      );
    }

    // Bersihkan penugasan user tersebut pada seluruh tugas milik Team ini
    await client.query(
      `DELETE FROM task_assignees ta
       USING tasks t
       WHERE ta.task_id = t.id
         AND t.team_id = $1
         AND ta.user_id = $2`,
      [teamId, targetUserId]
    );

    await client.query(
      `DELETE FROM team_members
       WHERE team_id = $1 AND user_id = $2`,
      [teamId, targetUserId]
    );

    await client.query('COMMIT');
    return { removedUserId: targetUserId, removedRole: targetRole };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
