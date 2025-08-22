/**
 * Artist Page
 * Display artist profile with their songs and information
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useMusic } from '../context/MusicContext';
import { songsAPI } from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  Play, 
  Pause, 
  Heart, 
  Share, 
  MoreHorizontal,
  Music,
  User,
  Calendar,
  TrendingUp
} from 'lucide-react';

const Artist = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { playSong, currentSong, isPlaying } = useMusic();
  
  const [artist, setArtist] = useState(null);
  const [artistSongs, setArtistSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);

  // Load artist data
  useEffect(() => {
    if (id) {
      loadArtistData();
    }
  }, [id]);

  const loadArtistData = async () => {
    try {
      setLoading(true);
      
      // In a real app, you'd have a dedicated artist endpoint
      // For now, we'll simulate it by finding the user and their songs
      const response = await songsAPI.getAllSongs({ userId: id });
      
      if (response.data.success) {
        const songs = response.data.data.songs;
        setArtistSongs(songs);
        
        // Get artist info from the first song's uploader
        if (songs.length > 0 && songs[0].uploadedBy) {
          setArtist(songs[0].uploadedBy);
        }
      }
    } catch (error) {
      console.error('Error loading artist data:', error);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  // Handle song play
  const handlePlaySong = (song, index) => {
    playSong(song, artistSongs, index);
  };

  // Handle play all songs
  const handlePlayAll = () => {
    if (artistSongs.length > 0) {
      playSong(artistSongs[0], artistSongs, 0);
    }
  };

  // Calculate total plays
  const getTotalPlays = () => {
    return artistSongs.reduce((total, song) => total + (song.playCount || 0), 0);
  };

  // Calculate total likes
  const getTotalLikes = () => {
    return artistSongs.reduce((total, song) => total + (song.likeCount || 0), 0);
  };

  // Get most popular song
  const getMostPopularSong = () => {
    if (artistSongs.length === 0) return null;
    return artistSongs.reduce((prev, current) => 
      (current.playCount > prev.playCount) ? current : prev
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (!artist) {
    return (
      <div className="text-center py-12">
        <User size={48} className="text-gray-600 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-white mb-2">Artist not found</h3>
        <p className="text-gray-400 mb-6">The artist you're looking for doesn't exist.</p>
        <button
          onClick={() => navigate('/')}
          className="btn-primary"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const popularSong = getMostPopularSong();

  return (
    <div className="space-y-8">
      {/* Artist Header */}
      <div className="relative">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-spotify-green/30 to-transparent rounded-2xl" />
        
        <div className="relative p-8 flex flex-col md:flex-row gap-6 items-start md:items-end">
          {/* Artist Image */}
          <div className="w-48 h-48 bg-gray-700 rounded-full overflow-hidden flex-shrink-0">
            {artist.profilePicture ? (
              <img 
                src={artist.profilePicture} 
                alt={artist.username}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <User size={64} className="text-gray-400" />
              </div>
            )}
          </div>

          {/* Artist Info */}
          <div className="flex-1 min-w-0">
            <p className="text-sm text-gray-400 uppercase tracking-wider mb-2">Artist</p>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
              {artist.firstName} {artist.lastName}
            </h1>
            <p className="text-xl text-gray-300 mb-4">@{artist.username}</p>
            
            <div className="flex items-center gap-6 text-gray-400">
              <span>{getTotalPlays().toLocaleString()} total plays</span>
              <span>•</span>
              <span>{artistSongs.length} songs</span>
              {artist.followers && (
                <>
                  <span>•</span>
                  <span>{artist.followers.length} followers</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-4 px-8">
        {/* Play Button */}
        <button
          onClick={handlePlayAll}
          disabled={artistSongs.length === 0}
          className="w-14 h-14 bg-spotify-green rounded-full flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100"
          data-testid="button-play-artist"
        >
          <Play size={24} className="text-black ml-1" />
        </button>

        {/* Follow Button */}
        {artist._id !== user?._id && (
          <button
            onClick={() => setIsFollowing(!isFollowing)}
            className={`px-6 py-2 rounded-full font-medium transition-colors ${
              isFollowing
                ? 'bg-transparent border border-gray-400 text-gray-400 hover:border-white hover:text-white'
                : 'bg-transparent border border-spotify-green text-spotify-green hover:bg-spotify-green hover:text-black'
            }`}
            data-testid="button-follow-artist"
          >
            {isFollowing ? 'Following' : 'Follow'}
          </button>
        )}

        {/* Share Button */}
        <button
          className="p-3 rounded-full hover:bg-gray-800 transition-colors"
          title="Share artist"
          data-testid="button-share-artist"
        >
          <Share size={20} className="text-gray-400" />
        </button>

        {/* More Options */}
        <button
          className="p-3 rounded-full hover:bg-gray-800 transition-colors"
          title="More options"
          data-testid="button-more-options"
        >
          <MoreHorizontal size={20} className="text-gray-400" />
        </button>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-8">
        <div className="bg-gray-800/50 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp size={20} className="text-spotify-green" />
            <h3 className="font-semibold text-white">Total Plays</h3>
          </div>
          <p className="text-2xl font-bold text-white">{getTotalPlays().toLocaleString()}</p>
        </div>

        <div className="bg-gray-800/50 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <Heart size={20} className="text-red-500" />
            <h3 className="font-semibold text-white">Total Likes</h3>
          </div>
          <p className="text-2xl font-bold text-white">{getTotalLikes().toLocaleString()}</p>
        </div>

        <div className="bg-gray-800/50 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <Music size={20} className="text-blue-500" />
            <h3 className="font-semibold text-white">Songs Released</h3>
          </div>
          <p className="text-2xl font-bold text-white">{artistSongs.length}</p>
        </div>
      </div>

      {/* Popular Song */}
      {popularSong && (
        <div className="px-8">
          <h2 className="text-2xl font-bold text-white mb-4">Most Popular</h2>
          <div
            className="bg-gray-800/30 rounded-lg p-6 cursor-pointer hover:bg-gray-700/50 transition-colors group"
            onClick={() => handlePlaySong(popularSong, 0)}
            data-testid="most-popular-song"
          >
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gray-700 rounded-lg overflow-hidden relative">
                {popularSong.coverImage ? (
                  <img 
                    src={popularSong.coverImage} 
                    alt={popularSong.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Music size={24} className="text-gray-400" />
                  </div>
                )}
                
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-10 h-10 bg-spotify-green rounded-full flex items-center justify-center">
                    {currentSong?._id === popularSong._id && isPlaying ? (
                      <Pause size={16} className="text-black" />
                    ) : (
                      <Play size={16} className="text-black ml-0.5" />
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="text-xl font-bold text-white mb-1">{popularSong.title}</h3>
                <p className="text-gray-400 mb-2">{popularSong.artist}</p>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span>{popularSong.playCount.toLocaleString()} plays</span>
                  <span>•</span>
                  <span>{popularSong.likeCount} likes</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* All Songs */}
      <div className="px-8">
        <h2 className="text-2xl font-bold text-white mb-6">Songs</h2>
        
        {artistSongs.length > 0 ? (
          <div className="space-y-2">
            {artistSongs.map((song, index) => (
              <div
                key={song._id}
                className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-800/50 transition-colors group cursor-pointer"
                onClick={() => handlePlaySong(song, index)}
                data-testid={`artist-song-${index}`}
              >
                {/* Play Button */}
                <div className="w-12 h-12 relative">
                  <div className="w-full h-full bg-gray-700 rounded-lg overflow-hidden">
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
                  </div>
                  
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

                {/* Song Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-white truncate">{song.title}</h3>
                  <p className="text-sm text-gray-400 truncate">{song.album || 'Single'}</p>
                </div>

                {/* Stats */}
                <div className="hidden md:flex items-center gap-6 text-sm text-gray-400">
                  <div className="flex items-center gap-1">
                    <Heart size={14} />
                    <span>{song.likeCount}</span>
                  </div>
                  <span>{song.playCount.toLocaleString()}</span>
                </div>

                {/* Duration */}
                <div className="text-sm text-gray-400">
                  {song.formattedDuration}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Music size={48} className="text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No songs yet</h3>
            <p className="text-gray-400">This artist hasn't uploaded any songs.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Artist;