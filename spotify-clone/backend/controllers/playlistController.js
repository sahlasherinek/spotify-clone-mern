/**
 * Playlist Controller
 * Handles playlist creation, management, and collaboration features
 */

const Playlist = require('../models/Playlist');
const Song = require('../models/Song');
const User = require('../models/User');

/**
 * Create a new playlist
 * POST /api/playlists
 */
const createPlaylist = async (req, res) => {
  try {
    const { name, description, isPublic, isCollaborative, category, tags } = req.body;
    
    // Validate required fields
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Playlist name is required.'
      });
    }
    
    // Create new playlist
    const newPlaylist = new Playlist({
      name: name.trim(),
      description: description ? description.trim() : '',
      owner: req.userId,
      isPublic: isPublic !== undefined ? isPublic : true,
      isCollaborative: isCollaborative || false,
      category: category || 'mixed',
      tags: tags ? tags.split(',').map(tag => tag.trim().toLowerCase()) : []
    });
    
    // Save playlist to database
    await newPlaylist.save();
    
    // Add playlist to user's playlists array
    const user = await User.findById(req.userId);
    user.playlists.push(newPlaylist._id);
    await user.save();
    
    // Populate owner information
    await newPlaylist.populate('owner', 'username firstName lastName profilePicture');
    
    res.status(201).json({
      success: true,
      message: 'Playlist created successfully.',
      data: newPlaylist
    });
    
  } catch (error) {
    console.error('Create playlist error:', error);
    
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
      message: 'Server error during playlist creation.'
    });
  }
};

/**
 * Get all playlists with filtering and pagination
 * GET /api/playlists
 */
const getAllPlaylists = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      category, 
      search, 
      sortBy = 'createdAt', 
      sortOrder = 'desc',
      featured,
      userId 
    } = req.query;
    
    // Build filter object
    const filter = { isPublic: true };
    
    if (category) filter.category = category.toLowerCase();
    if (featured === 'true') filter.isFeatured = true;
    if (userId) filter.owner = userId;
    
    // Handle search query
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    // Get playlists with pagination
    const [playlists, totalPlaylists] = await Promise.all([
      Playlist.find(filter)
        .populate('owner', 'username firstName lastName profilePicture')
        .populate('songs.song', 'title artist duration coverImage')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Playlist.countDocuments(filter)
    ]);
    
    // Calculate pagination info
    const totalPages = Math.ceil(totalPlaylists / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;
    
    res.status(200).json({
      success: true,
      data: {
        playlists,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalPlaylists,
          hasNextPage,
          hasPrevPage,
          limit: parseInt(limit)
        }
      }
    });
    
  } catch (error) {
    console.error('Get all playlists error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching playlists.'
    });
  }
};

/**
 * Get a single playlist by ID
 * GET /api/playlists/:id
 */
const getPlaylistById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const playlist = await Playlist.findById(id)
      .populate('owner', 'username firstName lastName profilePicture')
      .populate('songs.song', 'title artist album duration coverImage uploadedBy')
      .populate('songs.addedBy', 'username firstName lastName')
      .populate('collaborators.user', 'username firstName lastName profilePicture')
      .populate('followers', 'username firstName lastName profilePicture');
    
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found.'
      });
    }
    
    // Check if playlist is public or user has access
    const hasAccess = playlist.isPublic || 
                     playlist.owner._id.toString() === req.userId?.toString() ||
                     playlist.collaborators.some(collab => collab.user._id.toString() === req.userId?.toString());
    
    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. This playlist is private.'
      });
    }
    
    res.status(200).json({
      success: true,
      data: playlist
    });
    
  } catch (error) {
    console.error('Get playlist by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching playlist.'
    });
  }
};

/**
 * Update playlist information
 * PUT /api/playlists/:id
 */
const updatePlaylist = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, isPublic, isCollaborative, category, tags, coverImage } = req.body;
    
    const playlist = await Playlist.findById(id);
    
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found.'
      });
    }
    
    // Check if user can edit
    if (!playlist.canUserEdit(req.userId)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not have permission to edit this playlist.'
      });
    }
    
    // Update allowed fields
    if (name) playlist.name = name.trim();
    if (description !== undefined) playlist.description = description.trim();
    if (isPublic !== undefined) playlist.isPublic = isPublic;
    if (isCollaborative !== undefined) playlist.isCollaborative = isCollaborative;
    if (category) playlist.category = category.toLowerCase();
    if (tags) playlist.tags = tags.split(',').map(tag => tag.trim().toLowerCase());
    if (coverImage) playlist.coverImage = coverImage;
    
    await playlist.save();
    
    res.status(200).json({
      success: true,
      message: 'Playlist updated successfully.',
      data: playlist
    });
    
  } catch (error) {
    console.error('Update playlist error:', error);
    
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
      message: 'Server error while updating playlist.'
    });
  }
};

