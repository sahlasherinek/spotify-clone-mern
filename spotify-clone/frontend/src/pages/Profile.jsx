/**
 * Profile Page
 * User profile with stats, settings, and account management
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  User, 
  Edit3, 
  Settings, 
  Music, 
  Heart, 
  Users, 
  Upload,
  Check,
  X,
  Camera
} from 'lucide-react';

const Profile = () => {
  const { user, updateProfile, changePassword, loading } = useAuth();
  
  const [activeSection, setActiveSection] = useState('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  
  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    favoriteGenres: user?.favoriteGenres || []
  });
  
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const genres = [
    'pop', 'rock', 'hip-hop', 'jazz', 'classical', 
    'electronic', 'country', 'reggae', 'blues', 'folk'
  ];

  const sections = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  // Handle profile form changes
  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle genre toggle
  const handleGenreToggle = (genre) => {
    setProfileForm(prev => ({
      ...prev,
      favoriteGenres: prev.favoriteGenres.includes(genre)
        ? prev.favoriteGenres.filter(g => g !== genre)
        : [...prev.favoriteGenres, genre]
    }));
  };

  // Handle password form changes
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Save profile changes
  const handleSaveProfile = async () => {
    setSubmitting(true);
    
    try {
      const result = await updateProfile(profileForm);
      if (result.success) {
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Profile update error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  // Cancel profile editing
  const handleCancelEdit = () => {
    setProfileForm({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      favoriteGenres: user?.favoriteGenres || []
    });
    setIsEditing(false);
  };

  // Handle password change
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    // Validate passwords
    const newErrors = {};
    if (!passwordForm.currentPassword) {
      newErrors.currentPassword = 'Current password is required';
    }
    if (!passwordForm.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (passwordForm.newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters';
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    
    try {
      const result = await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      
      if (result.success) {
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        setShowPasswordForm(false);
        setErrors({});
      }
    } catch (error) {
      console.error('Password change error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Profile</h1>
        <p className="text-gray-400">Manage your account and preferences</p>
      </div>

      {/* Navigation */}
      <div className="flex gap-2 border-b border-gray-800">
        {sections.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveSection(id)}
            className={`flex items-center gap-2 px-4 py-3 rounded-t-lg font-medium transition-colors ${
              activeSection === id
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

      {/* Overview Section */}
      {activeSection === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-gray-800/50 rounded-2xl p-6 text-center">
              {/* Profile Picture */}
              <div className="relative w-32 h-32 mx-auto mb-4">
                <div className="w-full h-full bg-gradient-primary rounded-full flex items-center justify-center overflow-hidden">
                  {user?.profilePicture ? (
                    <img 
                      src={user.profilePicture} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User size={48} className="text-white" />
                  )}
                </div>
                <button className="absolute bottom-0 right-0 w-10 h-10 bg-spotify-green rounded-full flex items-center justify-center hover:bg-green-600 transition-colors">
                  <Camera size={16} className="text-black" />
                </button>
              </div>

              {/* User Info */}
              <h2 className="text-2xl font-bold text-white mb-1">
                {user?.firstName} {user?.lastName}
              </h2>
              <p className="text-gray-400 mb-1">@{user?.username}</p>
              <p className="text-sm text-gray-500 mb-4">{user?.email}</p>

              {/* Edit Profile Button */}
              <button
                onClick={() => setIsEditing(true)}
                className="btn-primary w-full flex items-center justify-center gap-2"
                data-testid="button-edit-profile"
              >
                <Edit3 size={18} />
                Edit Profile
              </button>
            </div>
          </div>

          {/* Stats and Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-800/50 rounded-lg p-4 text-center">
                <Music size={24} className="text-spotify-green mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">{user?.playlists?.length || 0}</p>
                <p className="text-sm text-gray-400">Playlists</p>
              </div>

              <div className="bg-gray-800/50 rounded-lg p-4 text-center">
                <Heart size={24} className="text-red-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">{user?.likedSongs?.length || 0}</p>
                <p className="text-sm text-gray-400">Liked Songs</p>
              </div>

              <div className="bg-gray-800/50 rounded-lg p-4 text-center">
                <Users size={24} className="text-blue-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">{user?.followers?.length || 0}</p>
                <p className="text-sm text-gray-400">Followers</p>
              </div>

              <div className="bg-gray-800/50 rounded-lg p-4 text-center">
                <Upload size={24} className="text-purple-500 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">0</p>
                <p className="text-sm text-gray-400">Uploads</p>
              </div>
            </div>

            {/* Favorite Genres */}
            <div className="bg-gray-800/50 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">Favorite Genres</h3>
              {user?.favoriteGenres?.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {user.favoriteGenres.map((genre) => (
                    <span
                      key={genre}
                      className="px-3 py-1 bg-spotify-green/20 text-spotify-green rounded-full text-sm font-medium"
                    >
                      {genre.charAt(0).toUpperCase() + genre.slice(1)}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400">No favorite genres selected</p>
              )}
            </div>

            {/* Account Info */}
            <div className="bg-gray-800/50 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">Account Information</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Member since</span>
                  <span className="text-white">
                    {new Date(user?.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Subscription</span>
                  <span className="text-white capitalize">{user?.subscriptionType || 'Free'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Account Status</span>
                  <span className="text-green-500">Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Settings Section */}
      {activeSection === 'settings' && (
        <div className="max-w-2xl space-y-6">
          {/* Account Settings */}
          <div className="bg-gray-800/50 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-white">Account Settings</h3>
              {!showPasswordForm && (
                <button
                  onClick={() => setShowPasswordForm(true)}
                  className="text-spotify-green hover:underline"
                  data-testid="button-change-password"
                >
                  Change Password
                </button>
              )}
            </div>

            {/* Password Change Form */}
            {showPasswordForm && (
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div>
                  <label htmlFor="currentPassword" className="form-label">
                    Current Password
                  </label>
                  <input
                    type="password"
                    id="currentPassword"
                    name="currentPassword"
                    value={passwordForm.currentPassword}
                    onChange={handlePasswordChange}
                    className={`form-input ${errors.currentPassword ? 'border-red-500' : ''}`}
                    data-testid="input-current-password"
                  />
                  {errors.currentPassword && (
                    <p className="text-red-500 text-sm mt-1">{errors.currentPassword}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="newPassword" className="form-label">
                    New Password
                  </label>
                  <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                    className={`form-input ${errors.newPassword ? 'border-red-500' : ''}`}
                    data-testid="input-new-password"
                  />
                  {errors.newPassword && (
                    <p className="text-red-500 text-sm mt-1">{errors.newPassword}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="form-label">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                    className={`form-input ${errors.confirmPassword ? 'border-red-500' : ''}`}
                    data-testid="input-confirm-password"
                  />
                  {errors.confirmPassword && (
                    <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>
                  )}
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary flex items-center gap-2 disabled:opacity-50"
                    data-testid="button-save-password"
                  >
                    {submitting ? <LoadingSpinner size="small" color="white" /> : <Check size={16} />}
                    Save Password
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordForm(false);
                      setErrors({});
                      setPasswordForm({
                        currentPassword: '',
                        newPassword: '',
                        confirmPassword: ''
                      });
                    }}
                    className="btn-secondary"
                    data-testid="button-cancel-password"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {!showPasswordForm && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Email</span>
                  <span className="text-white">{user?.email}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Username</span>
                  <span className="text-white">@{user?.username}</span>
                </div>
              </div>
            )}
          </div>

          {/* Privacy Settings */}
          <div className="bg-gray-800/50 rounded-2xl p-6">
            <h3 className="text-xl font-bold text-white mb-4">Privacy Settings</h3>
            <div className="space-y-4">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-white">Make profile public</span>
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-5 h-5 rounded border-gray-600 bg-gray-800 text-spotify-green focus:ring-spotify-green"
                />
              </label>
              
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-white">Show recently played</span>
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-5 h-5 rounded border-gray-600 bg-gray-800 text-spotify-green focus:ring-spotify-green"
                />
              </label>
              
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-white">Allow followers to see playlists</span>
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-5 h-5 rounded border-gray-600 bg-gray-800 text-spotify-green focus:ring-spotify-green"
                />
              </label>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-red-900/20 border border-red-800 rounded-2xl p-6">
            <h3 className="text-xl font-bold text-red-400 mb-4">Danger Zone</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-white font-medium">Delete Account</p>
                  <p className="text-gray-400 text-sm">Permanently delete your account and all data</p>
                </div>
                <button className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors">
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {isEditing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-white mb-6">Edit Profile</h3>
            
            <div className="space-y-4">
              {/* First Name */}
              <div>
                <label htmlFor="firstName" className="form-label">
                  First Name
                </label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={profileForm.firstName}
                  onChange={handleProfileChange}
                  className="form-input"
                  data-testid="input-edit-first-name"
                />
              </div>

              {/* Last Name */}
              <div>
                <label htmlFor="lastName" className="form-label">
                  Last Name
                </label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={profileForm.lastName}
                  onChange={handleProfileChange}
                  className="form-input"
                  data-testid="input-edit-last-name"
                />
              </div>

              {/* Favorite Genres */}
              <div>
                <label className="form-label">
                  Favorite Genres
                </label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {genres.map((genre) => (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => handleGenreToggle(genre)}
                      className={`p-2 rounded-lg border transition-all duration-200 flex items-center justify-center gap-2 text-sm ${
                        profileForm.favoriteGenres.includes(genre)
                          ? 'bg-spotify-green/20 border-spotify-green text-spotify-green'
                          : 'bg-gray-700 border-gray-600 text-gray-300 hover:border-gray-500'
                      }`}
                      data-testid={`button-edit-genre-${genre}`}
                    >
                      {profileForm.favoriteGenres.includes(genre) && <Check size={14} />}
                      {genre.charAt(0).toUpperCase() + genre.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-end mt-6">
              <button
                onClick={handleCancelEdit}
                className="btn-secondary flex items-center gap-2"
                data-testid="button-cancel-edit"
              >
                <X size={16} />
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                disabled={submitting}
                className="btn-primary flex items-center gap-2 disabled:opacity-50"
                data-testid="button-save-profile"
              >
                {submitting ? <LoadingSpinner size="small" color="white" /> : <Check size={16} />}
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;