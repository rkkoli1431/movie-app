// backend/src/controllers/movieController.js
import Movie from '../models/Movie.js';
import { movieQueue } from '../config/queue.js';

// Get all movies with pagination
export const getMovies = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const total = await Movie.countDocuments();
    const movies = await Movie.find()
      .sort({ rank: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      movies,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalMovies: total,
    });
  } catch (error) {
    next(error);
  }
};

// Get sorted movies
export const getSortedMovies = async (req, res, next) => {
  try {
    const { sortBy = 'rating', order = 'desc' } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const sortOptions = {};
    sortOptions[sortBy] = order === 'asc' ? 1 : -1;

    const total = await Movie.countDocuments();
    const movies = await Movie.find()
      .sort(sortOptions)
      .skip(skip)
      .limit(limit);

    res.json({
      movies,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalMovies: total,
    });
  } catch (error) {
    next(error);
  }
};

// Search movies
export const searchMovies = async (req, res, next) => {
  try {
    const { query } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const searchQuery = {
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
        { director: { $regex: query, $options: 'i' } },
        { cast: { $regex: query, $options: 'i' } },
      ],
    };

    const total = await Movie.countDocuments(searchQuery);
    const movies = await Movie.find(searchQuery)
      .sort({ rating: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      movies,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalMovies: total,
    });
  } catch (error) {
    next(error);
  }
};

// Get single movie
export const getMovieById = async (req, res, next) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    res.json(movie);
  } catch (error) {
    next(error);
  }
};

// Add movie (with queue)
export const addMovie = async (req, res, next) => {
  try {
    const movieData = req.body;

    // Add to queue for processing
    await movieQueue.add('createMovie', movieData, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
    });

    res.status(202).json({
      message: 'Movie is being processed and will be added shortly',
    });
  } catch (error) {
    next(error);
  }
};

// Update movie
export const updateMovie = async (req, res, next) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    const updatedMovie = await Movie.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedMovie);
  } catch (error) {
    next(error);
  }
};

// Delete movie
export const deleteMovie = async (req, res, next) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    await Movie.findByIdAndDelete(req.params.id);

    res.json({ message: 'Movie deleted successfully' });
  } catch (error) {
    next(error);
  }
};