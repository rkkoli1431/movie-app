// backend/src/middleware/validator.js
import { body, param, query, validationResult } from 'express-validator';

/**
 * Middleware to check validation results
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path || err.param,
        message: err.msg,
      })),
    });
  }
  
  next();
};

/**
 * User registration validation rules
 */
export const registerValidation = [
  body('name')
    .notEmpty()
    .withMessage('Name is required')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  
  body('email')
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Must be a valid email address')
    .normalizeEmail()
    .toLowerCase(),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  
  validate,
];

/**
 * User login validation rules
 */
export const loginValidation = [
  body('email')
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Must be a valid email address')
    .normalizeEmail()
    .toLowerCase(),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  
  validate,
];

/**
 * Movie creation validation rules
 */
export const createMovieValidation = [
  body('title')
    .notEmpty()
    .withMessage('Movie title is required')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be between 1 and 200 characters'),
  
  body('year')
    .notEmpty()
    .withMessage('Release year is required')
    .isInt({ min: 1888, max: new Date().getFullYear() + 5 })
    .withMessage('Year must be between 1888 and 5 years in the future'),
  
  body('rating')
    .notEmpty()
    .withMessage('Rating is required')
    .isFloat({ min: 0, max: 10 })
    .withMessage('Rating must be between 0 and 10'),
  
  body('duration')
    .notEmpty()
    .withMessage('Duration is required')
    .isInt({ min: 1, max: 1000 })
    .withMessage('Duration must be between 1 and 1000 minutes'),
  
  body('description')
    .notEmpty()
    .withMessage('Description is required')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  
  body('director')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Director name must not exceed 100 characters'),
  
  body('cast')
    .optional()
    .isArray()
    .withMessage('Cast must be an array'),
  
  body('cast.*')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Cast member name must not exceed 100 characters'),
  
  body('genres')
    .optional()
    .isArray()
    .withMessage('Genres must be an array'),
  
  body('genres.*')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Genre name must not exceed 50 characters'),
  
  body('poster')
    .optional()
    .trim()
    .isURL()
    .withMessage('Poster must be a valid URL'),
  
  body('imdbId')
    .optional()
    .trim()
    .matches(/^tt\d{7,8}$/)
    .withMessage('IMDb ID must be in format tt1234567'),
  
  body('rank')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Rank must be a positive integer'),
  
  validate,
];

/**
 * Movie update validation rules
 */
export const updateMovieValidation = [
  param('id')
    .notEmpty()
    .withMessage('Movie ID is required')
    .isMongoId()
    .withMessage('Invalid movie ID format'),
  
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be between 1 and 200 characters'),
  
  body('year')
    .optional()
    .isInt({ min: 1888, max: new Date().getFullYear() + 5 })
    .withMessage('Year must be between 1888 and 5 years in the future'),
  
  body('rating')
    .optional()
    .isFloat({ min: 0, max: 10 })
    .withMessage('Rating must be between 0 and 10'),
  
  body('duration')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Duration must be between 1 and 1000 minutes'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  
  body('director')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Director name must not exceed 100 characters'),
  
  body('cast')
    .optional()
    .isArray()
    .withMessage('Cast must be an array'),
  
  body('genres')
    .optional()
    .isArray()
    .withMessage('Genres must be an array'),
  
  body('poster')
    .optional()
    .trim()
    .isURL()
    .withMessage('Poster must be a valid URL'),
  
  validate,
];

/**
 * Movie ID validation
 */
export const movieIdValidation = [
  param('id')
    .notEmpty()
    .withMessage('Movie ID is required')
    .isMongoId()
    .withMessage('Invalid movie ID format'),
  
  validate,
];

/**
 * Search query validation
 */
export const searchValidation = [
  query('query')
    .notEmpty()
    .withMessage('Search query is required')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search query must be between 1 and 100 characters'),
  
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  validate,
];

/**
 * Sort validation
 */
export const sortValidation = [
  query('sortBy')
    .optional()
    .isIn(['title', 'rating', 'year', 'duration', 'rank'])
    .withMessage('Sort field must be one of: title, rating, year, duration, rank'),
  
  query('order')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be either asc or desc'),
  
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  validate,
];

/**
 * Pagination validation
 */
export const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  validate,
];