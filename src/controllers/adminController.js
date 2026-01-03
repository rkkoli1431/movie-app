// backend/src/controllers/adminController.js
import {
  getQueueStats,
  getJobStatus,
  retryFailedJobs,
  cleanCompletedJobs,
  pauseQueue,
  resumeQueue,
  emptyQueue,
} from '../services/queueService.js';
import { seedMoviesFromIMDb } from '../services/imdbService.js';

/**
 * Get queue statistics
 */
export const getQueueStatistics = async (req, res, next) => {
  try {
    const stats = await getQueueStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
};

/**
 * Get job status by ID
 */
export const checkJobStatus = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const status = await getJobStatus(jobId);
    
    if (!status.found) {
      return res.status(404).json({ message: 'Job not found' });
    }
    
    res.json(status);
  } catch (error) {
    next(error);
  }
};

/**
 * Retry all failed jobs
 */
export const retryFailed = async (req, res, next) => {
  try {
    const result = await retryFailedJobs();
    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Clean completed jobs
 */
export const cleanCompleted = async (req, res, next) => {
  try {
    const { grace = 0 } = req.query;
    const result = await cleanCompletedJobs(parseInt(grace));
    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Pause queue
 */
export const pause = async (req, res, next) => {
  try {
    const result = await pauseQueue();
    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Resume queue
 */
export const resume = async (req, res, next) => {
  try {
    const result = await resumeQueue();
    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Empty queue
 */
export const empty = async (req, res, next) => {
  try {
    const result = await emptyQueue();
    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Seed movies from IMDb
 */
export const seedMovies = async (req, res, next) => {
  try {
    const result = await seedMoviesFromIMDb();
    res.json(result);
  } catch (error) {
    next(error);
  }
};