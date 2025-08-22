/**
 * Song Controller
 * Handles song upload, retrieval, streaming, and management
 */

const Song = require('../models/Song');
const User = require('../models/User');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;

/**
 * Configure multer for song file uploads
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // Upload to uploads directory
  },
  filename: (req, file, cb) => {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter for audio files only
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/mp3', 'audio/m4a'];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only audio files (MP3, WAV, M4A) are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: process.env.MAX_FILE_SIZE || 10 * 1024 * 1024, // 10MB default
  },
  fileFilter: fileFilter
});

/**
 * Upload a new song
 * POST /api/songs/upload
 */
const uploadSong = async (req, res) => {
  try {
    const { title, artist, album, genre, duration, releaseYear, lyrics, language, isExplicit, tags } = req.body;
    
    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No audio file provided.'
      });
    }
    
    // Validate required fields
    if (!title || !artist || !genre || !duration) {
      // Delete uploaded file if validation fails
      await fs.unlink(req.file.path).catch(console.error);
      
      return res.status(400).json({
        success: false,
        message: 'Title, artist, genre, and duration are required.'
      });
    }
    
    // Validate duration
    const durationNum = parseInt(duration);
    if (isNaN(durationNum) || durationNum <= 0) {
      await fs.unlink(req.file.path).catch(console.error);
      
      return res.status(400).json({
        success: false,
        message: 'Duration must be a positive number in seconds.'
      });
    }
    
    // Get file format from mimetype
    const formatMap = {
      'audio/mpeg': 'mp3',
      'audio/mp3': 'mp3',
      'audio/wav': 'wav',
      'audio/m4a': 'm4a'
    };
    
    const format = formatMap[req.file.mimetype] || 'mp3';
    
    // Create new song document
    const newSong = new Song({
      title: title.trim(),
      artist: artist.trim(),
      album: album ? album.trim() : 'Unknown Album',
      genre: genre.toLowerCase(),
      duration: durationNum,
      fileName: req.file.filename,
      filePath: req.file.path,
      fileSize: req.file.size,
      format: format,
      releaseYear: releaseYear ? parseInt(releaseYear) : new Date().getFullYear(),
      lyrics: lyrics || '',
      language: language || 'English',
      isExplicit: isExplicit === 'true',
      tags: tags ? tags.split(',').map(tag => tag.trim().toLowerCase()) : [],
      uploadedBy: req.userId
    });
    
    // Save song to database
    await newSong.save();
    
    // Populate uploader information
    await newSong.populate('uploadedBy', 'username firstName lastName');
    
    res.status(201).json({
      success: true,
      message: 'Song uploaded successfully.',
      data: newSong
    });
    
  } catch (error) {
    console.error('Upload song error:', error);
    
    // Delete uploaded file if error occurs
    if (req.file) {
      await fs.unlink(req.file.path).catch(console.error);
    }
    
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
      message: 'Server error during song upload.'
    });
  }
};

/**
 * Get all songs with filtering and pagination
 * GET /api/songs
 */
const getAllSongs = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      genre, 
      artist, 
      search, 
      sortBy = 'createdAt', 
      sortOrder = 'desc',
      featured,
      userId 
    } = req.query;
    
    // Build filter object
    const filter = { isPublic: true };
    
    if (genre) filter.genre = genre.toLowerCase();
    if (artist) filter.artist = new RegExp(artist, 'i');
    if (featured === 'true') filter.isFeatured = true;
    if (userId) filter.uploadedBy = userId;
    
    // Handle search query
    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { artist: new RegExp(search, 'i') },
        { album: new RegExp(search, 'i') },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    // Get songs with pagination
    const [songs, totalSongs] = await Promise.all([
      Song.find(filter)
        .populate('uploadedBy', 'username firstName lastName profilePicture')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Song.countDocuments(filter)
    ]);
    
    // Calculate pagination info
    const totalPages = Math.ceil(totalSongs / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;
    
    res.status(200).json({
      success: true,
      data: {
        songs,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalSongs,
          hasNextPage,
          hasPrevPage,
          limit: parseInt(limit)
        }
      }
    });
    
  } catch (error) {
    console.error('Get all songs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching songs.'
    });
  }
};

