/**
 * Playlist Model for MongoDB
 * Defines the playlist schema with songs, metadata, and user permissions
 */

const mongoose = require('mongoose');

// Define the Playlist schema
const playlistSchema = new mongoose.Schema({
  // Basic playlist information
  name: {
    type: String,
    required: [true, 'Playlist name is required'],
    trim: true,
    maxlength: [100, 'Playlist name cannot exceed 100 characters']
  },
  
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Playlist description cannot exceed 500 characters'],
    default: ''
  },
  
  // Playlist owner
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Playlist owner is required']
  },
  
  // Songs in the playlist (ordered array)
  songs: [{
    song: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Song',
      required: true
    },
    addedAt: {
      type: Date,
      default: Date.now
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  
  // Playlist cover image
  coverImage: {
    type: String,
    default: '' // URL to cover image
  },
  
  // Playlist visibility and sharing settings
  isPublic: {
    type: Boolean,
    default: true
  },
  
  isCollaborative: {
    type: Boolean,
    default: false
  },
  
  // Users who can collaborate on this playlist
  collaborators: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    permissions: {
      type: String,
      enum: ['edit', 'view'],
      default: 'edit'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Users who follow this playlist
  followers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  // Playlist statistics
  followCount: {
    type: Number,
    default: 0,
    min: [0, 'Follow count cannot be negative']
  },
  
  playCount: {
    type: Number,
    default: 0,
    min: [0, 'Play count cannot be negative']
  },
  
  // Playlist category/genre
  category: {
    type: String,
    enum: ['pop', 'rock', 'hip-hop', 'jazz', 'classical', 'electronic', 'country', 'reggae', 'blues', 'folk', 'mixed'],
    default: 'mixed'
  },
  
  // Playlist tags for better searchability
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  
  // Featured playlist (for homepage)
  isFeatured: {
    type: Boolean,
    default: false
  },
  
  // Last activity timestamp
  lastModified: {
    type: Date,
    default: Date.now
  }
}, {
  // Add timestamps for createdAt and updatedAt
  timestamps: true
});

/**
 * Add a song to the playlist
 * @param {string} songId - ID of the song to add
 * @param {string} userId - ID of the user adding the song
 */
playlistSchema.methods.addSong = function(songId, userId) {
  // Check if song already exists in playlist
  const existingSong = this.songs.find(item => item.song.toString() === songId.toString());
  
  if (!existingSong) {
    this.songs.push({
      song: songId,
      addedBy: userId,
      addedAt: new Date()
    });
    this.lastModified = new Date();
  }
  
  return this.save();
};

/**
 * Remove a song from the playlist
 * @param {string} songId - ID of the song to remove
 */
playlistSchema.methods.removeSong = function(songId) {
  this.songs = this.songs.filter(item => item.song.toString() !== songId.toString());
  this.lastModified = new Date();
  return this.save();
};

/**
 * Add a follower to the playlist
 * @param {string} userId - ID of the user following the playlist
 */
playlistSchema.methods.addFollower = function(userId) {
  if (!this.followers.includes(userId)) {
    this.followers.push(userId);
    this.followCount += 1;
  }
  return this.save();
};

/**
 * Remove a follower from the playlist
 * @param {string} userId - ID of the user unfollowing the playlist
 */
playlistSchema.methods.removeFollower = function(userId) {
  const index = this.followers.indexOf(userId);
  if (index > -1) {
    this.followers.splice(index, 1);
    this.followCount = Math.max(0, this.followCount - 1);
  }
  return this.save();
};

/**
 * Add a collaborator to the playlist
 * @param {string} userId - ID of the user to add as collaborator
 * @param {string} permissions - Permissions level ('edit' or 'view')
 */
playlistSchema.methods.addCollaborator = function(userId, permissions = 'edit') {
  // Check if user is already a collaborator
  const existingCollaborator = this.collaborators.find(
    collab => collab.user.toString() === userId.toString()
  );
  
  if (!existingCollaborator) {
    this.collaborators.push({
      user: userId,
      permissions: permissions,
      addedAt: new Date()
    });
    this.lastModified = new Date();
  }
  
  return this.save();
};

/**
 * Remove a collaborator from the playlist
 * @param {string} userId - ID of the user to remove as collaborator
 */
playlistSchema.methods.removeCollaborator = function(userId) {
  this.collaborators = this.collaborators.filter(
    collab => collab.user.toString() !== userId.toString()
  );
  this.lastModified = new Date();
  return this.save();
};

/**
 * Increment play count when playlist is played
 */
playlistSchema.methods.incrementPlayCount = function() {
  this.playCount += 1;
  return this.save();
};

/**
 * Calculate total duration of all songs in playlist
 * @returns {Promise<number>} - Total duration in seconds
 */
playlistSchema.methods.getTotalDuration = async function() {
  await this.populate('songs.song');
  return this.songs.reduce((total, item) => {
    return total + (item.song.duration || 0);
  }, 0);
};

/**
 * Get total number of songs in playlist
 * @returns {number} - Number of songs
 */
playlistSchema.virtual('songCount').get(function() {
  return this.songs.length;
});

/**
 * Check if user can edit this playlist
 * @param {string} userId - ID of the user to check
 * @returns {boolean} - True if user can edit
 */
playlistSchema.methods.canUserEdit = function(userId) {
  // Owner can always edit
  if (this.owner.toString() === userId.toString()) {
    return true;
  }
  
  // Check if user is a collaborator with edit permissions
  const collaborator = this.collaborators.find(
    collab => collab.user.toString() === userId.toString()
  );
  
  return collaborator && collaborator.permissions === 'edit';
};

/**
 * Check if user is following this playlist
 * @param {string} userId - ID of the user to check
 * @returns {boolean} - True if user is following
 */
playlistSchema.methods.isFollowedBy = function(userId) {
  return this.followers.includes(userId);
};

// Update lastModified when songs array is modified
playlistSchema.pre('save', function(next) {
  if (this.isModified('songs')) {
    this.lastModified = new Date();
  }
  next();
});

// Ensure virtual fields are included when converting to JSON
playlistSchema.set('toJSON', { virtuals: true });
playlistSchema.set('toObject', { virtuals: true });

// Create indexes for better query performance
playlistSchema.index({ name: 'text', description: 'text' }); // Text search
playlistSchema.index({ owner: 1 });
playlistSchema.index({ isPublic: 1 });
playlistSchema.index({ isFeatured: 1 });
playlistSchema.index({ category: 1 });
playlistSchema.index({ followCount: -1 }); // For popular playlists
playlistSchema.index({ createdAt: -1 }); // For recent playlists
playlistSchema.index({ 'collaborators.user': 1 });
playlistSchema.index({ followers: 1 });

// Export the Playlist model
module.exports = mongoose.model('Playlist', playlistSchema);