/**
 * Music Player Component
 * Global music player with controls, progress bar, and queue management
 */

import React, { useState } from 'react';
import { useMusic } from '../context/MusicContext';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  VolumeX, 
  Repeat, 
  Shuffle,
  Heart,
  List,
  Music
} from 'lucide-react';

const MusicPlayer = () => {
  const {
    currentSong,
    isPlaying,
    isLoading,
    volume,
    isMuted,
    progress,
    duration,
    repeat,
    shuffle,
    playlist,
    togglePlayPause,
    playNext,
    playPrevious,
    seekTo,
    toggleShuffle,
    toggleRepeat,
    toggleMute,
    updateVolume,
    formatTime
  } = useMusic();

  const [showQueue, setShowQueue] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);

  // Don't render if no current song
  if (!currentSong) {
    return null;
  }

  // Handle progress bar change
  const handleProgressChange = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    const newTime = percentage * duration;
    seekTo(newTime);
  };

  // Handle volume change
  const handleVolumeChange = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, clickX / rect.width));
    updateVolume(percentage);
  };

  const progressPercentage = duration > 0 ? (progress / duration) * 100 : 0;

  return (
    <>
      {/* Main Player Bar */}
      <div className="bg-gray-900 border-t border-gray-800 p-4">
        <div className="flex items-center justify-between max-w-screen-xl mx-auto">
          {/* Song Info */}
          <div className="flex items-center gap-4 flex-1 min-w-0">
            {/* Album Art */}
            <div className="w-14 h-14 bg-gray-700 rounded-lg overflow-hidden flex-shrink-0">
              {currentSong.coverImage ? (
                <img 
                  src={currentSong.coverImage} 
                  alt={currentSong.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Music size={20} className="text-gray-400" />
                </div>
              )}
            </div>

            {/* Song Details */}
            <div className="flex-1 min-w-0">
              <h3 
                className="font-medium text-white truncate cursor-pointer hover:underline"
                data-testid="text-current-song-title"
              >
                {currentSong.title}
              </h3>
              <p 
                className="text-sm text-gray-400 truncate cursor-pointer hover:underline"
                data-testid="text-current-song-artist"
              >
                {currentSong.artist}
              </p>
            </div>

            {/* Like Button */}
            <button
              className="p-2 rounded-full hover:bg-gray-800 transition-colors"
              data-testid="button-like-current-song"
              title="Like this song"
            >
              <Heart size={20} className="text-gray-400 hover:text-red-500" />
            </button>
          </div>

          {/* Player Controls */}
          <div className="flex flex-col items-center gap-2 flex-1 max-w-md">
            {/* Control Buttons */}
            <div className="flex items-center gap-4">
              {/* Shuffle */}
              <button
                onClick={toggleShuffle}
                className={`p-2 rounded-full transition-colors ${
                  shuffle 
                    ? 'text-spotify-green bg-spotify-green/20' 
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
                data-testid="button-shuffle"
                title="Toggle shuffle"
              >
                <Shuffle size={18} />
              </button>

              {/* Previous */}
              <button
                onClick={playPrevious}
                className="p-2 rounded-full hover:bg-gray-800 transition-colors"
                data-testid="button-previous"
                title="Previous song"
              >
                <SkipBack size={20} />
              </button>

              {/* Play/Pause */}
              <button
                onClick={togglePlayPause}
                disabled={isLoading}
                className="w-12 h-12 bg-white rounded-full flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50"
                data-testid="button-play-pause"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-gray-400 border-t-black rounded-full animate-spin" />
                ) : isPlaying ? (
                  <Pause size={20} className="text-black ml-1" />
                ) : (
                  <Play size={20} className="text-black ml-1" />
                )}
              </button>

              {/* Next */}
              <button
                onClick={playNext}
                className="p-2 rounded-full hover:bg-gray-800 transition-colors"
                data-testid="button-next"
                title="Next song"
              >
                <SkipForward size={20} />
              </button>

              {/* Repeat */}
              <button
                onClick={toggleRepeat}
                className={`p-2 rounded-full transition-colors relative ${
                  repeat !== 'none' 
                    ? 'text-spotify-green bg-spotify-green/20' 
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
                data-testid="button-repeat"
                title={`Repeat: ${repeat}`}
              >
                <Repeat size={18} />
                {repeat === 'one' && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-spotify-green rounded-full text-xs flex items-center justify-center text-black font-bold">
                    1
                  </span>
                )}
              </button>
            </div>

            {/* Progress Bar */}
            <div className="flex items-center gap-2 w-full">
              <span className="text-xs text-gray-400 min-w-[40px]" data-testid="text-current-time">
                {formatTime(progress)}
              </span>
              
              <div 
                className="flex-1 h-1 bg-gray-600 rounded-full cursor-pointer group"
                onClick={handleProgressChange}
                data-testid="progress-bar"
              >
                <div 
                  className="h-full bg-white rounded-full relative group-hover:bg-spotify-green transition-colors"
                  style={{ width: `${progressPercentage}%` }}
                >
                  <div className="absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
              
              <span className="text-xs text-gray-400 min-w-[40px]" data-testid="text-duration">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          {/* Volume and Queue Controls */}
          <div className="flex items-center gap-4 flex-1 justify-end">
            {/* Queue */}
            <button
              onClick={() => setShowQueue(!showQueue)}
              className={`p-2 rounded-full transition-colors hidden md:block ${
                showQueue 
                  ? 'text-spotify-green bg-spotify-green/20' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
              data-testid="button-queue"
              title="Show queue"
            >
              <List size={18} />
            </button>

            {/* Volume Controls */}
            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={toggleMute}
                className="p-2 rounded-full hover:bg-gray-800 transition-colors"
                data-testid="button-mute"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX size={18} />
                ) : (
                  <Volume2 size={18} />
                )}
              </button>

              {/* Volume Slider */}
              <div className="w-20">
                <div 
                  className="h-1 bg-gray-600 rounded-full cursor-pointer group"
                  onClick={handleVolumeChange}
                  data-testid="volume-slider"
                >
                  <div 
                    className="h-full bg-white rounded-full relative group-hover:bg-spotify-green transition-colors"
                    style={{ width: `${isMuted ? 0 : volume * 100}%` }}
                  >
                    <div className="absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Queue Panel */}
      {showQueue && (
        <div className="fixed bottom-24 right-4 w-80 max-h-96 bg-gray-800 rounded-lg shadow-xl border border-gray-700 overflow-hidden z-50">
          <div className="p-4 border-b border-gray-700">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Queue</h3>
              <button
                onClick={() => setShowQueue(false)}
                className="p-1 rounded hover:bg-gray-700 transition-colors"
                data-testid="button-close-queue"
              >
                ✕
              </button>
            </div>
          </div>
          
          <div className="overflow-y-auto max-h-80">
            {playlist.length > 0 ? (
              <div className="p-2">
                {playlist.map((song, index) => (
                  <div 
                    key={`${song._id}-${index}`}
                    className={`p-2 rounded hover:bg-gray-700 transition-colors cursor-pointer ${
                      song._id === currentSong._id ? 'bg-gray-700' : ''
                    }`}
                    data-testid={`queue-item-${index}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-600 rounded overflow-hidden">
                        {song.coverImage ? (
                          <img 
                            src={song.coverImage} 
                            alt={song.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Music size={12} className="text-gray-400" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{song.title}</p>
                        <p className="text-xs text-gray-400 truncate">{song.artist}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-gray-400">
                No songs in queue
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default MusicPlayer;