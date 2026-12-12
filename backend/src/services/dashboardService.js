import { query } from '../db/index.js';

function buildStatsSummary(total, todo, inProgress, completed, overdue) {
  return {
    total,
    todo,
    in_progress: inProgress,
    completed,
    overdue,
    completion_percentage:
      total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

/**
 * Mengambil seluruh ringkasan data untuk halaman Dashboard utama:
 * 1. Task statistics (personal, team yang ditugaskan ke user, dan gabungan)
 * 2. Upcoming tasks (tugas belum selesai dengan deadline terdekat)
 * 3. My Teams & progres penyelesaian masing-masing Team
 */
export async function getDashboardSummary(user) {
  const userId = user.id;

  const [statsResult, upcomingResult, teamsResult] = await Promise.all([
    query(
      `SELECT
         COUNT(*) FILTER (WHERE t.task_type = 'personal')::int AS personal_total,
         COUNT(*) FILTER (WHERE t.task_type = 'personal' AND t.status = 'todo')::int AS personal_todo,
         COUNT(*) FILTER (WHERE t.task_type = 'personal' AND t.status = 'in_progress')::int AS personal_in_progress,
         COUNT(*) FILTER (WHERE t.task_type = 'personal' AND t.status = 'completed')::int AS personal_completed,
         COUNT(*) FILTER (
           WHERE t.task_type = 'personal' AND t.deadline IS NOT NULL AND t.deadline < NOW() AND t.status <> 'completed'
         )::int AS personal_overdue,

         COUNT(*) FILTER (WHERE t.task_type = 'team')::int AS team_total,
         COUNT(*) FILTER (WHERE t.task_type = 'team' AND t.status = 'todo')::int AS team_todo,
         COUNT(*) FILTER (WHERE t.task_type = 'team' AND t.status = 'in_progress')::int AS team_in_progress,
         COUNT(*) FILTER (WHERE t.task_type = 'team' AND t.status = 'completed')::int AS team_completed,
         COUNT(*) FILTER (
           WHERE t.task_type = 'team' AND t.deadline IS NOT NULL AND t.deadline < NOW() AND t.status <> 'completed'
         )::int AS team_overdue
       FROM tasks t
       LEFT JOIN task_assignees ta ON ta.task_id = t.id
       WHERE
         (t.task_type = 'personal' AND t.created_by = $1)
         OR
         (t.task_type = 'team' AND ta.user_id = $1)`,
      [userId]
    ),
    query(
      `SELECT
         t.id,
         t.title,
         t.deadline,
         t.priority,
         t.status,
         t.task_type,
         t.team_id,
         tm.name AS team_name,
         (t.deadline < NOW()) AS is_overdue
       FROM tasks t
       LEFT JOIN task_assignees ta ON ta.task_id = t.id
       LEFT JOIN teams tm ON tm.id = t.team_id
       WHERE t.status <> 'completed'
         AND t.deadline IS NOT NULL
         AND (
           (t.task_type = 'personal' AND t.created_by = $1)
           OR
           (t.task_type = 'team' AND ta.user_id = $1)
         )
       ORDER BY t.deadline ASC
       LIMIT 8`,
      [userId]
    ),
    query(
      `SELECT
         t.id,
         t.name,
         t.description,
         tm.role AS my_role,
         (SELECT COUNT(*)::int FROM team_members m WHERE m.team_id = t.id) AS member_count,
         COUNT(tk.id)::int AS total_tasks,
         COUNT(tk.id) FILTER (WHERE tk.status = 'todo')::int AS todo_tasks,
         COUNT(tk.id) FILTER (WHERE tk.status = 'in_progress')::int AS in_progress_tasks,
         COUNT(tk.id) FILTER (WHERE tk.status = 'completed')::int AS completed_tasks,
         COUNT(tk.id) FILTER (
           WHERE tk.deadline IS NOT NULL AND tk.deadline < NOW() AND tk.status <> 'completed'
         )::int AS overdue_tasks
       FROM team_members tm
       INNER JOIN teams t ON t.id = tm.team_id
       LEFT JOIN tasks tk ON tk.team_id = t.id AND tk.task_type = 'team'
       WHERE tm.user_id = $1
       GROUP BY t.id, tm.role, tm.joined_at
       ORDER BY tm.joined_at DESC`,
      [userId]
    ),
  ]);

  const raw = statsResult.rows[0];
  const personal = buildStatsSummary(
    raw.personal_total,
    raw.personal_todo,
    raw.personal_in_progress,
    raw.personal_completed,
    raw.personal_overdue
  );
  const teamAssigned = buildStatsSummary(
    raw.team_total,
    raw.team_todo,
    raw.team_in_progress,
    raw.team_completed,
    raw.team_overdue
  );
  const overall = buildStatsSummary(
    personal.total + teamAssigned.total,
    personal.todo + teamAssigned.todo,
    personal.in_progress + teamAssigned.in_progress,
    personal.completed + teamAssigned.completed,
    personal.overdue + teamAssigned.overdue
  );

  const teams = teamsResult.rows.map((team) => ({
    ...team,
    completion_percentage:
      team.total_tasks === 0
        ? 0
        : Math.round((team.completed_tasks / team.total_tasks) * 100),
  }));

  return {
    user,
    task_statistics: {
      overall,
      personal,
      team_assigned: teamAssigned,
    },
    upcoming_tasks: upcomingResult.rows,
    teams,
  };
}
