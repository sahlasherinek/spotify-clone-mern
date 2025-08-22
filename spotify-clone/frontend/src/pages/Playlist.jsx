/**
 * Playlist Detail Page
 * Display individual playlist with songs and management options
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useMusic } from '../context/MusicContext';
import { playlistsAPI, songsAPI } from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  Play, 
  Pause, 
  Heart, 
  MoreHorizontal, 
  Share, 
  Edit, 
  Plus,
  Clock,
  Music,
  User,
  Trash2,
  Download
} from 'lucide-react';

const Playlist = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { playSong, currentSong, isPlaying } = useMusic();
  
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [showAddSongs, setShowAddSongs] = useState(false);
  const [availableSongs, setAvailableSongs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Load playlist data
  useEffect(() => {
    if (id) {
      loadPlaylist();
    }
  }, [id]);

  const loadPlaylist = async () => {
    try {
      setLoading(true);
      const response = await playlistsAPI.getPlaylistById(id);
      
      if (response.data.success) {
        const playlistData = response.data.data;
        setPlaylist(playlistData);
        
        // Check if user is following this playlist
        if (user && playlistData.followers) {
          setIsFollowing(playlistData.followers.some(follower => 
            follower._id === user._id || follower === user._id
          ));
        }
      }
    } catch (error) {
      console.error('Error loading playlist:', error);
      navigate('/library');
    } finally {
      setLoading(false);
    }
  };

  // Load available songs for adding to playlist
  const loadAvailableSongs = async () => {
    try {
      const response = await songsAPI.getAllSongs({ 
        search: searchQuery,
        limit: 20 
      });
      
      if (response.data.success) {
        setAvailableSongs(response.data.data.songs);
      }
    } catch (error) {
      console.error('Error loading available songs:', error);
    }
  };

  // Handle playlist play
  const handlePlayPlaylist = () => {
    if (playlist?.songs?.length > 0) {
      const songList = playlist.songs.map(item => item.song);
      playSong(songList[0], songList, 0);
    }
  };

  // Handle song play
  const handlePlaySong = (song, index) => {
    const songList = playlist.songs.map(item => item.song);
    playSong(song, songList, index);
  };

  // Handle follow/unfollow
  const handleToggleFollow = async () => {
    try {
      const response = await playlistsAPI.toggleFollow(id);
      
      if (response.data.success) {
        setIsFollowing(response.data.isFollowing);
        // Update follower count
        setPlaylist(prev => ({
          ...prev,
          followCount: response.data.isFollowing 
            ? prev.followCount + 1 
            : prev.followCount - 1
        }));
      }
    } catch (error) {
      console.error('Error toggling follow:', error);
    }
  };

  // Add song to playlist
  const handleAddSong = async (songId) => {
    try {
      const response = await playlistsAPI.addSongToPlaylist(id, songId);
      
      if (response.data.success) {
        setPlaylist(response.data.data);
        setShowAddSongs(false);
      }
    } catch (error) {
      console.error('Error adding song:', error);
    }
  };

  // Remove song from playlist
  const handleRemoveSong = async (songId) => {
    try {
      const response = await playlistsAPI.removeSongFromPlaylist(id, songId);
      
      if (response.data.success) {
        setPlaylist(response.data.data);
      }
    } catch (error) {
      console.error('Error removing song:', error);
    }
  };

  // Calculate total duration
  const getTotalDuration = () => {
    if (!playlist?.songs) return '0:00';
    
    const totalSeconds = playlist.songs.reduce((total, item) => {
      return total + (item.song?.duration || 0);
    }, 0);
    
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  // Check if user can edit playlist
  const canEdit = playlist && (
    playlist.owner._id === user?._id || 
    playlist.collaborators?.some(collab => collab.user._id === user?._id)
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (!playlist) {
    return (
      <div className="text-center py-12">
        <Music size={48} className="text-gray-600 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-white mb-2">Playlist not found</h3>
        <p className="text-gray-400 mb-6">The playlist you're looking for doesn't exist or has been deleted.</p>
        <button
          onClick={() => navigate('/library')}
          className="btn-primary"
        >
          Back to Library
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Playlist Header */}
      <div className="flex flex-col md:flex-row gap-6 items-start md:items-end">
        {/* Playlist Cover */}
        <div className="w-full md:w-64 h-64 bg-gray-700 rounded-lg overflow-hidden flex-shrink-0">
          {playlist.coverImage ? (
            <img 
              src={playlist.coverImage} 
              alt={playlist.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Music size={64} className="text-gray-400" />
            </div>
          )}
        </div>

        {/* Playlist Info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-400 uppercase tracking-wider mb-2">Playlist</p>
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-4 break-words">
            {playlist.name}
          </h1>
          
          {playlist.description && (
            <p className="text-gray-300 mb-4 text-lg">{playlist.description}</p>
          )}
          
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gray-700 rounded-full overflow-hidden">
                {playlist.owner?.profilePicture ? (
                  <img 
                    src={playlist.owner.profilePicture} 
                    alt={playlist.owner.username}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User size={12} />
                  </div>
                )}
              </div>
              <span className="font-medium text-white">{playlist.owner?.username}</span>
            </div>
            <span>•</span>
            <span>{playlist.followCount || 0} followers</span>
            <span>•</span>
            <span>{playlist.songs?.length || 0} songs</span>
            <span>•</span>
            <span>{getTotalDuration()}</span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-4">
            {/* Play Button */}
            <button
              onClick={handlePlayPlaylist}
              disabled={!playlist.songs?.length}
              className="w-14 h-14 bg-spotify-green rounded-full flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100"
              data-testid="button-play-playlist"
            >
              <Play size={24} className="text-black ml-1" />
            </button>

            {/* Follow Button */}
            {playlist.owner._id !== user?._id && (
              <button
                onClick={handleToggleFollow}
                className={`px-6 py-2 rounded-full font-medium transition-colors ${
                  isFollowing
                    ? 'bg-transparent border border-gray-400 text-gray-400 hover:border-white hover:text-white'
                    : 'bg-transparent border border-spotify-green text-spotify-green hover:bg-spotify-green hover:text-black'
                }`}
                data-testid="button-follow-playlist"
              >
                <Heart size={16} className={`inline mr-2 ${isFollowing ? 'fill-current' : ''}`} />
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            )}

            {/* Add Songs Button */}
            {canEdit && (
              <button
                onClick={() => {
                  setShowAddSongs(true);
                  loadAvailableSongs();
                }}
                className="p-3 rounded-full hover:bg-gray-800 transition-colors"
                title="Add songs"
                data-testid="button-add-songs"
              >
                <Plus size={20} className="text-gray-400" />
              </button>
            )}

            {/* More Options */}
            <button
              className="p-3 rounded-full hover:bg-gray-800 transition-colors"
              title="More options"
              data-testid="button-more-options"
            >
              <MoreHorizontal size={20} className="text-gray-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Songs List */}
      <div>
        {playlist.songs?.length > 0 ? (
          <div className="space-y-2">
            {/* Header */}
            <div className="grid grid-cols-12 gap-4 px-4 py-2 text-gray-400 text-sm border-b border-gray-800">
              <div className="col-span-1">#</div>
              <div className="col-span-5">Title</div>
              <div className="col-span-3 hidden md:block">Album</div>
              <div className="col-span-2 hidden md:block">Date added</div>
              <div className="col-span-1">
                <Clock size={16} />
              </div>
            </div>

            {/* Songs */}
            {playlist.songs.map((item, index) => (
              <div
                key={`${item.song._id}-${index}`}
                className="grid grid-cols-12 gap-4 px-4 py-2 rounded-lg hover:bg-gray-800/50 transition-colors group cursor-pointer"
                onClick={() => handlePlaySong(item.song, index)}
                data-testid={`playlist-song-${index}`}
              >
                {/* Index/Play Button */}
                <div className="col-span-1 flex items-center">
                  <span className="text-gray-400 group-hover:hidden">{index + 1}</span>
                  <div className="hidden group-hover:block">
                    {currentSong?._id === item.song._id && isPlaying ? (
                      <Pause size={16} className="text-white" />
                    ) : (
                      <Play size={16} className="text-white" />
                    )}
                  </div>
                </div>

                {/* Song Info */}
                <div className="col-span-5 flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 bg-gray-700 rounded overflow-hidden">
                    {item.song.coverImage ? (
                      <img 
                        src={item.song.coverImage} 
                        alt={item.song.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Music size={16} className="text-gray-400" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-white truncate">{item.song.title}</p>
                    <p className="text-sm text-gray-400 truncate">{item.song.artist}</p>
                  </div>
                </div>

                {/* Album */}
                <div className="col-span-3 hidden md:flex items-center">
                  <p className="text-gray-400 truncate">{item.song.album}</p>
                </div>

                {/* Date Added */}
                <div className="col-span-2 hidden md:flex items-center">
                  <p className="text-gray-400">
                    {new Date(item.addedAt).toLocaleDateString()}
                  </p>
                </div>

                {/* Duration and Actions */}
                <div className="col-span-1 flex items-center justify-between">
                  <span className="text-gray-400 text-sm">{item.song.formattedDuration}</span>
                  
                  {canEdit && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveSong(item.song._id);
                      }}
                      className="p-1 rounded hover:bg-gray-700 transition-colors opacity-0 group-hover:opacity-100"
                      title="Remove from playlist"
                      data-testid={`button-remove-song-${index}`}
                    >
                      <Trash2 size={14} className="text-gray-400 hover:text-red-400" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Music size={48} className="text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No songs in this playlist</h3>
            <p className="text-gray-400 mb-6">Add some songs to get started</p>
            {canEdit && (
              <button
                onClick={() => {
                  setShowAddSongs(true);
                  loadAvailableSongs();
                }}
                className="btn-primary"
                data-testid="button-add-first-song"
              >
                Add Songs
              </button>
            )}
          </div>
        )}
      </div>

      {/* Add Songs Modal */}
      {showAddSongs && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg w-full max-w-2xl max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-gray-700">
              <h3 className="text-xl font-bold text-white mb-4">Add Songs to Playlist</h3>
              
              {/* Search */}
              <input
                type="text"
                placeholder="Search for songs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && loadAvailableSongs()}
                className="form-input"
                data-testid="input-search-songs"
              />
            </div>
            
            <div className="overflow-y-auto max-h-96 p-4">
              {availableSongs.length > 0 ? (
                <div className="space-y-2">
                  {availableSongs.map((song) => {
                    const isInPlaylist = playlist.songs?.some(item => item.song._id === song._id);
                    
                    return (
                      <div
                        key={song._id}
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-700/50 transition-colors"
                      >
                        <div className="w-10 h-10 bg-gray-700 rounded overflow-hidden">
                          {song.coverImage ? (
                            <img 
                              src={song.coverImage} 
                              alt={song.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Music size={16} className="text-gray-400" />
                            </div>
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-white truncate">{song.title}</p>
                          <p className="text-sm text-gray-400 truncate">{song.artist}</p>
                        </div>
                        
                        <button
                          onClick={() => handleAddSong(song._id)}
                          disabled={isInPlaylist}
                          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                            isInPlaylist
                              ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                              : 'bg-spotify-green text-black hover:bg-green-600'
                          }`}
                          data-testid={`button-add-song-${song._id}`}
                        >
                          {isInPlaylist ? 'Added' : 'Add'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-400">No songs found. Try searching for something.</p>
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-gray-700">
              <button
                onClick={() => setShowAddSongs(false)}
                className="btn-secondary w-full"
                data-testid="button-close-add-songs"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Playlist;