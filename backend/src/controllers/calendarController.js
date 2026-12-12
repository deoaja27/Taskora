import { listCalendarTasks } from '../services/calendarService.js';

export async function getCalendarTasks(req, res, next) {
  try {
    const tasks = await listCalendarTasks(req.user.id, req.query);
    res.status(200).json({ tasks });
  } catch (error) {
    next(error);
  }
}
