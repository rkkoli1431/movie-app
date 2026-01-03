import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Movie from '../models/Movie.js';
import { seedMoviesFromIMDb } from '../services/imdbService.js';

dotenv.config();

const seedMovies = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log(`🎬 Inserted ${result} movies`);

    console.log('✅ MongoDB connected');

    const count = await seedMoviesFromIMDb(Movie);
    console.log(`🎬 Inserted ${count} movies`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding movies:', error.message);
    process.exit(1);
  }
};

seedMovies();
