/**
 * Sidebar navigation component
 * Contains main navigation links and user playlists
 */

import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { playlistsAPI } from '../utils/api';
import { 
  Home, 
  Search, 
  Library, 
  Upload, 
  User, 
  Music, 
  Heart,
  Plus,
  X
} from 'lucide-react';

const Sidebar = ({ onClose }) => {
  const location = useLocation();
  const { user } = useAuth();
  const [userPlaylists, setUserPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch user's playlists on component mount
  useEffect(() => {
    if (user) {
      fetchUserPlaylists();
    }
  }, [user]);

  const fetchUserPlaylists = async () => {
    try {
      const response = await playlistsAPI.getUserPlaylists(user._id);
      if (response.data.success) {
        setUserPlaylists(response.data.data.playlists || []);
      }
    } catch (error) {
      console.error('Error fetching user playlists:', error);
    } finally {
      setLoading(false);
    }
  };

  // Main navigation items
  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/search', icon: Search, label: 'Search' },
    { path: '/library', icon: Library, label: 'Your Library' },
    { path: '/upload', icon: Upload, label: 'Upload Music' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="w-64 bg-black h-full flex flex-col border-r border-gray-800">
      {/* Header */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-spotify-green flex items-center gap-2">
            <Music size={28} />
            Spotify Clone
          </h1>
          <button
            onClick={onClose}
            className="md:hidden p-1 rounded hover:bg-gray-800 transition-colors"
            data-testid="button-close-sidebar"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        {/* Main navigation */}
        <div className="px-4 mb-6">
          <ul className="space-y-2">
            {navItems.map(({ path, icon: Icon, label }) => (
              <li key={path}>
                <Link
                  to={path}
                  onClick={onClose}
                  className={`
                    flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200
                    ${isActive(path) 
                      ? 'bg-spotify-green/20 text-spotify-green border-l-4 border-spotify-green' 
                      : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                    }
                  `}
                  data-testid={`link-${label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <Icon size={20} />
                  <span className="font-medium">{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* User Info */}
        <div className="px-4 mb-6">
          <Link
            to="/profile"
            onClick={onClose}
            className={`
              flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200
              ${isActive('/profile') 
                ? 'bg-spotify-green/20 text-spotify-green border-l-4 border-spotify-green' 
                : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
              }
            `}
            data-testid="link-profile"
          >
            <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center">
              {user?.profilePicture ? (
                <img 
                  src={user.profilePicture} 
                  alt="Profile" 
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <User size={16} className="text-white" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-gray-400 truncate">@{user?.username}</p>
            </div>
          </Link>
        </div>

        {/* Playlists Section */}
        <div className="px-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
              Playlists
            </h2>
            <Link
              to="/library"
              className="p-1 rounded hover:bg-gray-800 transition-colors"
              title="Create Playlist"
              data-testid="button-create-playlist"
            >
              <Plus size={16} className="text-gray-400 hover:text-white" />
            </Link>
          </div>

          {/* Liked Songs */}
          <Link
            to="/library?tab=liked"
            onClick={onClose}
            className="flex items-center gap-3 px-3 py-2 mb-2 rounded-lg text-gray-300 hover:text-white hover:bg-gray-800/50 transition-all duration-200"
            data-testid="link-liked-songs"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-blue-600 rounded flex items-center justify-center">
              <Heart size={16} className="text-white" />
            </div>
            <span className="font-medium">Liked Songs</span>
          </Link>

          {/* User Playlists */}
          <div className="space-y-1">
            {loading ? (
              <div className="px-3 py-2 text-sm text-gray-400">Loading playlists...</div>
            ) : userPlaylists.length > 0 ? (
              userPlaylists.map((playlist) => (
                <Link
                  key={playlist._id}
                  to={`/playlist/${playlist._id}`}
                  onClick={onClose}
                  className={`
                    flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200
                    ${isActive(`/playlist/${playlist._id}`)
                      ? 'bg-spotify-green/20 text-spotify-green'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                    }
                  `}
                  data-testid={`link-playlist-${playlist._id}`}
                >
                  <div className="w-8 h-8 bg-gray-700 rounded flex items-center justify-center flex-shrink-0">
                    {playlist.coverImage ? (
                      <img 
                        src={playlist.coverImage} 
                        alt={playlist.name}
                        className="w-full h-full rounded object-cover"
                      />
                    ) : (
                      <Music size={14} className="text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{playlist.name}</p>
                    <p className="text-xs text-gray-400 truncate">
                      {playlist.songCount || 0} songs
                    </p>
                  </div>
                </Link>
              ))
            ) : (
              <div className="px-3 py-2 text-sm text-gray-400">
                No playlists yet. Create your first playlist!
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-800">
        <div className="text-xs text-gray-400 text-center">
          <p className="mb-1">Spotify Clone v1.0</p>
          <p>Built with ❤️ using MERN Stack</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;