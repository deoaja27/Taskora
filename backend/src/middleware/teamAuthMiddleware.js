import { query } from '../db/index.js';
import { AppError } from './errorHandler.js';

/**
 * Memastikan parameter :id adalah bilangan bulat positif yang valid.
 */
export function parseTeamId(rawId) {
  const teamId = Number(rawId);
  if (!Number.isInteger(teamId) || teamId <= 0) {
    throw new AppError('Invalid team ID', 400);
  }
  return teamId;
}

/**
 * Middleware RBAC Langkah 1:
 * Memeriksa apakah pengguna yang sedang login merupakan anggota sah dari Team :id.
 * Role selalu diambil langsung dari database (team_members), bukan dari request frontend.
 */
export async function requireTeamMember(req, res, next) {
  try {
    const teamId = parseTeamId(req.params.id);

    const result = await query(
      `SELECT role
       FROM team_members
       WHERE team_id = $1 AND user_id = $2`,
      [teamId, req.user.id]
    );

    if (result.rowCount === 0) {
      throw new AppError(
        'Access denied. You are not a member of this team.',
        403
      );
    }

    req.teamMembership = {
      teamId,
      userId: req.user.id,
      role: result.rows[0].role,
    };

    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Middleware RBAC Langkah 2:
 * Memastikan role anggota pada Team memenuhi salah satu role yang diizinkan.
 * Harus dipasang setelah requireTeamMember.
 */
export function requireTeamRole(...allowedRoles) {
  return (req, res, next) => {
    const currentRole = req.teamMembership?.role;
    if (!currentRole || !allowedRoles.includes(currentRole)) {
      return next(
        new AppError(
          'Forbidden. You do not have permission to perform this action.',
          403
        )
      );
    }
    return next();
  };
}
