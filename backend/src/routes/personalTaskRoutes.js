import { Router } from 'express';
import {
  create,
  getAll,
  getOne,
  remove,
  update,
  updateStatus,
} from '../controllers/personalTaskController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

// Semua endpoint Personal Tasks wajib terautentikasi
router.use(requireAuth);

router.get('/', getAll);
router.post('/', create);
router.get('/:id', getOne);
router.put('/:id', update);
router.patch('/:id/status', updateStatus);
router.delete('/:id', remove);

export default router;
