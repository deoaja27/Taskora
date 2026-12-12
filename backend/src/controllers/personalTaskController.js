import {
  createPersonalTask,
  deletePersonalTask,
  getPersonalTaskById,
  listPersonalTasks,
  updatePersonalTask,
  updatePersonalTaskStatus,
} from '../services/personalTaskService.js';

export async function getAll(req, res, next) {
  try {
    const data = await listPersonalTasks(req.user.id, req.query);
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
}

export async function create(req, res, next) {
  try {
    const task = await createPersonalTask(req.user.id, req.body || {});
    res.status(201).json({
      message: 'Personal task created successfully',
      task,
    });
  } catch (error) {
    next(error);
  }
}

export async function getOne(req, res, next) {
  try {
    const task = await getPersonalTaskById(req.user.id, req.params.id);
    res.status(200).json({ task });
  } catch (error) {
    next(error);
  }
}

export async function update(req, res, next) {
  try {
    const task = await updatePersonalTask(
      req.user.id,
      req.params.id,
      req.body || {}
    );
    res.status(200).json({
      message: 'Personal task updated successfully',
      task,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const task = await updatePersonalTaskStatus(
      req.user.id,
      req.params.id,
      req.body?.status
    );
    res.status(200).json({
      message: 'Task status updated successfully',
      task,
    });
  } catch (error) {
    next(error);
  }
}

export async function remove(req, res, next) {
  try {
    await deletePersonalTask(req.user.id, req.params.id);
    res.status(200).json({
      message: 'Personal task deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}
