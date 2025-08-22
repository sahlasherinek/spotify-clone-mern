/**
 * Authentication Routes
 * Handles user registration, login, profile management, and social features
 */

const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  changePassword,
  toggleFollowUser,
  getUserFollowers,
  getUserFollowing
} = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 * @access Public
 * @body {string} username - Unique username
 * @body {string} email - User email address
 * @body {string} password - User password (min 6 characters)
 * @body {string} firstName - User's first name
 * @body {string} lastName - User's last name
 * @body {string[]} favoriteGenres - Array of favorite music genres (optional)
 */
router.post('/register', registerUser);

/**
 * @route POST /api/auth/login
 * @desc Login user with email/username and password
 * @access Public
 * @body {string} emailOrUsername - User email or username
 * @body {string} password - User password
 */
router.post('/login', loginUser);

/**
 * @route GET /api/auth/profile
 * @desc Get current user's profile with playlists and liked songs
 * @access Private (requires authentication)
 * @headers Authorization: Bearer <token>
 */
router.get('/profile', authenticateToken, getUserProfile);

/**
 * @route PUT /api/auth/profile
 * @desc Update current user's profile information
 * @access Private (requires authentication)
 * @headers Authorization: Bearer <token>
 * @body {string} firstName - Updated first name (optional)
 * @body {string} lastName - Updated last name (optional)
 * @body {string[]} favoriteGenres - Updated favorite genres (optional)
 * @body {string} profilePicture - Profile picture URL (optional)
 */
router.put('/profile', authenticateToken, updateUserProfile);

/**
 * @route PUT /api/auth/change-password
 * @desc Change user's password
 * @access Private (requires authentication)
 * @headers Authorization: Bearer <token>
 * @body {string} currentPassword - Current password for verification
 * @body {string} newPassword - New password (min 6 characters)
 */
router.put('/change-password', authenticateToken, changePassword);

/**
 * @route POST /api/auth/follow/:userId
 * @desc Follow or unfollow a user
 * @access Private (requires authentication)
 * @headers Authorization: Bearer <token>
 * @params {string} userId - ID of user to follow/unfollow
 */
router.post('/follow/:userId', authenticateToken, toggleFollowUser);

/**
 * @route GET /api/auth/followers
 * @desc Get current user's followers list
 * @access Private (requires authentication)
 * @headers Authorization: Bearer <token>
 */
router.get('/followers', authenticateToken, getUserFollowers);

/**
 * @route GET /api/auth/following
 * @desc Get list of users that current user is following
 * @access Private (requires authentication)
 * @headers Authorization: Bearer <token>
 */
router.get('/following', authenticateToken, getUserFollowing);

module.exports = router;