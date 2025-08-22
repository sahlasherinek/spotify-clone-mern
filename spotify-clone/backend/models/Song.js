/**
 * Song Model for MongoDB
 * Defines the song schema with metadata, file information, and user interactions
 */

const mongoose = require('mongoose');

// Define the Song schema
const songSchema = new mongoose.Schema({
  // Basic song information
  title: {
    type: String,
    required: [true, 'Song title is required'],
    trim: true,
    maxlength: [100, 'Song title cannot exceed 100 characters']
  },
  
  artist: {
    type: String,
    required: [true, 'Artist name is required'],
    trim: true,
    maxlength: [100, 'Artist name cannot exceed 100 characters']
  },
  
  album: {
    type: String,
    trim: true,
    maxlength: [100, 'Album name cannot exceed 100 characters'],
    default: 'Unknown Album'
  },
  
  // Song categorization
  genre: {
    type: String,
    required: [true, 'Genre is required'],
    enum: ['pop', 'rock', 'hip-hop', 'jazz', 'classical', 'electronic', 'country', 'reggae', 'blues', 'folk'],
    lowercase: true
  },
  
  // Song duration in seconds
  duration: {
    type: Number,
    required: [true, 'Song duration is required'],
    min: [1, 'Duration must be at least 1 second'],
    max: [7200, 'Duration cannot exceed 2 hours'] // 2 hours max
  },
  
  // File information
  fileName: {
    type: String,
    required: [true, 'File name is required']
  },
  
  filePath: {
    type: String,
    required: [true, 'File path is required']
  },
  
  fileSize: {
    type: Number,
    required: [true, 'File size is required'],
    min: [1, 'File size must be greater than 0']
  },
  
  // Audio format (mp3, wav, etc.)
  format: {
    type: String,
    required: [true, 'Audio format is required'],
    enum: ['mp3', 'wav', 'flac', 'm4a'],
    lowercase: true
  },
  
  // Song artwork/cover image
  coverImage: {
    type: String,
    default: '' // URL to cover image
  },
  
  // Release information
  releaseYear: {
    type: Number,
    min: [1900, 'Release year cannot be before 1900'],
    max: [new Date().getFullYear() + 1, 'Release year cannot be in the future'],
    default: new Date().getFullYear()
  },
  
  // User who uploaded the song
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Uploader information is required']
  },
  
  // Song statistics
  playCount: {
    type: Number,
    default: 0,
    min: [0, 'Play count cannot be negative']
  },
  
  likeCount: {
    type: Number,
    default: 0,
    min: [0, 'Like count cannot be negative']
  },
  
  // Users who liked this song
  likedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  // Song visibility settings
  isPublic: {
    type: Boolean,
    default: true
  },
  
  // Featured song (for homepage)
  isFeatured: {
    type: Boolean,
    default: false
  },
  
  // Song tags for better searchability
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  
  // Lyrics (optional)
  lyrics: {
    type: String,
    default: ''
  },
  
  // Language of the song
  language: {
    type: String,
    default: 'English'
  },
  
  // Explicit content flag
  isExplicit: {
    type: Boolean,
    default: false
  }
}, {
  // Add timestamps for createdAt and updatedAt
  timestamps: true
});

/**
 * Increment play count when song is played
 */
songSchema.methods.incrementPlayCount = function() {
  this.playCount += 1;
  return this.save();
};

/**
 * Add user to liked by array and increment like count
 * @param {string} userId - ID of the user liking the song
 */
songSchema.methods.addLike = function(userId) {
  if (!this.likedBy.includes(userId)) {
    this.likedBy.push(userId);
    this.likeCount += 1;
  }
  return this.save();
};

/**
 * Remove user from liked by array and decrement like count
 * @param {string} userId - ID of the user unliking the song
 */
songSchema.methods.removeLike = function(userId) {
  const index = this.likedBy.indexOf(userId);
  if (index > -1) {
    this.likedBy.splice(index, 1);
    this.likeCount = Math.max(0, this.likeCount - 1);
  }
  return this.save();
};

/**
 * Format duration from seconds to mm:ss format
 * @returns {string} - Formatted duration
 */
songSchema.virtual('formattedDuration').get(function() {
  const minutes = Math.floor(this.duration / 60);
  const seconds = this.duration % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
});

/**
 * Get file size in MB
 * @returns {string} - File size in MB
 */
songSchema.virtual('fileSizeMB').get(function() {
  return (this.fileSize / (1024 * 1024)).toFixed(2);
});

/**
 * Check if song is liked by a specific user
 * @param {string} userId - ID of the user to check
 * @returns {boolean} - True if user liked the song
 */
songSchema.methods.isLikedBy = function(userId) {
  return this.likedBy.includes(userId);
};

// Ensure virtual fields are included when converting to JSON
songSchema.set('toJSON', { virtuals: true });
songSchema.set('toObject', { virtuals: true });

// Create indexes for better query performance
songSchema.index({ title: 'text', artist: 'text', album: 'text' }); // Text search
songSchema.index({ genre: 1 });
songSchema.index({ artist: 1 });
songSchema.index({ playCount: -1 }); // For popular songs
songSchema.index({ createdAt: -1 }); // For recent songs
songSchema.index({ uploadedBy: 1 });
songSchema.index({ isFeatured: 1 });
songSchema.index({ isPublic: 1 });

// Export the Song model
module.exports = mongoose.model('Song', songSchema);