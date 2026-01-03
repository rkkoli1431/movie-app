// backend/src/models/Movie.js
import mongoose from 'mongoose';

const movieSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Movie title is required'],
    trim: true,
    index: true,
  },
  year: {
    type: Number,
    required: [true, 'Release year is required'],
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [0, 'Rating must be at least 0'],
    max: [10, 'Rating cannot exceed 10'],
  },
  duration: {
    type: Number,
    required: [true, 'Duration is required'],
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
  },
  director: {
    type: String,
    trim: true,
  },
  cast: [{
    type: String,
  }],
  genres: [{
    type: String,
  }],
  poster: {
    type: String,
  },
  imdbId: {
    type: String,
    unique: true,
    sparse: true,
  },
  rank: {
    type: Number,
  },
}, {
  timestamps: true,
});

// Indexes for better query performance
movieSchema.index({ title: 'text', description: 'text' });
movieSchema.index({ rating: -1 });
movieSchema.index({ year: -1 });
movieSchema.index({ duration: -1 });

const Movie = mongoose.model('Movie', movieSchema);
export default Movie;