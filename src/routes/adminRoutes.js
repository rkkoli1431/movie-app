// backend/src/routes/adminRoutes.js
import express from 'express';
import {
  getQueueStatistics,
  checkJobStatus,
  retryFailed,
  cleanCompleted,
  pause,
  resume,
  empty,
  seedMovies,
} from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected and admin-only
router.use(protect, adminOnly);

// Queue management routes
router.get('/queue/stats', getQueueStatistics);
router.get('/queue/job/:jobId', checkJobStatus);
router.post('/queue/retry-failed', retryFailed);
router.post('/queue/clean-completed', cleanCompleted);
router.post('/queue/pause', pause);
router.post('/queue/resume', resume);
router.post('/queue/empty', empty);

// IMDb seeding route
router.post('/seed-movies', seedMovies);

export default router;