/**
 * Delete a playlist
 * DELETE /api/playlists/:id
 */
const deletePlaylist = async (req, res) => {
  try {
    const { id } = req.params;
    
    const playlist = await Playlist.findById(id);
    
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found.'
      });
    }
    
    // Only owner can delete playlist
    if (playlist.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only the playlist owner can delete it.'
      });
    }
    
    // Remove playlist from database
    await Playlist.findByIdAndDelete(id);
    
    // Remove playlist from owner's playlists array
    await User.findByIdAndUpdate(req.userId, {
      $pull: { playlists: id }
    });
    
    res.status(200).json({
      success: true,
      message: 'Playlist deleted successfully.'
    });
    
  } catch (error) {
    console.error('Delete playlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting playlist.'
    });
  }
};

/**
 * Add a song to playlist
 * POST /api/playlists/:id/songs
 */
const addSongToPlaylist = async (req, res) => {
  try {
    const { id } = req.params;
    const { songId } = req.body;
    
    if (!songId) {
      return res.status(400).json({
        success: false,
        message: 'Song ID is required.'
      });
    }
    
    // Find playlist and song
    const [playlist, song] = await Promise.all([
      Playlist.findById(id),
      Song.findById(songId)
    ]);
    
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found.'
      });
    }
    
    if (!song) {
      return res.status(404).json({
        success: false,
        message: 'Song not found.'
      });
    }
    
    // Check if user can edit playlist
    if (!playlist.canUserEdit(req.userId)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not have permission to edit this playlist.'
      });
    }
    
    // Check if song is already in playlist
    const existingSong = playlist.songs.find(item => item.song.toString() === songId);
    if (existingSong) {
      return res.status(400).json({
        success: false,
        message: 'Song is already in the playlist.'
      });
    }
    
    // Add song to playlist
    await playlist.addSong(songId, req.userId);
    
    // Populate the new song data
    await playlist.populate('songs.song', 'title artist duration coverImage');
    
    res.status(200).json({
      success: true,
      message: 'Song added to playlist successfully.',
      data: playlist
    });
    
  } catch (error) {
    console.error('Add song to playlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding song to playlist.'
    });
  }
};

/**
 * Remove a song from playlist
 * DELETE /api/playlists/:id/songs/:songId
 */
const removeSongFromPlaylist = async (req, res) => {
  try {
    const { id, songId } = req.params;
    
    const playlist = await Playlist.findById(id);
    
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found.'
      });
    }
    
    // Check if user can edit playlist
    if (!playlist.canUserEdit(req.userId)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not have permission to edit this playlist.'
      });
    }
    
    // Check if song exists in playlist
    const songExists = playlist.songs.find(item => item.song.toString() === songId);
    if (!songExists) {
      return res.status(404).json({
        success: false,
        message: 'Song not found in playlist.'
      });
    }
    
    // Remove song from playlist
    await playlist.removeSong(songId);
    
    res.status(200).json({
      success: true,
      message: 'Song removed from playlist successfully.',
      data: playlist
    });
    
  } catch (error) {
    console.error('Remove song from playlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while removing song from playlist.'
    });
  }
};

/**
 * Follow/Unfollow a playlist
 * POST /api/playlists/:id/follow
 */
const toggleFollowPlaylist = async (req, res) => {
  try {
    const { id } = req.params;
    
    const playlist = await Playlist.findById(id);
    
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found.'
      });
    }
    
    // Check if playlist is public
    if (!playlist.isPublic) {
      return res.status(403).json({
        success: false,
        message: 'Cannot follow private playlists.'
      });
    }
    
    // Check if user is trying to follow their own playlist
    if (playlist.owner.toString() === req.userId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot follow your own playlist.'
      });
    }
    
    // Check if already following
    const isFollowing = playlist.followers.includes(req.userId);
    
    if (isFollowing) {
      // Unfollow
      await playlist.removeFollower(req.userId);
      
      res.status(200).json({
        success: true,
        message: 'Playlist unfollowed successfully.',
        isFollowing: false,
        followCount: playlist.followCount - 1
      });
    } else {
      // Follow
      await playlist.addFollower(req.userId);
      
      res.status(200).json({
        success: true,
        message: 'Playlist followed successfully.',
        isFollowing: true,
        followCount: playlist.followCount + 1
      });
    }
    
  } catch (error) {
    console.error('Toggle follow playlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while processing follow request.'
    });
  }
};