/**
 * Get a single song by ID
 * GET /api/songs/:id
 */
const getSongById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const song = await Song.findById(id)
      .populate('uploadedBy', 'username firstName lastName profilePicture')
      .populate('likedBy', 'username firstName lastName');
    
    if (!song) {
      return res.status(404).json({
        success: false,
        message: 'Song not found.'
      });
    }
    
    // Check if song is public or user is the owner
    if (!song.isPublic && song.uploadedBy._id.toString() !== req.userId?.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. This song is private.'
      });
    }
    
    res.status(200).json({
      success: true,
      data: song
    });
    
  } catch (error) {
    console.error('Get song by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching song.'
    });
  }
};

/**
 * Stream a song file
 * GET /api/songs/:id/stream
 */
const streamSong = async (req, res) => {
  try {
    const { id } = req.params;
    
    const song = await Song.findById(id);
    
    if (!song) {
      return res.status(404).json({
        success: false,
        message: 'Song not found.'
      });
    }
    
    // Check if song is public or user is the owner
    if (!song.isPublic && song.uploadedBy.toString() !== req.userId?.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. This song is private.'
      });
    }
    
    // Check if file exists
    try {
      await fs.access(song.filePath);
    } catch (error) {
      return res.status(404).json({
        success: false,
        message: 'Song file not found.'
      });
    }
    
    // Increment play count
    await song.incrementPlayCount();
    
    // Add to user's recently played if authenticated
    if (req.userId) {
      const user = await User.findById(req.userId);
      if (user) {
        // Remove if already in recently played
        user.recentlyPlayed = user.recentlyPlayed.filter(
          item => item.song.toString() !== id
        );
        
        // Add to beginning of array
        user.recentlyPlayed.unshift({
          song: id,
          playedAt: new Date()
        });
        
        // Keep only last 50 recently played songs
        if (user.recentlyPlayed.length > 50) {
          user.recentlyPlayed = user.recentlyPlayed.slice(0, 50);
        }
        
        await user.save();
      }
    }
    
    // Set appropriate headers for audio streaming
    res.set({
      'Content-Type': `audio/${song.format}`,
      'Content-Length': song.fileSize,
      'Accept-Ranges': 'bytes'
    });
    
    // Handle range requests for audio seeking
    const range = req.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : song.fileSize - 1;
      const chunkSize = (end - start) + 1;
      
      res.status(206);
      res.set({
        'Content-Range': `bytes ${start}-${end}/${song.fileSize}`,
        'Content-Length': chunkSize
      });
      
      // Stream file chunk
      const fs = require('fs');
      const stream = fs.createReadStream(song.filePath, { start, end });
      stream.pipe(res);
    } else {
      // Stream entire file
      const fs = require('fs');
      const stream = fs.createReadStream(song.filePath);
      stream.pipe(res);
    }
    
  } catch (error) {
    console.error('Stream song error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while streaming song.'
    });
  }
};

/**
 * Like/Unlike a song
 * POST /api/songs/:id/like
 */
const toggleLikeSong = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [song, user] = await Promise.all([
      Song.findById(id),
      User.findById(req.userId)
    ]);
    
    if (!song) {
      return res.status(404).json({
        success: false,
        message: 'Song not found.'
      });
    }
    
    // Check if user already liked the song
    const isLiked = song.likedBy.includes(req.userId);
    
    if (isLiked) {
      // Unlike song
      await song.removeLike(req.userId);
      user.likedSongs.pull(id);
      
      await user.save();
      
      res.status(200).json({
        success: true,
        message: 'Song unliked successfully.',
        isLiked: false,
        likeCount: song.likeCount - 1
      });
    } else {
      // Like song
      await song.addLike(req.userId);
      user.likedSongs.push(id);
      
      await user.save();
      
      res.status(200).json({
        success: true,
        message: 'Song liked successfully.',
        isLiked: true,
        likeCount: song.likeCount + 1
      });
    }
    
  } catch (error) {
    console.error('Toggle like song error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while processing like request.'
    });
  }
};

