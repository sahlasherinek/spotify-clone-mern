/**
 * Top navigation bar component
 * Contains search, user profile, and navigation controls
 */

import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  User, 
  Settings, 
  LogOut,
  Bell
} from 'lucide-react';

const TopBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Handle search
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Handle logout
  const handleLogout = () => {
    logout();
    setShowProfileMenu(false);
  };

  // Navigation handlers
  const goBack = () => {
    window.history.back();
  };

  const goForward = () => {
    window.history.forward();
  };

  return (
    <header className="bg-black/90 backdrop-blur-sm border-b border-gray-800 p-4">
      <div className="flex items-center justify-between">
        {/* Navigation Controls */}
        <div className="flex items-center gap-4">
          {/* Back/Forward buttons */}
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={goBack}
              className="p-2 rounded-full bg-gray-800 hover:bg-gray-700 transition-colors"
              data-testid="button-back"
              title="Go back"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={goForward}
              className="p-2 rounded-full bg-gray-800 hover:bg-gray-700 transition-colors"
              data-testid="button-forward"
              title="Go forward"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex-1 max-w-md">
            <div className="relative">
              <Search 
                size={20} 
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" 
              />
              <input
                type="text"
                placeholder="Search for songs, artists, playlists..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-600 rounded-full text-white placeholder-gray-400 focus:outline-none focus:border-spotify-green focus:ring-1 focus:ring-spotify-green transition-colors"
                data-testid="input-search"
              />
            </div>
          </form>
        </div>

        {/* Right side - User controls */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <button
            className="p-2 rounded-full hover:bg-gray-800 transition-colors relative"
            data-testid="button-notifications"
            title="Notifications"
          >
            <Bell size={20} />
            {/* Notification badge */}
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
          </button>

          {/* User Profile Menu */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-2 p-2 rounded-full hover:bg-gray-800 transition-colors"
              data-testid="button-profile-menu"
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
              <span className="hidden md:block font-medium text-sm">
                {user?.firstName} {user?.lastName}
              </span>
            </button>

            {/* Profile Dropdown Menu */}
            {showProfileMenu && (
              <>
                {/* Overlay to close menu */}
                <div 
                  className="fixed inset-0 z-10"
                  onClick={() => setShowProfileMenu(false)}
                />
                
                {/* Menu */}
                <div className="absolute right-0 top-full mt-2 w-48 bg-gray-800 rounded-lg shadow-lg border border-gray-700 z-20">
                  <div className="p-3 border-b border-gray-700">
                    <p className="font-medium text-white">{user?.firstName} {user?.lastName}</p>
                    <p className="text-sm text-gray-400">@{user?.username}</p>
                    <p className="text-xs text-gray-500">{user?.email}</p>
                  </div>
                  
                  <div className="py-2">
                    <button
                      onClick={() => {
                        navigate('/profile');
                        setShowProfileMenu(false);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-gray-700 transition-colors flex items-center gap-2"
                      data-testid="button-view-profile"
                    >
                      <User size={16} />
                      View Profile
                    </button>
                    
                    <button
                      onClick={() => {
                        navigate('/settings');
                        setShowProfileMenu(false);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-gray-700 transition-colors flex items-center gap-2"
                      data-testid="button-settings"
                    >
                      <Settings size={16} />
                      Settings
                    </button>
                    
                    <hr className="border-gray-700 my-2" />
                    
                    <button
                      onClick={handleLogout}
                      className="w-full px-3 py-2 text-left hover:bg-gray-700 transition-colors flex items-center gap-2 text-red-400"
                      data-testid="button-logout"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Page Title (for mobile) */}
      <div className="md:hidden mt-4">
        <h1 className="text-xl font-bold">
          {location.pathname === '/' && 'Home'}
          {location.pathname === '/search' && 'Search'}
          {location.pathname === '/library' && 'Your Library'}
          {location.pathname === '/upload' && 'Upload Music'}
          {location.pathname === '/profile' && 'Profile'}
          {location.pathname.startsWith('/playlist/') && 'Playlist'}
          {location.pathname.startsWith('/artist/') && 'Artist'}
        </h1>
      </div>
    </header>
  );
};

export default TopBar;