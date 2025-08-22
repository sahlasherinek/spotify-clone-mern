/**
 * Upload Page
 * Song upload form with metadata and file handling
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { songsAPI } from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  Upload as UploadIcon, 
  Music, 
  FileAudio, 
  Check, 
  X,
  AlertCircle,
  Info
} from 'lucide-react';
import toast from 'react-hot-toast';

const Upload = () => {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    album: '',
    genre: '',
    duration: '',
    releaseYear: new Date().getFullYear(),
    lyrics: '',
    language: 'English',
    isExplicit: false,
    tags: '',
    isPublic: true
  });
  
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});

  const genres = [
    'pop', 'rock', 'hip-hop', 'jazz', 'classical', 
    'electronic', 'country', 'reggae', 'blues', 'folk'
  ];

  const languages = [
    'English', 'Spanish', 'French', 'German', 'Italian',
    'Portuguese', 'Japanese', 'Korean', 'Chinese', 'Hindi', 'Other'
  ];

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Handle file drop
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFileSelect(droppedFile);
    }
  };

  // Handle drag events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  // Handle file selection
  const handleFileSelect = (selectedFile) => {
    // Validate file type
    const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/mp3', 'audio/m4a'];
    if (!allowedTypes.includes(selectedFile.type)) {
      toast.error('Please select a valid audio file (MP3, WAV, M4A)');
      return;
    }

    // Validate file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (selectedFile.size > maxSize) {
      toast.error('File size must be less than 10MB');
      return;
    }

    setFile(selectedFile);
    
    // Auto-fill title from filename if empty
    if (!formData.title) {
      const fileName = selectedFile.name.replace(/\.[^/.]+$/, ''); // Remove extension
      setFormData(prev => ({
        ...prev,
        title: fileName
      }));
    }

    // Try to get audio duration
    const audio = new Audio();
    audio.onloadedmetadata = () => {
      setFormData(prev => ({
        ...prev,
        duration: Math.round(audio.duration)
      }));
    };
    audio.src = URL.createObjectURL(selectedFile);
  };

  // Handle file input change
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      handleFileSelect(selectedFile);
    }
  };

  // Remove selected file
  const removeFile = () => {
    setFile(null);
    setFormData(prev => ({
      ...prev,
      duration: ''
    }));
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!file) {
      newErrors.file = 'Please select an audio file';
    }

    if (!formData.title.trim()) {
      newErrors.title = 'Song title is required';
    }

    if (!formData.artist.trim()) {
      newErrors.artist = 'Artist name is required';
    }

    if (!formData.genre) {
      newErrors.genre = 'Please select a genre';
    }

    if (!formData.duration || formData.duration <= 0) {
      newErrors.duration = 'Duration must be greater than 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setUploading(true);

    try {
      // Prepare form data for upload
      const uploadData = new FormData();
      uploadData.append('audio', file);
      
      // Append all form fields
      Object.keys(formData).forEach(key => {
        if (key === 'tags') {
          uploadData.append(key, formData[key]);
        } else {
          uploadData.append(key, formData[key].toString());
        }
      });

      const response = await songsAPI.uploadSong(uploadData);
      
      if (response.data.success) {
        toast.success('Song uploaded successfully!');
        navigate('/library');
      }

    } catch (error) {
      console.error('Upload error:', error);
      const message = error.response?.data?.message || 'Upload failed';
      toast.error(message);
    } finally {
      setUploading(false);
    }
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Upload Music</h1>
        <p className="text-gray-400">Share your music with the world</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* File Upload Area */}
        <div className="bg-gray-800/50 rounded-2xl p-8 border-2 border-dashed border-gray-600">
          <div
            className={`relative ${dragActive ? 'border-spotify-green bg-spotify-green/10' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            {!file ? (
              <div className="text-center py-12">
                <UploadIcon size={48} className="text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">
                  Drop your audio file here
                </h3>
                <p className="text-gray-400 mb-6">
                  or click to browse your files
                </p>
                
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="audio-upload"
                  data-testid="input-file-upload"
                />
                <label
                  htmlFor="audio-upload"
                  className="btn-primary cursor-pointer inline-block"
                >
                  Browse Files
                </label>
                
                <div className="mt-6 text-sm text-gray-500">
                  <p>Supported formats: MP3, WAV, M4A</p>
                  <p>Maximum file size: 10MB</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-4 p-4 bg-gray-700/50 rounded-lg">
                <div className="w-12 h-12 bg-spotify-green/20 rounded-lg flex items-center justify-center">
                  <FileAudio size={24} className="text-spotify-green" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-white truncate">{file.name}</h4>
                  <p className="text-sm text-gray-400">
                    {formatFileSize(file.size)} • {file.type}
                  </p>
                </div>
                
                <button
                  type="button"
                  onClick={removeFile}
                  className="p-2 rounded-full hover:bg-gray-600 transition-colors"
                  data-testid="button-remove-file"
                >
                  <X size={20} className="text-gray-400" />
                </button>
              </div>
            )}
            
            {errors.file && (
              <p className="text-red-500 text-sm mt-2 flex items-center gap-2">
                <AlertCircle size={16} />
                {errors.file}
              </p>
            )}
          </div>
        </div>

        {/* Song Information */}
        <div className="bg-gray-800/50 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Music size={24} className="text-spotify-green" />
            Song Information
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Title */}
            <div>
              <label htmlFor="title" className="form-label">
                Song Title *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter song title"
                className={`form-input ${errors.title ? 'border-red-500' : ''}`}
                data-testid="input-title"
              />
              {errors.title && (
                <p className="text-red-500 text-sm mt-1">{errors.title}</p>
              )}
            </div>

            {/* Artist */}
            <div>
              <label htmlFor="artist" className="form-label">
                Artist Name *
              </label>
              <input
                type="text"
                id="artist"
                name="artist"
                value={formData.artist}
                onChange={handleChange}
                placeholder="Enter artist name"
                className={`form-input ${errors.artist ? 'border-red-500' : ''}`}
                data-testid="input-artist"
              />
              {errors.artist && (
                <p className="text-red-500 text-sm mt-1">{errors.artist}</p>
              )}
            </div>

            {/* Album */}
            <div>
              <label htmlFor="album" className="form-label">
                Album Name
              </label>
              <input
                type="text"
                id="album"
                name="album"
                value={formData.album}
                onChange={handleChange}
                placeholder="Enter album name (optional)"
                className="form-input"
                data-testid="input-album"
              />
            </div>

            {/* Genre */}
            <div>
              <label htmlFor="genre" className="form-label">
                Genre *
              </label>
              <select
                id="genre"
                name="genre"
                value={formData.genre}
                onChange={handleChange}
                className={`form-input ${errors.genre ? 'border-red-500' : ''}`}
                data-testid="select-genre"
              >
                <option value="">Select a genre</option>
                {genres.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre.charAt(0).toUpperCase() + genre.slice(1)}
                  </option>
                ))}
              </select>
              {errors.genre && (
                <p className="text-red-500 text-sm mt-1">{errors.genre}</p>
              )}
            </div>

            {/* Duration */}
            <div>
              <label htmlFor="duration" className="form-label">
                Duration (seconds) *
              </label>
              <input
                type="number"
                id="duration"
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                placeholder="Song duration in seconds"
                min="1"
                className={`form-input ${errors.duration ? 'border-red-500' : ''}`}
                data-testid="input-duration"
              />
              {errors.duration && (
                <p className="text-red-500 text-sm mt-1">{errors.duration}</p>
              )}
              <p className="text-sm text-gray-400 mt-1">
                {formData.duration ? `${Math.floor(formData.duration / 60)}:${(formData.duration % 60).toString().padStart(2, '0')}` : ''}
              </p>
            </div>

            {/* Release Year */}
            <div>
              <label htmlFor="releaseYear" className="form-label">
                Release Year
              </label>
              <input
                type="number"
                id="releaseYear"
                name="releaseYear"
                value={formData.releaseYear}
                onChange={handleChange}
                min="1900"
                max={new Date().getFullYear() + 1}
                className="form-input"
                data-testid="input-release-year"
              />
            </div>

            {/* Language */}
            <div>
              <label htmlFor="language" className="form-label">
                Language
              </label>
              <select
                id="language"
                name="language"
                value={formData.language}
                onChange={handleChange}
                className="form-input"
                data-testid="select-language"
              >
                {languages.map((lang) => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>

            {/* Tags */}
            <div className="md:col-span-2">
              <label htmlFor="tags" className="form-label">
                Tags
              </label>
              <input
                type="text"
                id="tags"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                placeholder="Enter tags separated by commas (e.g., chill, acoustic, indie)"
                className="form-input"
                data-testid="input-tags"
              />
              <p className="text-sm text-gray-400 mt-1">
                Add relevant tags to help people discover your music
              </p>
            </div>
          </div>
        </div>

        {/* Additional Information */}
        <div className="bg-gray-800/50 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Info size={24} className="text-spotify-green" />
            Additional Information
          </h2>
          
          {/* Lyrics */}
          <div className="mb-6">
            <label htmlFor="lyrics" className="form-label">
              Lyrics (Optional)
            </label>
            <textarea
              id="lyrics"
              name="lyrics"
              value={formData.lyrics}
              onChange={handleChange}
              placeholder="Enter song lyrics..."
              rows={6}
              className="form-input resize-none"
              data-testid="textarea-lyrics"
            />
          </div>

          {/* Checkboxes */}
          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                name="isExplicit"
                checked={formData.isExplicit}
                onChange={handleChange}
                className="w-5 h-5 rounded border-gray-600 bg-gray-800 text-spotify-green focus:ring-spotify-green focus:ring-2"
                data-testid="checkbox-explicit"
              />
              <span className="text-white">
                This song contains explicit content
              </span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                name="isPublic"
                checked={formData.isPublic}
                onChange={handleChange}
                className="w-5 h-5 rounded border-gray-600 bg-gray-800 text-spotify-green focus:ring-spotify-green focus:ring-2"
                data-testid="checkbox-public"
              />
              <span className="text-white">
                Make this song public (visible to everyone)
              </span>
            </label>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => navigate('/library')}
            className="btn-secondary"
            data-testid="button-cancel"
          >
            Cancel
          </button>
          
          <button
            type="submit"
            disabled={uploading || !file}
            className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="button-upload"
          >
            {uploading ? (
              <>
                <LoadingSpinner size="small" color="white" />
                Uploading...
              </>
            ) : (
              <>
                <UploadIcon size={20} />
                Upload Song
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Upload;