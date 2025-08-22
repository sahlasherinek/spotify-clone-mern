/**
 * Loading spinner component
 * Reusable loading indicator with different sizes
 */

import React from 'react';

const LoadingSpinner = ({ size = 'medium', color = 'spotify-green' }) => {
  const sizeClasses = {
    small: 'w-4 h-4',
    medium: 'w-8 h-8',
    large: 'w-12 h-12',
  };

  const colorClasses = {
    'spotify-green': 'border-spotify-green',
    white: 'border-white',
    gray: 'border-gray-400',
  };

  return (
    <div className="flex items-center justify-center" data-testid="loading-spinner">
      <div 
        className={`
          ${sizeClasses[size]} 
          border-2 border-gray-800 ${colorClasses[color]} border-t-transparent
          rounded-full animate-spin
        `}
      />
    </div>
  );
};

export default LoadingSpinner;