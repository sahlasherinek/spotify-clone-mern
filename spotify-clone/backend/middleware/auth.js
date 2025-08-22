/**
 * Authentication Middleware for JWT Token Verification
 * This middleware protects routes by verifying JWT tokens
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware to authenticate users using JWT tokens
 * Verifies the token and attaches user information to request object
 */
const authenticateToken = async (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    
    // Check if token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }
    
    // Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Find the user by ID from token payload
    const user = await User.findById(decoded.userId).select('-password');
    
    // Check if user exists and is active
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. User not found or inactive.'
      });
    }
    
    // Attach user information to request object
    req.user = user;
    req.userId = user._id;
    
    // Continue to next middleware
    next();
    
  } catch (error) {
    // Handle different types of JWT errors
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token format.'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token has expired. Please login again.'
      });
    }
    
    // Handle other errors
    console.error('Authentication error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during authentication.'
    });
  }
};

/**
 * Middleware to check if user is the owner of a resource
 * Should be used after authenticateToken middleware
 */
const authorizeOwner = (resourceField = 'userId') => {
  return (req, res, next) => {
    try {
      // Get resource owner ID from request parameters or body
      const resourceOwnerId = req.params[resourceField] || req.body[resourceField];
      
      // Check if current user is the owner
      if (req.userId.toString() !== resourceOwnerId.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only access your own resources.'
        });
      }
      
      next();
    } catch (error) {
      console.error('Authorization error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error during authorization.'
      });
    }
  };
};

/**
 * Middleware to check if user has premium subscription
 * Should be used after authenticateToken middleware
 */
const requirePremium = (req, res, next) => {
  try {
    // Check if user has premium subscription
    if (req.user.subscriptionType !== 'premium') {
      return res.status(403).json({
        success: false,
        message: 'Premium subscription required for this feature.'
      });
    }
    
    next();
  } catch (error) {
    console.error('Premium check error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during premium verification.'
    });
  }
};

/**
 * Optional authentication middleware
 * Doesn't block request if no token, but attaches user if valid token provided
 */
const optionalAuth = async (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];
    
    // If no token, continue without authentication
    if (!token) {
      return next();
    }
    
    // Verify the token if provided
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Find the user by ID from token payload
    const user = await User.findById(decoded.userId).select('-password');
    
    // Attach user information if valid
    if (user && user.isActive) {
      req.user = user;
      req.userId = user._id;
    }
    
    next();
    
  } catch (error) {
    // Continue without authentication if token is invalid
    next();
  }
};

/**
 * Middleware to validate playlist ownership or collaboration permissions
 * Should be used after authenticateToken middleware
 */
const validatePlaylistAccess = (accessType = 'view') => {
  return async (req, res, next) => {
    try {
      const Playlist = require('../models/Playlist');
      const playlistId = req.params.playlistId || req.params.id;
      
      // Find the playlist
      const playlist = await Playlist.findById(playlistId);
      
      if (!playlist) {
        return res.status(404).json({
          success: false,
          message: 'Playlist not found.'
        });
      }
      
      // Check if playlist is public and user only needs view access
      if (accessType === 'view' && playlist.isPublic) {
        req.playlist = playlist;
        return next();
      }
      
      // Check if user is the owner
      if (playlist.owner.toString() === req.userId.toString()) {
        req.playlist = playlist;
        return next();
      }
      
      // Check if user is a collaborator with required permissions
      const collaborator = playlist.collaborators.find(
        collab => collab.user.toString() === req.userId.toString()
      );
      
      if (collaborator) {
        // For edit access, check if user has edit permissions
        if (accessType === 'edit' && collaborator.permissions !== 'edit') {
          return res.status(403).json({
            success: false,
            message: 'You do not have edit permissions for this playlist.'
          });
        }
        
        req.playlist = playlist;
        return next();
      }
      
      // Access denied
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not have permission to access this playlist.'
      });
      
    } catch (error) {
      console.error('Playlist access validation error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error during playlist access validation.'
      });
    }
  };
};

module.exports = {
  authenticateToken,
  authorizeOwner,
  requirePremium,
  optionalAuth,
  validatePlaylistAccess
};