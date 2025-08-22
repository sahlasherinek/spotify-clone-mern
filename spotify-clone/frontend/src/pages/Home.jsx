/**
 * Home Page
 * Main dashboard with featured content, recommendations, and popular music
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useMusic } from '../context/MusicContext';
import { songsAPI, playlistsAPI } from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  Play, 
  Pause, 
  Heart, 
  Music, 
  TrendingUp, 
  Clock, 
  Users,
  ChevronRight
} from 'lucide-react';

const Home = () => {
  const { user } = useAuth();
  const { playSong, currentSong, isPlaying } = useMusic();
  
  const [popularSongs, setPopularSongs] = useState([]);
  const [recentSongs, setRecentSongs] = useState([]);
  const [featuredPlaylists, setFeaturedPlaylists] = useState([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch data on component mount
  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel
      const [popularResponse, recentResponse, playlistsResponse] = await Promise.all([
        songsAPI.getPopularSongs(12),
        songsAPI.getRecentSongs(12),
        playlistsAPI.getPopularPlaylists(8)
      ]);

      if (popularResponse.data.success) {
        setPopularSongs(popularResponse.data.data);
      }

      if (recentResponse.data.success) {
        setRecentSongs(recentResponse.data.data);
      }

      if (playlistsResponse.data.success) {
        setFeaturedPlaylists(playlistsResponse.data.data);
      }

      // Set recently played from user data
      if (user?.recentlyPlayed) {
        setRecentlyPlayed(user.recentlyPlayed.slice(0, 6));
      }

    } catch (error) {
      console.error('Error fetching home data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle song play
  const handlePlaySong = (song, playlist, index = 0) => {
    playSong(song, playlist, index);
  };

  // Get greeting based on time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2" data-testid="text-greeting">
          {getGreeting()}, {user?.firstName}!
        </h1>
        <p className="text-gray-400 text-lg">What would you like to listen to today?</p>
      </div>

      {/* Recently Played */}
      {recentlyPlayed.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Recently Played</h2>
            <Link 
              to="/library?tab=recent" 
              className="text-gray-400 hover:text-white flex items-center gap-2 transition-colors"
              data-testid="link-view-all-recent"
            >
              View All <ChevronRight size={16} />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentlyPlayed.map((item, index) => (
              <div
                key={`recent-${item.song._id}-${index}`}
                className="bg-gray-800/50 rounded-lg p-4 hover:bg-gray-700/50 transition-all duration-200 cursor-pointer group"
                onClick={() => handlePlaySong(item.song, [item.song])}
                data-testid={`recent-song-${index}`}
              >
                <div className="flex items-center gap-4">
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
                    
                    {/* Play button overlay */}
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
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Popular Songs */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <TrendingUp size={24} className="text-spotify-green" />
            Popular Right Now
          </h2>
          <Link 
            to="/search?filter=popular" 
            className="text-gray-400 hover:text-white flex items-center gap-2 transition-colors"
            data-testid="link-view-all-popular"
          >
            View All <ChevronRight size={16} />
          </Link>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {popularSongs.map((song, index) => (
            <div
              key={song._id}
              className="bg-gray-800/30 rounded-lg p-4 hover:bg-gray-700/50 transition-all duration-200 cursor-pointer group"
              onClick={() => handlePlaySong(song, popularSongs, index)}
              data-testid={`popular-song-${index}`}
            >
              <div className="relative mb-4">
                <div className="w-full aspect-square bg-gray-700 rounded-lg overflow-hidden">
                  {song.coverImage ? (
                    <img 
                      src={song.coverImage} 
                      alt={song.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Music size={32} className="text-gray-400" />
                    </div>
                  )}
                </div>
                
                {/* Play button */}
                <button 
                  className="absolute bottom-2 right-2 w-12 h-12 bg-spotify-green rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110 shadow-lg"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlaySong(song, popularSongs, index);
                  }}
                  data-testid={`button-play-popular-${index}`}
                >
                  {currentSong?._id === song._id && isPlaying ? (
                    <Pause size={20} className="text-black" />
                  ) : (
                    <Play size={20} className="text-black ml-1" />
                  )}
                </button>
              </div>
              
              <div>
                <h3 className="font-medium text-white truncate mb-1">{song.title}</h3>
                <p className="text-sm text-gray-400 truncate">{song.artist}</p>
                <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                  <Heart size={12} />
                  <span>{song.likeCount}</span>
                  <span>•</span>
                  <span>{song.playCount} plays</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Uploads */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Clock size={24} className="text-spotify-green" />
            Fresh Uploads
          </h2>
          <Link 
            to="/search?filter=recent" 
            className="text-gray-400 hover:text-white flex items-center gap-2 transition-colors"
            data-testid="link-view-all-recent-uploads"
          >
            View All <ChevronRight size={16} />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {recentSongs.map((song, index) => (
            <div
              key={song._id}
              className="bg-gray-800/30 rounded-lg p-4 hover:bg-gray-700/50 transition-all duration-200 cursor-pointer group"
              onClick={() => handlePlaySong(song, recentSongs, index)}
              data-testid={`recent-upload-${index}`}
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gray-700 rounded-lg overflow-hidden relative">
                  {song.coverImage ? (
                    <img 
                      src={song.coverImage} 
                      alt={song.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Music size={24} className="text-gray-400" />
                    </div>
                  )}
                  
                  {/* Play button overlay */}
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
                  <p className="text-xs text-gray-500 truncate">
                    Uploaded by {song.uploadedBy?.username || 'Unknown'}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Playlists */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Users size={24} className="text-spotify-green" />
            Featured Playlists
          </h2>
          <Link 
            to="/search?filter=playlists" 
            className="text-gray-400 hover:text-white flex items-center gap-2 transition-colors"
            data-testid="link-view-all-playlists"
          >
            View All <ChevronRight size={16} />
          </Link>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {featuredPlaylists.map((playlist) => (
            <Link
              key={playlist._id}
              to={`/playlist/${playlist._id}`}
              className="bg-gray-800/30 rounded-lg p-4 hover:bg-gray-700/50 transition-all duration-200 cursor-pointer group"
              data-testid={`featured-playlist-${playlist._id}`}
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
                
                {/* Play button */}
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
                  By {playlist.owner?.username || 'Unknown'}
                </p>
                <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                  <span>{playlist.songCount || 0} songs</span>
                  <span>•</span>
                  <span>{playlist.followCount || 0} followers</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Quick Actions */}
      <section className="bg-gradient-to-r from-spotify-green/20 to-blue-600/20 rounded-xl p-6">
        <h2 className="text-2xl font-bold text-white mb-4">Ready to Share Your Music?</h2>
        <p className="text-gray-300 mb-6">
          Upload your own tracks and share them with the world. Build your audience and connect with other music lovers.
        </p>
        <div className="flex flex-wrap gap-4">
          <Link 
            to="/upload" 
            className="btn-primary"
            data-testid="button-upload-music"
          >
            Upload Music
          </Link>
          <Link 
            to="/library" 
            className="btn-secondary"
            data-testid="button-create-playlist"
          >
            Create Playlist
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;