/**
 * Update song information
 * PUT /api/songs/:id
 */
const updateSong = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, artist, album, genre, releaseYear, lyrics, language, isExplicit, tags, isPublic } = req.body;
    
    const song = await Song.findById(id);
    
    if (!song) {
      return res.status(404).json({
        success: false,
        message: 'Song not found.'
      });
    }
    
    // Check if user is the owner
    if (song.uploadedBy.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only update your own songs.'
      });
    }
    
    // Update allowed fields
    if (title) song.title = title.trim();
    if (artist) song.artist = artist.trim();
    if (album) song.album = album.trim();
    if (genre) song.genre = genre.toLowerCase();
    if (releaseYear) song.releaseYear = parseInt(releaseYear);
    if (lyrics !== undefined) song.lyrics = lyrics;
    if (language) song.language = language;
    if (isExplicit !== undefined) song.isExplicit = isExplicit;
    if (tags) song.tags = tags.split(',').map(tag => tag.trim().toLowerCase());
    if (isPublic !== undefined) song.isPublic = isPublic;
    
    await song.save();
    
    res.status(200).json({
      success: true,
      message: 'Song updated successfully.',
      data: song
    });
    
  } catch (error) {
    console.error('Update song error:', error);
    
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
      message: 'Server error while updating song.'
    });
  }
};

/**
 * Delete a song
 * DELETE /api/songs/:id
 */
const deleteSong = async (req, res) => {
  try {
    const { id } = req.params;
    
    const song = await Song.findById(id);
    
    if (!song) {
      return res.status(404).json({
        success: false,
        message: 'Song not found.'
      });
    }
    
    // Check if user is the owner
    if (song.uploadedBy.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own songs.'
      });
    }
    
    // Delete file from filesystem
    try {
      await fs.unlink(song.filePath);
    } catch (error) {
      console.warn('Could not delete song file:', error.message);
    }
    
    // Remove song from database
    await Song.findByIdAndDelete(id);
    
    // Remove song from all users' liked songs and recently played
    await User.updateMany(
      { $or: [{ likedSongs: id }, { 'recentlyPlayed.song': id }] },
      { 
        $pull: { 
          likedSongs: id,
          recentlyPlayed: { song: id }
        }
      }
    );
    
    // Remove song from all playlists
    const Playlist = require('../models/Playlist');
    await Playlist.updateMany(
      { 'songs.song': id },
      { $pull: { songs: { song: id } } }
    );
    
    res.status(200).json({
      success: true,
      message: 'Song deleted successfully.'
    });
    
  } catch (error) {
    console.error('Delete song error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting song.'
    });
  }
};

/**
 * Get popular songs
 * GET /api/songs/popular
 */
const getPopularSongs = async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    
    const popularSongs = await Song.find({ isPublic: true })
      .populate('uploadedBy', 'username firstName lastName profilePicture')
      .sort({ playCount: -1, likeCount: -1 })
      .limit(parseInt(limit));
    
    res.status(200).json({
      success: true,
      data: popularSongs
    });
    
  } catch (error) {
    console.error('Get popular songs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching popular songs.'
    });
  }
};

/**
 * Get recent songs
 * GET /api/songs/recent
 */
const getRecentSongs = async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    
    const recentSongs = await Song.find({ isPublic: true })
      .populate('uploadedBy', 'username firstName lastName profilePicture')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    
    res.status(200).json({
      success: true,
      data: recentSongs
    });
    
  } catch (error) {
    console.error('Get recent songs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching recent songs.'
    });
  }
};

module.exports = {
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
};