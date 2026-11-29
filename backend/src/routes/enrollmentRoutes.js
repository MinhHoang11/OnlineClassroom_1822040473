import { Router } from 'express';
import { getMyEnrollments } from '../controllers/enrollmentController.js';
import { authorize, protect } from '../middleware/auth.js';

const router = Router();

router.get('/me', protect, authorize('student'), getMyEnrollments);

export default router;
