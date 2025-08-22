/**
 * API utility functions for making HTTP requests to the backend
 * Centralized API configuration with axios
 */

import axios from 'axios';
import toast from 'react-hot-toast';

// API base URL - adjust this based on your backend server
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance with default configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage
    const token = localStorage.getItem('token');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors globally
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle different types of errors
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      switch (status) {
        case 401:
          // Unauthorized - remove token and redirect to login
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          if (window.location.pathname !== '/login') {
            toast.error('Session expired. Please login again.');
            window.location.href = '/login';
          }
          break;
          
        case 403:
          toast.error(data.message || 'Access forbidden');
          break;
          
        case 404:
          toast.error(data.message || 'Resource not found');
          break;
          
        case 429:
          toast.error('Too many requests. Please try again later.');
          break;
          
        case 500:
          toast.error('Server error. Please try again later.');
          break;
          
        default:
          toast.error(data.message || 'An error occurred');
      }
    } else if (error.request) {
      // Network error
      toast.error('Network error. Please check your connection.');
    } else {
      // Other error
      toast.error('An unexpected error occurred.');
    }
    
    return Promise.reject(error);
  }
);

// Authentication API calls
export const authAPI = {
  // Register new user
  register: (userData) => api.post('/auth/register', userData),
  
  // Login user
  login: (credentials) => api.post('/auth/login', credentials),
  
  // Get user profile
  getProfile: () => api.get('/auth/profile'),
  
  // Update user profile
  updateProfile: (userData) => api.put('/auth/profile', userData),
  
  // Change password
  changePassword: (passwordData) => api.put('/auth/change-password', passwordData),
  
  // Follow/unfollow user
  toggleFollow: (userId) => api.post(`/auth/follow/${userId}`),
  
  // Get followers
  getFollowers: () => api.get('/auth/followers'),
  
  // Get following
  getFollowing: () => api.get('/auth/following'),
};

// Songs API calls
export const songsAPI = {
  // Get all songs with filters
  getAllSongs: (params = {}) => api.get('/songs', { params }),
  
  // Get song by ID
  getSongById: (id) => api.get(`/songs/${id}`),
  
  // Upload new song
  uploadSong: (formData) => api.post('/songs/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    timeout: 60000, // 60 seconds for file upload
  }),
  
  // Update song
  updateSong: (id, songData) => api.put(`/songs/${id}`, songData),
  
  // Delete song
  deleteSong: (id) => api.delete(`/songs/${id}`),
  
  // Like/unlike song
  toggleLike: (id) => api.post(`/songs/${id}/like`),
  
  // Get popular songs
  getPopularSongs: (limit = 20) => api.get('/songs/popular', { params: { limit } }),
  
  // Get recent songs
  getRecentSongs: (limit = 20) => api.get('/songs/recent', { params: { limit } }),
  
  // Get song stream URL
  getStreamUrl: (id) => `${API_BASE_URL}/songs/${id}/stream`,
};

// Playlists API calls
export const playlistsAPI = {
  // Get all playlists with filters
  getAllPlaylists: (params = {}) => api.get('/playlists', { params }),
  
  // Get playlist by ID
  getPlaylistById: (id) => api.get(`/playlists/${id}`),
  
  // Create new playlist
  createPlaylist: (playlistData) => api.post('/playlists', playlistData),
  
  // Update playlist
  updatePlaylist: (id, playlistData) => api.put(`/playlists/${id}`, playlistData),
  
  // Delete playlist
  deletePlaylist: (id) => api.delete(`/playlists/${id}`),
  
  // Add song to playlist
  addSongToPlaylist: (id, songId) => api.post(`/playlists/${id}/songs`, { songId }),
  
  // Remove song from playlist
  removeSongFromPlaylist: (id, songId) => api.delete(`/playlists/${id}/songs/${songId}`),
  
  // Follow/unfollow playlist
  toggleFollow: (id) => api.post(`/playlists/${id}/follow`),
  
  // Add collaborator
  addCollaborator: (id, userData) => api.post(`/playlists/${id}/collaborators`, userData),
  
  // Remove collaborator
  removeCollaborator: (id, userId) => api.delete(`/playlists/${id}/collaborators/${userId}`),
  
  // Get user playlists
  getUserPlaylists: (userId, params = {}) => api.get(`/playlists/user/${userId}`, { params }),
  
  // Get popular playlists
  getPopularPlaylists: (limit = 20) => api.get('/playlists/popular', { params: { limit } }),
};

// Utility functions
export const apiUtils = {
  // Check if response is successful
  isSuccess: (response) => response.data.success,
  
  // Get error message from response
  getErrorMessage: (error) => {
    if (error.response?.data?.message) {
      return error.response.data.message;
    }
    return error.message || 'An error occurred';
  },
  
  // Format file size
  formatFileSize: (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },
  
  // Format duration from seconds to mm:ss
  formatDuration: (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  },
  
  // Debounce function for search
  debounce: (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },
};

export default api;