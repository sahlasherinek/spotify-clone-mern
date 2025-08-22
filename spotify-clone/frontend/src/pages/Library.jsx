/**
 * Library Page
 * User's personal music library with playlists, liked songs, and uploaded tracks
 */

import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useMusic } from '../context/MusicContext';
import { songsAPI, playlistsAPI } from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  Music, 
  Heart, 
  Upload, 
  Plus, 
  Play, 
  Pause,
  MoreHorizontal,
  Edit,
  Trash2,
  Share,
  Clock
} from 'lucide-react';

const Library = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { playSong, currentSong, isPlaying } = useMusic();
  
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'playlists');
  const [playlists, setPlaylists] = useState([]);
  const [likedSongs, setLikedSongs] = useState([]);
  const [uploadedSongs, setUploadedSongs] = useState([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');

  const tabs = [
    { id: 'playlists', label: 'Playlists', icon: Music },
    { id: 'liked', label: 'Liked Songs', icon: Heart },
    { id: 'uploaded', label: 'Uploaded', icon: Upload },
    { id: 'recent', label: 'Recently Played', icon: Clock }
  ];

  // Load data when tab changes
  useEffect(() => {
    loadTabData();
  }, [activeTab, user]);

  // Update URL when tab changes
  useEffect(() => {
    setSearchParams({ tab: activeTab });
  }, [activeTab, setSearchParams]);

  const loadTabData = async () => {
    if (!user) return;
    
    setLoading(true);
    
    try {
      switch (activeTab) {
        case 'playlists':
          await loadUserPlaylists();
          break;
        case 'liked':
          await loadLikedSongs();
          break;
        case 'uploaded':
          await loadUploadedSongs();
          break;
        case 'recent':
          await loadRecentlyPlayed();
          break;
      }
    } catch (error) {
      console.error('Error loading tab data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserPlaylists = async () => {
    try {
      const response = await playlistsAPI.getUserPlaylists(user._id);
      if (response.data.success) {
        setPlaylists(response.data.data.playlists);
      }
    } catch (error) {
      console.error('Error loading playlists:', error);
    }
  };

  const loadLikedSongs = async () => {
    try {
      if (user.likedSongs && user.likedSongs.length > 0) {
        // For now, we'll simulate liked songs data
        // In a real app, you'd have an endpoint to get populated liked songs
        setLikedSongs(user.likedSongs);
      }
    } catch (error) {
      console.error('Error loading liked songs:', error);
    }
  };

  const loadUploadedSongs = async () => {
    try {
      const response = await songsAPI.getAllSongs({ userId: user._id });
      if (response.data.success) {
        setUploadedSongs(response.data.data.songs);
      }
    } catch (error) {
      console.error('Error loading uploaded songs:', error);
    }
  };

  const loadRecentlyPlayed = async () => {
    try {
      if (user.recentlyPlayed) {
        setRecentlyPlayed(user.recentlyPlayed);
      }
    } catch (error) {
      console.error('Error loading recently played:', error);
    }
  };

  // Handle tab change
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  };

  // Handle song play
  const handlePlaySong = (song, playlist, index = 0) => {
    playSong(song, playlist, index);
  };

  // Create new playlist
  const handleCreatePlaylist = async () => {
    if (!newPlaylistName.trim()) return;
    
    try {
      const response = await playlistsAPI.createPlaylist({
        name: newPlaylistName,
        description: `Playlist created by ${user.firstName} ${user.lastName}`,
        isPublic: true
      });
      
      if (response.data.success) {
        setNewPlaylistName('');
        setShowCreatePlaylist(false);
        loadUserPlaylists();
      }
    } catch (error) {
      console.error('Error creating playlist:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Your Library</h1>
        <p className="text-gray-400">Manage your music collection</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-gray-800">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => handleTabChange(id)}
            className={`flex items-center gap-2 px-4 py-3 rounded-t-lg font-medium transition-colors ${
              activeTab === id
                ? 'bg-gray-800 text-spotify-green border-b-2 border-spotify-green'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
            }`}
            data-testid={`tab-${id}`}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="large" />
        </div>
      )}

      {/* Tab Content */}
      {!loading && (
        <div className="space-y-6">
          {/* Playlists Tab */}
          {activeTab === 'playlists' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Your Playlists</h2>
                <button
                  onClick={() => setShowCreatePlaylist(true)}
                  className="btn-primary flex items-center gap-2"
                  data-testid="button-create-playlist"
                >
                  <Plus size={20} />
                  Create Playlist
                </button>
              </div>

              {/* Create Playlist Modal */}
              {showCreatePlaylist && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                  <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
                    <h3 className="text-xl font-bold text-white mb-4">Create New Playlist</h3>
                    <input
                      type="text"
                      placeholder="Playlist name"
                      value={newPlaylistName}
                      onChange={(e) => setNewPlaylistName(e.target.value)}
                      className="form-input mb-4"
                      data-testid="input-playlist-name"
                      autoFocus
                    />
                    <div className="flex gap-3 justify-end">
                      <button
                        onClick={() => setShowCreatePlaylist(false)}
                        className="btn-secondary"
                        data-testid="button-cancel-playlist"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleCreatePlaylist}
                        className="btn-primary"
                        data-testid="button-confirm-create-playlist"
                      >
                        Create
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {playlists.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {playlists.map((playlist) => (
                    <Link
                      key={playlist._id}
                      to={`/playlist/${playlist._id}`}
                      className="bg-gray-800/30 rounded-lg p-4 hover:bg-gray-700/50 transition-all duration-200 group"
                      data-testid={`playlist-${playlist._id}`}
                    >
                      <div className="relative mb-4">
                        <div className="w-full aspect-square bg-gray-700 rounded-lg overflow-hidden">
                          {playlist.coverImage ? (
                            <img 
                              src={playlist.coverImage} 
                              alt={playlist.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Music size={32} className="text-gray-400" />
                            </div>
                          )}
                        </div>
                        
                        <button 
                          className="absolute bottom-2 right-2 w-12 h-12 bg-spotify-green rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110 shadow-lg"
                          onClick={(e) => {
                            e.preventDefault();
                            // Handle playlist play
                          }}
                          data-testid={`button-play-playlist-${playlist._id}`}
                        >
                          <Play size={20} className="text-black ml-1" />
                        </button>
                      </div>
                      
                      <div>
                        <h3 className="font-medium text-white truncate mb-1">{playlist.name}</h3>
                        <p className="text-sm text-gray-400 truncate">
                          {playlist.songCount || 0} songs
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Music size={48} className="text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No playlists yet</h3>
                  <p className="text-gray-400 mb-6">Create your first playlist to organize your favorite songs</p>
                  <button
                    onClick={() => setShowCreatePlaylist(true)}
                    className="btn-primary"
                    data-testid="button-create-first-playlist"
                  >
                    Create Your First Playlist
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Liked Songs Tab */}
          {activeTab === 'liked' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Heart size={24} className="text-red-500" />
                  Liked Songs
                </h2>
                <span className="text-gray-400">{likedSongs.length} songs</span>
              </div>

              {likedSongs.length > 0 ? (
                <div className="space-y-2">
                  {likedSongs.map((song, index) => (
                    <div
                      key={`liked-${song._id || index}`}
                      className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-800/50 transition-colors group cursor-pointer"
                      onClick={() => handlePlaySong(song, likedSongs, index)}
                      data-testid={`liked-song-${index}`}
                    >
                      <div className="w-12 h-12 bg-gray-700 rounded-lg overflow-hidden relative">
                        {song.coverImage ? (
                          <img 
                            src={song.coverImage} 
                            alt={song.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Music size={20} className="text-gray-400" />
                          </div>
                        )}
                        
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="w-8 h-8 bg-spotify-green rounded-full flex items-center justify-center">
                            {currentSong?._id === song._id && isPlaying ? (
                              <Pause size={14} className="text-black" />
                            ) : (
                              <Play size={14} className="text-black ml-0.5" />
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-white truncate">{song.title}</h3>
                        <p className="text-sm text-gray-400 truncate">{song.artist}</p>
                      </div>

                      <button className="p-2 rounded-full hover:bg-gray-700 transition-colors opacity-0 group-hover:opacity-100">
                        <MoreHorizontal size={18} className="text-gray-400" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Heart size={48} className="text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No liked songs yet</h3>
                  <p className="text-gray-400 mb-6">Songs you like will appear here</p>
                  <Link to="/" className="btn-primary">
                    Discover Music
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Uploaded Songs Tab */}
          {activeTab === 'uploaded' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Upload size={24} className="text-spotify-green" />
                  Your Uploads
                </h2>
                <Link to="/upload" className="btn-primary flex items-center gap-2">
                  <Plus size={20} />
                  Upload New Song
                </Link>
              </div>

              {uploadedSongs.length > 0 ? (
                <div className="space-y-2">
                  {uploadedSongs.map((song, index) => (
                    <div
                      key={song._id}
                      className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-800/50 transition-colors group"
                      data-testid={`uploaded-song-${index}`}
                    >
                      <div className="w-12 h-12 bg-gray-700 rounded-lg overflow-hidden relative cursor-pointer">
                        {song.coverImage ? (
                          <img 
                            src={song.coverImage} 
                            alt={song.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Music size={20} className="text-gray-400" />
                          </div>
                        )}
                        
                        <div 
                          className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                          onClick={() => handlePlaySong(song, uploadedSongs, index)}
                        >
                          <div className="w-8 h-8 bg-spotify-green rounded-full flex items-center justify-center">
                            {currentSong?._id === song._id && isPlaying ? (
                              <Pause size={14} className="text-black" />
                            ) : (
                              <Play size={14} className="text-black ml-0.5" />
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-white truncate">{song.title}</h3>
                        <p className="text-sm text-gray-400 truncate">{song.artist}</p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                          <span>{song.playCount} plays</span>
                          <span>•</span>
                          <span>{song.likeCount} likes</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-2 rounded-full hover:bg-gray-700 transition-colors">
                          <Edit size={16} className="text-gray-400" />
                        </button>
                        <button className="p-2 rounded-full hover:bg-gray-700 transition-colors">
                          <Share size={16} className="text-gray-400" />
                        </button>
                        <button className="p-2 rounded-full hover:bg-gray-700 transition-colors">
                          <Trash2 size={16} className="text-red-400" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Upload size={48} className="text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No uploads yet</h3>
                  <p className="text-gray-400 mb-6">Share your music with the world</p>
                  <Link to="/upload" className="btn-primary">
                    Upload Your First Song
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Recently Played Tab */}
          {activeTab === 'recent' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Clock size={24} className="text-spotify-green" />
                  Recently Played
                </h2>
              </div>

              {recentlyPlayed.length > 0 ? (
                <div className="space-y-2">
                  {recentlyPlayed.map((item, index) => (
                    <div
                      key={`recent-${item.song._id}-${index}`}
                      className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-800/50 transition-colors group cursor-pointer"
                      onClick={() => handlePlaySong(item.song, [item.song])}
                      data-testid={`recent-song-${index}`}
                    >
                      <div className="w-12 h-12 bg-gray-700 rounded-lg overflow-hidden relative">
                        {item.song.coverImage ? (
                          <img 
                            src={item.song.coverImage} 
                            alt={item.song.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Music size={20} className="text-gray-400" />
                          </div>
                        )}
                        
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="w-8 h-8 bg-spotify-green rounded-full flex items-center justify-center">
                            {currentSong?._id === item.song._id && isPlaying ? (
                              <Pause size={14} className="text-black" />
                            ) : (
                              <Play size={14} className="text-black ml-0.5" />
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-white truncate">{item.song.title}</h3>
                        <p className="text-sm text-gray-400 truncate">{item.song.artist}</p>
                        <p className="text-xs text-gray-500">
                          Played {new Date(item.playedAt).toLocaleDateString()}
                        </p>
                      </div>

                      <button className="p-2 rounded-full hover:bg-gray-700 transition-colors opacity-0 group-hover:opacity-100">
                        <MoreHorizontal size={18} className="text-gray-400" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Clock size={48} className="text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No recent activity</h3>
                  <p className="text-gray-400 mb-6">Songs you play will show up here</p>
                  <Link to="/" className="btn-primary">
                    Start Listening
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Library;