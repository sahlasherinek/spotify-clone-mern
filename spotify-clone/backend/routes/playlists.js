/**
 * Playlist Routes
 * Handles playlist creation, management, collaboration, and social features
 */

const express = require('express');
const router = express.Router();
const {
  createPlaylist,
  getAllPlaylists,
  getPlaylistById,
  updatePlaylist,
  deletePlaylist,
  addSongToPlaylist,
  removeSongFromPlaylist,
  toggleFollowPlaylist,
  addCollaborator,
  removeCollaborator,
  getUserPlaylists,
  getPopularPlaylists
} = require('../controllers/playlistController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

/**
 * @route GET /api/playlists/popular
 * @desc Get popular playlists based on follower count and play count
 * @access Public
 * @query {number} limit - Number of playlists to return (default: 20)
 */
router.get('/popular', getPopularPlaylists);

/**
 * @route GET /api/playlists/user/:userId
 * @desc Get playlists created by a specific user
 * @access Public (shows public playlists) / Private (shows all if owner)
 * @headers Authorization: Bearer <token> (optional)
 * @params {string} userId - User ID
 * @query {number} page - Page number (default: 1)
 * @query {number} limit - Items per page (default: 20)
 */
router.get('/user/:userId', optionalAuth, getUserPlaylists);

/**
 * @route POST /api/playlists
 * @desc Create a new playlist
 * @access Private (requires authentication)
 * @headers Authorization: Bearer <token>
 * @body {string} name - Playlist name (required)
 * @body {string} description - Playlist description (optional)
 * @body {boolean} isPublic - Public visibility (default: true)
 * @body {boolean} isCollaborative - Allow collaborators (default: false)
 * @body {string} category - Playlist category (optional, default: mixed)
 * @body {string} tags - Comma-separated tags (optional)
 */
router.post('/', authenticateToken, createPlaylist);

/**
 * @route GET /api/playlists
 * @desc Get all public playlists with filtering and pagination
 * @access Public
 * @query {number} page - Page number (default: 1)
 * @query {number} limit - Items per page (default: 20)
 * @query {string} category - Filter by category
 * @query {string} search - Search in name, description, tags
 * @query {string} sortBy - Sort field (default: createdAt)
 * @query {string} sortOrder - Sort order: asc/desc (default: desc)
 * @query {boolean} featured - Filter featured playlists
 * @query {string} userId - Filter playlists by owner
 */
router.get('/', getAllPlaylists);

/**
 * @route GET /api/playlists/:id
 * @desc Get a single playlist by ID with full details
 * @access Public (for public playlists) / Private (for private playlists)
 * @headers Authorization: Bearer <token> (optional)
 * @params {string} id - Playlist ID
 */
router.get('/:id', optionalAuth, getPlaylistById);

/**
 * @route PUT /api/playlists/:id
 * @desc Update playlist information (by owner or collaborators with edit permission)
 * @access Private (requires authentication)
 * @headers Authorization: Bearer <token>
 * @params {string} id - Playlist ID
 * @body {string} name - Updated name (optional)
 * @body {string} description - Updated description (optional)
 * @body {boolean} isPublic - Updated visibility (optional)
 * @body {boolean} isCollaborative - Updated collaboration setting (optional)
 * @body {string} category - Updated category (optional)
 * @body {string} tags - Updated tags (comma-separated, optional)
 * @body {string} coverImage - Updated cover image URL (optional)
 */
router.put('/:id', authenticateToken, updatePlaylist);

/**
 * @route DELETE /api/playlists/:id
 * @desc Delete a playlist (only by owner)
 * @access Private (requires authentication)
 * @headers Authorization: Bearer <token>
 * @params {string} id - Playlist ID
 */
router.delete('/:id', authenticateToken, deletePlaylist);

/**
 * @route POST /api/playlists/:id/songs
 * @desc Add a song to playlist
 * @access Private (requires authentication and edit permission)
 * @headers Authorization: Bearer <token>
 * @params {string} id - Playlist ID
 * @body {string} songId - Song ID to add
 */
router.post('/:id/songs', authenticateToken, addSongToPlaylist);

/**
 * @route DELETE /api/playlists/:id/songs/:songId
 * @desc Remove a song from playlist
 * @access Private (requires authentication and edit permission)
 * @headers Authorization: Bearer <token>
 * @params {string} id - Playlist ID
 * @params {string} songId - Song ID to remove
 */
router.delete('/:id/songs/:songId', authenticateToken, removeSongFromPlaylist);

/**
 * @route POST /api/playlists/:id/follow
 * @desc Follow or unfollow a playlist
 * @access Private (requires authentication)
 * @headers Authorization: Bearer <token>
 * @params {string} id - Playlist ID
 */
router.post('/:id/follow', authenticateToken, toggleFollowPlaylist);

/**
 * @route POST /api/playlists/:id/collaborators
 * @desc Add a collaborator to playlist (only by owner)
 * @access Private (requires authentication)
 * @headers Authorization: Bearer <token>
 * @params {string} id - Playlist ID
 * @body {string} userId - User ID to add as collaborator
 * @body {string} permissions - Permission level: edit/view (default: edit)
 */
router.post('/:id/collaborators', authenticateToken, addCollaborator);

/**
 * @route DELETE /api/playlists/:id/collaborators/:userId
 * @desc Remove a collaborator from playlist (only by owner)
 * @access Private (requires authentication)
 * @headers Authorization: Bearer <token>
 * @params {string} id - Playlist ID
 * @params {string} userId - User ID to remove as collaborator
 */
router.delete('/:id/collaborators/:userId', authenticateToken, removeCollaborator);

module.exports = router;