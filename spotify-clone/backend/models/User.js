/**
 * User Model for MongoDB
 * Defines the user schema with authentication fields and user preferences
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const validator = require('validator');

// Define the User schema
const userSchema = new mongoose.Schema({
  // Basic user information
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters long'],
    maxlength: [30, 'Username cannot exceed 30 characters']
  },
  
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    validate: [validator.isEmail, 'Please provide a valid email']
  },
  
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long'],
    select: false // Don't include password in queries by default
  },
  
  // User profile information
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  
  profilePicture: {
    type: String,
    default: '' // URL to profile picture
  },
  
  // Music preferences and stats
  favoriteGenres: [{
    type: String,
    enum: ['pop', 'rock', 'hip-hop', 'jazz', 'classical', 'electronic', 'country', 'reggae', 'blues', 'folk']
  }],
  
  // User playlists (references to Playlist model)
  playlists: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Playlist'
  }],
  
  // Liked songs (references to Song model)
  likedSongs: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Song'
  }],
  
  // Recently played songs with timestamps
  recentlyPlayed: [{
    song: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Song'
    },
    playedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // User subscription info (for premium features)
  subscriptionType: {
    type: String,
    enum: ['free', 'premium'],
    default: 'free'
  },
  
  // Account status
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Additional features
  followers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  following: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  // Add timestamps for createdAt and updatedAt
  timestamps: true
});

/**
 * Hash password before saving to database
 * This middleware runs before saving a user document
 */
userSchema.pre('save', async function(next) {
  // Only hash password if it has been modified or is new
  if (!this.isModified('password')) return next();
  
  try {
    // Hash password with salt rounds of 12
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

/**
 * Compare password method for login authentication
 * @param {string} candidatePassword - Password to compare
 * @returns {boolean} - True if passwords match
 */
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

/**
 * Get user's full name
 * @returns {string} - Full name of the user
 */
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

/**
 * Get user's playlist count
 * @returns {number} - Number of playlists
 */
userSchema.virtual('playlistCount').get(function() {
  return this.playlists.length;
});

/**
 * Get user's liked songs count
 * @returns {number} - Number of liked songs
 */
userSchema.virtual('likedSongsCount').get(function() {
  return this.likedSongs.length;
});

// Ensure virtual fields are included when converting to JSON
userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

// Create indexes for better query performance
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
userSchema.index({ 'recentlyPlayed.playedAt': -1 });

// Export the User model
module.exports = mongoose.model('User', userSchema);