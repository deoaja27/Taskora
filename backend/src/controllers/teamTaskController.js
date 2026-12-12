import {
  createTeamTask,
  deleteTeamTask,
  listTeamTasks,
  updateTeamTask,
  updateTeamTaskStatus,
} from '../services/teamTaskService.js';

export async function getTasks(req, res, next) {
  try {
    const tasks = await listTeamTasks(req.teamMembership.teamId, req.query);
    res.status(200).json({ tasks });
  } catch (error) {
    next(error);
  }
}

export async function createTask(req, res, next) {
  try {
    const task = await createTeamTask(
      req.teamMembership.teamId,
      req.user.id,
      req.body || {}
    );
    res.status(201).json({
      message: 'Team task created successfully',
      task,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTask(req, res, next) {
  try {
    const task = await updateTeamTask(
      req.teamMembership.teamId,
      req.params.taskId,
      req.body || {}
    );
    res.status(200).json({
      message: 'Team task updated successfully',
      task,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTaskStatus(req, res, next) {
  try {
    const task = await updateTeamTaskStatus(
      req.teamMembership.teamId,
      req.params.taskId,
      req.user.id,
      req.teamMembership.role,
      req.body?.status
    );
    res.status(200).json({
      message: 'Team task status updated successfully',
      task,
    });
  } catch (error) {
    next(error);
  }
}

export async function removeTask(req, res, next) {
  try {
    await deleteTeamTask(req.teamMembership.teamId, req.params.taskId);
    res.status(200).json({
      message: 'Team task deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}
