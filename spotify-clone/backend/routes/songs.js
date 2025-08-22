/**
 * Song Routes
 * Handles song upload, streaming, management, and interactions
 */

const express = require('express');
const router = express.Router();
const {
  upload,
  uploadSong,
  getAllSongs,
  getSongById,
  streamSong,
  toggleLikeSong,
  updateSong,
  deleteSong,
  getPopularSongs,
  getRecentSongs
} = require('../controllers/songController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

/**
 * @route GET /api/songs/popular
 * @desc Get popular songs based on play count and likes
 * @access Public
 * @query {number} limit - Number of songs to return (default: 20)
 */
router.get('/popular', getPopularSongs);

/**
 * @route GET /api/songs/recent
 * @desc Get recently uploaded songs
 * @access Public
 * @query {number} limit - Number of songs to return (default: 20)
 */
router.get('/recent', getRecentSongs);

/**
 * @route POST /api/songs/upload
 * @desc Upload a new song with metadata
 * @access Private (requires authentication)
 * @headers Authorization: Bearer <token>
 * @form-data {file} audio - Audio file (MP3, WAV, M4A, max 10MB)
 * @form-data {string} title - Song title
 * @form-data {string} artist - Artist name
 * @form-data {string} album - Album name (optional)
 * @form-data {string} genre - Music genre
 * @form-data {number} duration - Song duration in seconds
 * @form-data {number} releaseYear - Release year (optional)
 * @form-data {string} lyrics - Song lyrics (optional)
 * @form-data {string} language - Song language (optional, default: English)
 * @form-data {boolean} isExplicit - Explicit content flag (optional)
 * @form-data {string} tags - Comma-separated tags (optional)
 */
router.post('/upload', authenticateToken, upload.single('audio'), uploadSong);

/**
 * @route GET /api/songs
 * @desc Get all public songs with filtering and pagination
 * @access Public (optional authentication for personalized results)
 * @headers Authorization: Bearer <token> (optional)
 * @query {number} page - Page number (default: 1)
 * @query {number} limit - Items per page (default: 20)
 * @query {string} genre - Filter by genre
 * @query {string} artist - Filter by artist name
 * @query {string} search - Search in title, artist, album, tags
 * @query {string} sortBy - Sort field (default: createdAt)
 * @query {string} sortOrder - Sort order: asc/desc (default: desc)
 * @query {boolean} featured - Filter featured songs
 * @query {string} userId - Filter songs by uploader
 */
router.get('/', optionalAuth, getAllSongs);

/**
 * @route GET /api/songs/:id
 * @desc Get a single song by ID with full details
 * @access Public (optional authentication)
 * @headers Authorization: Bearer <token> (optional)
 * @params {string} id - Song ID
 */
router.get('/:id', optionalAuth, getSongById);

/**
 * @route GET /api/songs/:id/stream
 * @desc Stream song audio file
 * @access Public (optional authentication for tracking)
 * @headers Authorization: Bearer <token> (optional)
 * @headers Range - For partial content requests (seeking)
 * @params {string} id - Song ID
 * @returns Audio stream with appropriate headers
 */
router.get('/:id/stream', optionalAuth, streamSong);

/**
 * @route POST /api/songs/:id/like
 * @desc Like or unlike a song
 * @access Private (requires authentication)
 * @headers Authorization: Bearer <token>
 * @params {string} id - Song ID
 */
router.post('/:id/like', authenticateToken, toggleLikeSong);

/**
 * @route PUT /api/songs/:id
 * @desc Update song metadata (only by owner)
 * @access Private (requires authentication)
 * @headers Authorization: Bearer <token>
 * @params {string} id - Song ID
 * @body {string} title - Updated title (optional)
 * @body {string} artist - Updated artist (optional)
 * @body {string} album - Updated album (optional)
 * @body {string} genre - Updated genre (optional)
 * @body {number} releaseYear - Updated release year (optional)
 * @body {string} lyrics - Updated lyrics (optional)
 * @body {string} language - Updated language (optional)
 * @body {boolean} isExplicit - Updated explicit flag (optional)
 * @body {string} tags - Updated tags (comma-separated, optional)
 * @body {boolean} isPublic - Updated visibility (optional)
 */
router.put('/:id', authenticateToken, updateSong);

/**
 * @route DELETE /api/songs/:id
 * @desc Delete a song (only by owner)
 * @access Private (requires authentication)
 * @headers Authorization: Bearer <token>
 * @params {string} id - Song ID
 */
router.delete('/:id', authenticateToken, deleteSong);

module.exports = router;