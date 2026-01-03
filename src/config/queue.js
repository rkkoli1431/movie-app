// backend/src/config/queue.js
import Bull from 'bull';
import Movie from '../models/Movie.js';

// Create queue
export const movieQueue = new Bull('movie-processing', {
  redis: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
});

// Process jobs
movieQueue.process('createMovie', async (job) => {
  try {
    const movieData = job.data;
    
    // Create movie in database
    const movie = await Movie.create(movieData);
    
    console.log(`Movie created: ${movie.title}`);
    return { success: true, movieId: movie._id };
  } catch (error) {
    console.error('Error processing movie:', error);
    throw error;
  }
});

// Event listeners
movieQueue.on('completed', (job, result) => {
  console.log(`Job ${job.id} completed with result:`, result);
});

movieQueue.on('failed', (job, err) => {
  console.error(`Job ${job.id} failed with error:`, err.message);
});

movieQueue.on('error', (error) => {
  console.error('Queue error:', error);
});

export default movieQueue;