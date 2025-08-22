/**
 * Authentication Controller
 * Handles user registration, login, logout, and profile management
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const validator = require('validator');

/**
 * Generate JWT token for user authentication
 * @param {string} userId - User ID to include in token
 * @returns {string} - JWT token
 */
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: '7d' } // Token expires in 7 days
  );
};

/**
 * Register a new user
 * POST /api/auth/register
 */
const registerUser = async (req, res) => {
  try {
    const { username, email, password, firstName, lastName, favoriteGenres } = req.body;
    
    // Validate required fields
    if (!username || !email || !password || !firstName || !lastName) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be provided.'
      });
    }
    
    // Validate email format
    if (!validator.isEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }
    
    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }
    
    // Check if user already exists with email or username
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });
    
    if (existingUser) {
      const field = existingUser.email === email ? 'email' : 'username';
      return res.status(400).json({
        success: false,
        message: `User with this ${field} already exists.`
      });
    }
    
    // Create new user
    const newUser = new User({
      username: username.toLowerCase().trim(),
      email: email.toLowerCase().trim(),
      password,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      favoriteGenres: favoriteGenres || []
    });
    
    // Save user to database
    await newUser.save();
    
    // Generate token
    const token = generateToken(newUser._id);
    
    // Remove password from response
    const userResponse = newUser.toObject();
    delete userResponse.password;
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      data: {
        user: userResponse,
        token
      }
    });
    
  } catch (error) {
    console.error('Registration error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error during registration.'
    });
  }
};

/**
 * Login user
 * POST /api/auth/login
 */
const loginUser = async (req, res) => {
  try {
    const { emailOrUsername, password } = req.body;
    
    // Validate required fields
    if (!emailOrUsername || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email/username and password are required.'
      });
    }
    
    // Find user by email or username
    const user = await User.findOne({
      $or: [
        { email: emailOrUsername.toLowerCase() },
        { username: emailOrUsername.toLowerCase() }
      ]
    }).select('+password'); // Include password field
    
    // Check if user exists
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.'
      });
    }
    
    // Check if user account is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated. Please contact support.'
      });
    }
    
    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.'
      });
    }
    
    // Generate token
    const token = generateToken(user._id);
    
    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;
    
    res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        user: userResponse,
        token
      }
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login.'
    });
  }
};

/**
 * Get current user profile
 * GET /api/auth/profile
 */
const getUserProfile = async (req, res) => {
  try {
    // User is already attached to req by auth middleware
    const user = await User.findById(req.userId)
      .populate('playlists', 'name coverImage songCount')
      .populate('likedSongs', 'title artist coverImage duration')
      .populate('recentlyPlayed.song', 'title artist coverImage duration');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }
    
    res.status(200).json({
      success: true,
      data: user
    });
    
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching profile.'
    });
  }
};

/**
 * Update user profile
 * PUT /api/auth/profile
 */
const updateUserProfile = async (req, res) => {
  try {
    const { firstName, lastName, favoriteGenres, profilePicture } = req.body;
    
    // Find and update user
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }
    
    // Update allowed fields
    if (firstName) user.firstName = firstName.trim();
    if (lastName) user.lastName = lastName.trim();
    if (favoriteGenres) user.favoriteGenres = favoriteGenres;
    if (profilePicture) user.profilePicture = profilePicture;
    
    // Save updated user
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: user
    });
    
  } catch (error) {
    console.error('Update profile error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error while updating profile.'
    });
  }
};

/**
 * Change user password
 * PUT /api/auth/change-password
 */
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    // Validate required fields
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required.'
      });
    }
    
    // Validate new password strength
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.'
      });
    }
    
    // Find user with password field
    const user = await User.findById(req.userId).select('+password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }
    
    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect.'
      });
    }
    
    // Update password
    user.password = newPassword;
    await user.save();
    
    res.status(200).json({
      success: true,
      message: 'Password changed successfully.'
    });
    
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while changing password.'
    });
  }
};

/**
 * Follow/Unfollow a user
 * POST /api/auth/follow/:userId
 */
const toggleFollowUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.userId;
    
    // Check if trying to follow themselves
    if (userId === currentUserId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot follow yourself.'
      });
    }
    
    // Find both users
    const [currentUser, targetUser] = await Promise.all([
      User.findById(currentUserId),
      User.findById(userId)
    ]);
    
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }
    
    // Check if already following
    const isFollowing = currentUser.following.includes(userId);
    
    if (isFollowing) {
      // Unfollow
      currentUser.following.pull(userId);
      targetUser.followers.pull(currentUserId);
      
      await Promise.all([currentUser.save(), targetUser.save()]);
      
      res.status(200).json({
        success: true,
        message: 'User unfollowed successfully.',
        isFollowing: false
      });
    } else {
      // Follow
      currentUser.following.push(userId);
      targetUser.followers.push(currentUserId);
      
      await Promise.all([currentUser.save(), targetUser.save()]);
      
      res.status(200).json({
        success: true,
        message: 'User followed successfully.',
        isFollowing: true
      });
    }
    
  } catch (error) {
    console.error('Follow/unfollow error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while processing follow request.'
    });
  }
};

/**
 * Get user's followers
 * GET /api/auth/followers
 */
const getUserFollowers = async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .populate('followers', 'username firstName lastName profilePicture')
      .select('followers');
    
    res.status(200).json({
      success: true,
      data: user.followers
    });
    
  } catch (error) {
    console.error('Get followers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching followers.'
    });
  }
};

/**
 * Get users that current user is following
 * GET /api/auth/following
 */
const getUserFollowing = async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .populate('following', 'username firstName lastName profilePicture')
      .select('following');
    
    res.status(200).json({
      success: true,
      data: user.following
    });
    
  } catch (error) {
    console.error('Get following error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching following list.'
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  changePassword,
  toggleFollowUser,
  getUserFollowers,
  getUserFollowing
};