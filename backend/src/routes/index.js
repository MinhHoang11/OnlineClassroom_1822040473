import { Router } from 'express';
import { getPublicStats, healthCheck } from '../controllers/statsController.js';
import adminRoutes from './adminRoutes.js';
import assignmentRoutes from './assignmentRoutes.js';
import authRoutes from './authRoutes.js';
import categoryRoutes from './categoryRoutes.js';
import courseRoutes from './courseRoutes.js';
import enrollmentRoutes from './enrollmentRoutes.js';
import lessonRoutes from './lessonRoutes.js';
import submissionRoutes from './submissionRoutes.js';

const router = Router();

router.get('/health', healthCheck);
router.get('/stats/public', getPublicStats);

router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/courses', courseRoutes);
router.use('/lessons', lessonRoutes);
router.use('/assignments', assignmentRoutes);
router.use('/submissions', submissionRoutes);
router.use('/enrollments', enrollmentRoutes);
router.use('/admin', adminRoutes);

export default router;
