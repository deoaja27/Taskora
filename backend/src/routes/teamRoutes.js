import { Router } from 'express';
import {
  changeMemberRole,
  create,
  getJoinRequests,
  getMembers,
  getMyTeams,
  getOne,
  joinTeam,
  kickMember,
  previewByCode,
  regenerateInvite,
  remove,
  reviewRequest,
  update,
} from '../controllers/teamController.js';
import {
  createTask,
  getTasks,
  removeTask,
  updateTask,
  updateTaskStatus,
} from '../controllers/teamTaskController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import {
  requireTeamMember,
  requireTeamRole,
} from '../middleware/teamAuthMiddleware.js';

const router = Router();

// Seluruh endpoint Team wajib login
router.use(requireAuth);

router.get('/', getMyTeams);
router.post('/', create);
router.get('/preview', previewByCode);
router.post('/join', joinTeam);

router.get('/:id', requireTeamMember, getOne);
router.patch('/:id', requireTeamMember, requireTeamRole('owner'), update);
router.delete('/:id', requireTeamMember, requireTeamRole('owner'), remove);

router.post(
  '/:id/invitations',
  requireTeamMember,
  requireTeamRole('owner', 'manager'),
  regenerateInvite
);

router.get(
  '/:id/join-requests',
  requireTeamMember,
  requireTeamRole('owner', 'manager'),
  getJoinRequests
);

router.patch(
  '/:id/join-requests/:requestId',
  requireTeamMember,
  requireTeamRole('owner', 'manager'),
  reviewRequest
);

router.get('/:id/members', requireTeamMember, getMembers);

router.patch(
  '/:id/members/:userId/role',
  requireTeamMember,
  requireTeamRole('owner'),
  changeMemberRole
);

router.delete(
  '/:id/members/:userId',
  requireTeamMember,
  requireTeamRole('owner', 'manager'),
  kickMember
);

// Team Tasks
router.get('/:id/tasks', requireTeamMember, getTasks);

router.post(
  '/:id/tasks',
  requireTeamMember,
  requireTeamRole('owner', 'manager'),
  createTask
);

router.put(
  '/:id/tasks/:taskId',
  requireTeamMember,
  requireTeamRole('owner', 'manager'),
  updateTask
);

router.patch('/:id/tasks/:taskId/status', requireTeamMember, updateTaskStatus);

router.delete(
  '/:id/tasks/:taskId',
  requireTeamMember,
  requireTeamRole('owner', 'manager'),
  removeTask
);

export default router;
