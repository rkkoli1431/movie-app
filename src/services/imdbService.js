// // backend/src/services/imdbService.js
// import axios from 'axios';
// import Movie from '../models/Movie.js';

// const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
// const RAPIDAPI_HOST = 'imdb236.p.rapidapi.com';
// console.log('RAPIDAPI_KEY:', process.env.RAPIDAPI_KEY);


// /**
//  * Fetch top 250 movies from IMDb API
//  */
// export const fetchTop250Movies = async () => {
//   try {
//     const response = await axios.get(
//       'https://imdb236.p.rapidapi.com/api/imdb/top250-movies',
//       {
//         headers: {
//           'x-rapidapi-key': RAPIDAPI_KEY,
//           'x-rapidapi-host': RAPIDAPI_HOST,
//         },
//       }
//     );

//     return response.data;
//   } catch (error) {
//     console.error('Error fetching movies from IMDb API:', error.message);
//     throw new Error('Failed to fetch movies from IMDb');
//   }
// };

// /**
//  * Transform IMDb movie data to our schema
//  */
// export const transformMovieData = (imdbMovie) => {
//   return {
//     title: imdbMovie.title || imdbMovie.primaryTitle,
//     year: parseInt(imdbMovie.year || imdbMovie.startYear),
//     rating: parseFloat(imdbMovie.rating || imdbMovie.averageRating),
//     duration: parseInt(imdbMovie.runtime || imdbMovie.runtimeMinutes || 0),
//     description: imdbMovie.plot || imdbMovie.description || 'No description available',
//     director: imdbMovie.director || imdbMovie.directors?.[0] || '',
//     cast: imdbMovie.cast || imdbMovie.stars || [],
//     genres: imdbMovie.genres || imdbMovie.genre?.split(',').map(g => g.trim()) || [],
//     poster: imdbMovie.image || imdbMovie.poster || '',
//     imdbId: imdbMovie.id || imdbMovie.tconst,
//     rank: parseInt(imdbMovie.rank || imdbMovie.position || 0),
//   };
// };

// /**
//  * Seed database with IMDb Top 250 movies
//  */
// export const seedMoviesFromIMDb = async () => {
//   try {
//     console.log('Fetching movies from IMDb API...');
//     const imdbData = await fetchTop250Movies();
    
//     if (!imdbData || !Array.isArray(imdbData)) {
//       throw new Error('Invalid data received from IMDb API');
//     }

//     console.log(`Received ${imdbData.length} movies from IMDb`);

//     // Check if movies already exist
//     const existingCount = await Movie.countDocuments();
//     if (existingCount > 0) {
//       console.log(`Database already has ${existingCount} movies. Skipping seed.`);
//       return { success: true, message: 'Movies already seeded', count: existingCount };
//     }

//     // Transform and insert movies
//     const moviesData = imdbData.map(transformMovieData);
    
//     // Insert in batches to avoid overwhelming the database
//     const batchSize = 50;
//     let insertedCount = 0;

//     for (let i = 0; i < moviesData.length; i += batchSize) {
//       const batch = moviesData.slice(i, i + batchSize);
//       await Movie.insertMany(batch, { ordered: false });
//       insertedCount += batch.length;
//       console.log(`Inserted ${insertedCount}/${moviesData.length} movies`);
//     }

//     console.log('Movie seeding completed successfully!');
//     return { success: true, message: 'Movies seeded successfully', count: insertedCount };
//   } catch (error) {
//     console.error('Error seeding movies:', error);
//     throw error;
//   }
// };

// /**
//  * Fetch and update a single movie from IMDb
//  */
// export const fetchMovieById = async (imdbId) => {
//   try {
//     const response = await axios.get(
//       `https://imdb236.p.rapidapi.com/api/imdb/title/${imdbId}`,
//       {
//         headers: {
//           'x-rapidapi-key': RAPIDAPI_KEY,
//           'x-rapidapi-host': RAPIDAPI_HOST,
//         },
//       }
//     );

//     return transformMovieData(response.data);
//   } catch (error) {
//     console.error(`Error fetching movie ${imdbId} from IMDb:`, error.message);
//     throw new Error('Failed to fetch movie from IMDb');
//   }
// };

// /**
//  * Search movies on IMDb
//  */
// export const searchIMDbMovies = async (query) => {
//   try {
//     const response = await axios.get(
//       `https://imdb236.p.rapidapi.com/api/imdb/search?query=${encodeURIComponent(query)}`,
//       {
//         headers: {
//           'x-rapidapi-key': RAPIDAPI_KEY,
//           'x-rapidapi-host': RAPIDAPI_HOST,
//         },
//       }
//     );

//     return response.data;
//   } catch (error) {
//     console.error('Error searching IMDb:', error.message);
//     throw new Error('Failed to search IMDb');
//   }
// };


import axios from 'axios';
import Movie from '../models/Movie.js';

/**
 * Fetch Top 250 Movies from IMDb (RapidAPI)
 */
const fetchTop250Movies = async () => {
  try {
    const response = await axios.get(
      'https://imdb236.p.rapidapi.com/api/imdb/top250-movies',
      {
        headers: {
          'x-rapidapi-key': process.env.RAPIDAPI_KEY,
          'x-rapidapi-host': 'imdb236.p.rapidapi.com',
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error(
      '❌ Error fetching movies from IMDb API:',
      error.response?.status,
      error.response?.data || error.message
    );
    throw new Error('Failed to fetch movies from IMDb');
  }
};

/**
 * Seed movies into MongoDB
 */
export const seedMoviesFromIMDb = async () => {
  try {
    console.log('🎬 Fetching movies from IMDb API...');

    const imdbMovies = await fetchTop250Movies();

    if (!Array.isArray(imdbMovies) || imdbMovies.length === 0) {
      throw new Error('IMDb API returned empty data');
    }

    // Optional: clear existing movies
    await Movie.deleteMany({});
    console.log('🗑️ Existing movies cleared');

    const moviesToInsert = imdbMovies.map((movie) => {
      const releaseYear = movie.releaseDate
        ? new Date(movie.releaseDate).getFullYear()
        : 2000; // fallback safety

      return {
        title: movie.primaryTitle,                 // required
        description: movie.description || '',      // optional
        rating: movie.averageRating || 0,           // required
        year: releaseYear,                          // ✅ REQUIRED FIELD FIX
        duration: movie.runtimeMinutes || 0,        // minutes
        poster: movie.primaryImage || '',           // image url
        imdbId: movie.id || '',                     // optional but useful
      };
    });

    await Movie.insertMany(moviesToInsert);

    console.log(`✅ Successfully inserted ${moviesToInsert.length} movies`);
    return {
      success: true,
      inserted: moviesToInsert.length,
    };
  } catch (error) {
    console.error('❌ Error seeding movies:', error.message);
    throw error;
  }
};