/**
 * Add collaborator to playlist
 * POST /api/playlists/:id/collaborators
 */
const addCollaborator = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, permissions = 'edit' } = req.body;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required.'
      });
    }
    
    // Find playlist and user
    const [playlist, user] = await Promise.all([
      Playlist.findById(id),
      User.findById(userId)
    ]);
    
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found.'
      });
    }
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }
    
    // Only owner can add collaborators
    if (playlist.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only the playlist owner can add collaborators.'
      });
    }
    
    // Check if playlist is collaborative
    if (!playlist.isCollaborative) {
      return res.status(400).json({
        success: false,
        message: 'Playlist must be set as collaborative to add collaborators.'
      });
    }
    
    // Check if user is already a collaborator
    const existingCollaborator = playlist.collaborators.find(
      collab => collab.user.toString() === userId
    );
    
    if (existingCollaborator) {
      return res.status(400).json({
        success: false,
        message: 'User is already a collaborator.'
      });
    }
    
    // Add collaborator
    await playlist.addCollaborator(userId, permissions);
    
    // Populate collaborator data
    await playlist.populate('collaborators.user', 'username firstName lastName profilePicture');
    
    res.status(200).json({
      success: true,
      message: 'Collaborator added successfully.',
      data: playlist
    });
    
  } catch (error) {
    console.error('Add collaborator error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding collaborator.'
    });
  }
};

/**
 * Remove collaborator from playlist
 * DELETE /api/playlists/:id/collaborators/:userId
 */
const removeCollaborator = async (req, res) => {
  try {
    const { id, userId } = req.params;
    
    const playlist = await Playlist.findById(id);
    
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found.'
      });
    }
    
    // Only owner can remove collaborators
    if (playlist.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only the playlist owner can remove collaborators.'
      });
    }
    
    // Check if user is a collaborator
    const collaborator = playlist.collaborators.find(
      collab => collab.user.toString() === userId
    );
    
    if (!collaborator) {
      return res.status(404).json({
        success: false,
        message: 'User is not a collaborator.'
      });
    }
    
    // Remove collaborator
    await playlist.removeCollaborator(userId);
    
    res.status(200).json({
      success: true,
      message: 'Collaborator removed successfully.',
      data: playlist
    });
    
  } catch (error) {
    console.error('Remove collaborator error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while removing collaborator.'
    });
  }
};

/**
 * Get user's playlists
 * GET /api/playlists/user/:userId
 */
const getUserPlaylists = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    // Build filter - show public playlists or user's own playlists
    const filter = {
      owner: userId,
      $or: [
        { isPublic: true },
        { owner: req.userId } // Show private playlists only to owner
      ]
    };
    
    // If not the owner, only show public playlists
    if (userId !== req.userId?.toString()) {
      filter.isPublic = true;
      delete filter.$or;
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get playlists
    const [playlists, totalPlaylists] = await Promise.all([
      Playlist.find(filter)
        .populate('owner', 'username firstName lastName profilePicture')
        .populate('songs.song', 'title artist duration coverImage')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Playlist.countDocuments(filter)
    ]);
    
    // Calculate pagination info
    const totalPages = Math.ceil(totalPlaylists / parseInt(limit));
    
    res.status(200).json({
      success: true,
      data: {
        playlists,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalPlaylists,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1,
          limit: parseInt(limit)
        }
      }
    });
    
  } catch (error) {
    console.error('Get user playlists error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user playlists.'
    });
  }
};

/**
 * Get popular playlists
 * GET /api/playlists/popular
 */
const getPopularPlaylists = async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    
    const popularPlaylists = await Playlist.find({ isPublic: true })
      .populate('owner', 'username firstName lastName profilePicture')
      .populate('songs.song', 'title artist duration coverImage')
      .sort({ followCount: -1, playCount: -1 })
      .limit(parseInt(limit));
    
    res.status(200).json({
      success: true,
      data: popularPlaylists
    });
    
  } catch (error) {
    console.error('Get popular playlists error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching popular playlists.'
    });
  }
};

module.exports = {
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
};