// backend/src/services/queueService.js
import { movieQueue } from '../config/queue.js';
import Movie from '../models/Movie.js';

/**
 * Add a movie to the processing queue
 */
export const addMovieToQueue = async (movieData, priority = 0) => {
  try {
    const job = await movieQueue.add(
      'createMovie',
      movieData,
      {
        priority,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        removeOnComplete: true,
        removeOnFail: false,
      }
    );

    return {
      success: true,
      jobId: job.id,
      message: 'Movie added to processing queue',
    };
  } catch (error) {
    console.error('Error adding movie to queue:', error);
    throw error;
  }
};

/**
 * Add multiple movies to queue in batch
 */
export const addMoviesToQueueBatch = async (moviesData) => {
  try {
    const jobs = moviesData.map((movie, index) => ({
      name: 'createMovie',
      data: movie,
      opts: {
        priority: index,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      },
    }));

    const addedJobs = await movieQueue.addBulk(jobs);

    return {
      success: true,
      count: addedJobs.length,
      message: `${addedJobs.length} movies added to processing queue`,
    };
  } catch (error) {
    console.error('Error adding movies to queue in batch:', error);
    throw error;
  }
};

/**
 * Get queue statistics
 */
export const getQueueStats = async () => {
  try {
    const [waiting, active, completed, failed, delayed] = await Promise.all([
      movieQueue.getWaitingCount(),
      movieQueue.getActiveCount(),
      movieQueue.getCompletedCount(),
      movieQueue.getFailedCount(),
      movieQueue.getDelayedCount(),
    ]);

    return {
      waiting,
      active,
      completed,
      failed,
      delayed,
      total: waiting + active + completed + failed + delayed,
    };
  } catch (error) {
    console.error('Error getting queue stats:', error);
    throw error;
  }
};

/**
 * Get job status by ID
 */
export const getJobStatus = async (jobId) => {
  try {
    const job = await movieQueue.getJob(jobId);

    if (!job) {
      return { found: false };
    }

    const state = await job.getState();
    const progress = job.progress();
    const failedReason = job.failedReason;

    return {
      found: true,
      state,
      progress,
      failedReason,
      data: job.data,
      attemptsMade: job.attemptsMade,
    };
  } catch (error) {
    console.error('Error getting job status:', error);
    throw error;
  }
};

/**
 * Retry failed jobs
 */
export const retryFailedJobs = async () => {
  try {
    const failedJobs = await movieQueue.getFailed();
    
    for (const job of failedJobs) {
      await job.retry();
    }

    return {
      success: true,
      count: failedJobs.length,
      message: `${failedJobs.length} failed jobs retried`,
    };
  } catch (error) {
    console.error('Error retrying failed jobs:', error);
    throw error;
  }
};

/**
 * Clean completed jobs
 */
export const cleanCompletedJobs = async (grace = 0) => {
  try {
    const jobs = await movieQueue.clean(grace, 'completed');
    
    return {
      success: true,
      count: jobs.length,
      message: `${jobs.length} completed jobs cleaned`,
    };
  } catch (error) {
    console.error('Error cleaning completed jobs:', error);
    throw error;
  }
};

/**
 * Pause queue processing
 */
export const pauseQueue = async () => {
  try {
    await movieQueue.pause();
    return {
      success: true,
      message: 'Queue paused',
    };
  } catch (error) {
    console.error('Error pausing queue:', error);
    throw error;
  }
};

/**
 * Resume queue processing
 */
export const resumeQueue = async () => {
  try {
    await movieQueue.resume();
    return {
      success: true,
      message: 'Queue resumed',
    };
  } catch (error) {
    console.error('Error resuming queue:', error);
    throw error;
  }
};

/**
 * Empty the entire queue
 */
export const emptyQueue = async () => {
  try {
    await movieQueue.empty();
    return {
      success: true,
      message: 'Queue emptied',
    };
  } catch (error) {
    console.error('Error emptying queue:', error);
    throw error;
  }
};

/**
 * Process movie creation (used by queue processor)
 */
export const processMovieCreation = async (movieData) => {
  try {
    // Check if movie already exists
    const existingMovie = await Movie.findOne({ 
      $or: [
        { imdbId: movieData.imdbId },
        { title: movieData.title, year: movieData.year }
      ]
    });

    if (existingMovie) {
      return {
        success: false,
        message: 'Movie already exists',
        movieId: existingMovie._id,
      };
    }

    // Create new movie
    const movie = await Movie.create(movieData);

    return {
      success: true,
      message: 'Movie created successfully',
      movieId: movie._id,
      title: movie.title,
    };
  } catch (error) {
    console.error('Error processing movie creation:', error);
    throw error;
  }
};