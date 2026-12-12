import { Router } from 'express';
import { getCalendarTasks } from '../controllers/calendarController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);
router.get('/', getCalendarTasks);

export default router;
