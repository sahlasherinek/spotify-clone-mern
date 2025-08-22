/**
 * Music Player Context
 * Manages global music player state and functionality
 */

import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { songsAPI } from '../utils/api';
import toast from 'react-hot-toast';

// Create context
const MusicContext = createContext();

// Hook to use music context
export const useMusic = () => {
  const context = useContext(MusicContext);
  if (!context) {
    throw new Error('useMusic must be used within a MusicProvider');
  }
  return context;
};

// Music provider component
export const MusicProvider = ({ children }) => {
  // Player state
  const [currentSong, setCurrentSong] = useState(null);
  const [playlist, setPlaylist] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [repeat, setRepeat] = useState('none'); // 'none', 'one', 'all'
  const [shuffle, setShuffle] = useState(false);
  const [shuffledPlaylist, setShuffledPlaylist] = useState([]);

  // Audio ref
  const audioRef = useRef(null);
  const progressInterval = useRef(null);

  // Initialize audio element
  useEffect(() => {
    if (typeof window !== 'undefined') {
      audioRef.current = new Audio();
      audioRef.current.volume = volume;
      
      // Audio event listeners
      const audio = audioRef.current;
      
      audio.addEventListener('loadstart', handleLoadStart);
      audio.addEventListener('canplay', handleCanPlay);
      audio.addEventListener('play', handlePlay);
      audio.addEventListener('pause', handlePause);
      audio.addEventListener('ended', handleEnded);
      audio.addEventListener('error', handleError);
      audio.addEventListener('loadedmetadata', handleLoadedMetadata);
      
      return () => {
        audio.removeEventListener('loadstart', handleLoadStart);
        audio.removeEventListener('canplay', handleCanPlay);
        audio.removeEventListener('play', handlePlay);
        audio.removeEventListener('pause', handlePause);
        audio.removeEventListener('ended', handleEnded);
        audio.removeEventListener('error', handleError);
        audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
        
        if (progressInterval.current) {
          clearInterval(progressInterval.current);
        }
      };
    }
  }, []);

  // Update volume when volume state changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Audio event handlers
  const handleLoadStart = () => {
    setIsLoading(true);
  };

  const handleCanPlay = () => {
    setIsLoading(false);
  };

  const handlePlay = () => {
    setIsPlaying(true);
    startProgressTracking();
  };

  const handlePause = () => {
    setIsPlaying(false);
    stopProgressTracking();
  };

  const handleEnded = () => {
    setIsPlaying(false);
    stopProgressTracking();
    
    // Handle repeat and next song logic
    if (repeat === 'one') {
      // Repeat current song
      playSong(currentSong, playlist, currentIndex);
    } else {
      // Play next song
      playNext();
    }
  };

  const handleError = (error) => {
    console.error('Audio error:', error);
    setIsLoading(false);
    setIsPlaying(false);
    toast.error('Error playing audio');
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  // Progress tracking
  const startProgressTracking = () => {
    if (progressInterval.current) {
      clearInterval(progressInterval.current);
    }
    
    progressInterval.current = setInterval(() => {
      if (audioRef.current) {
        setProgress(audioRef.current.currentTime);
      }
    }, 1000);
  };

  const stopProgressTracking = () => {
    if (progressInterval.current) {
      clearInterval(progressInterval.current);
      progressInterval.current = null;
    }
  };

  // Shuffle playlist
  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  // Play a song
  const playSong = async (song, newPlaylist = null, index = 0) => {
    try {
      if (!song) return;

      setIsLoading(true);
      
      // Update current song and playlist
      setCurrentSong(song);
      if (newPlaylist) {
        setPlaylist(newPlaylist);
        setCurrentIndex(index);
        
        // Update shuffled playlist if shuffle is enabled
        if (shuffle) {
          const shuffled = shuffleArray(newPlaylist);
          setShuffledPlaylist(shuffled);
        }
      }

      // Set audio source
      const streamUrl = songsAPI.getStreamUrl(song._id);
      audioRef.current.src = streamUrl;
      
      // Load and play
      await audioRef.current.load();
      await audioRef.current.play();
      
    } catch (error) {
      console.error('Play song error:', error);
      setIsLoading(false);
      toast.error('Failed to play song');
    }
  };

  // Toggle play/pause
  const togglePlayPause = async () => {
    if (!audioRef.current || !currentSong) return;

    try {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        await audioRef.current.play();
      }
    } catch (error) {
      console.error('Toggle play/pause error:', error);
      toast.error('Failed to play/pause');
    }
  };

  // Play next song
  const playNext = () => {
    if (!playlist.length) return;

    const currentPlaylist = shuffle ? shuffledPlaylist : playlist;
    let nextIndex = currentIndex + 1;

    // Handle repeat all
    if (nextIndex >= currentPlaylist.length) {
      if (repeat === 'all') {
        nextIndex = 0;
      } else {
        // End of playlist
        setIsPlaying(false);
        return;
      }
    }

    const nextSong = currentPlaylist[nextIndex];
    if (nextSong) {
      setCurrentIndex(nextIndex);
      playSong(nextSong);
    }
  };

  // Play previous song
  const playPrevious = () => {
    if (!playlist.length) return;

    const currentPlaylist = shuffle ? shuffledPlaylist : playlist;
    let prevIndex = currentIndex - 1;

    // Handle wrap around
    if (prevIndex < 0) {
      prevIndex = currentPlaylist.length - 1;
    }

    const prevSong = currentPlaylist[prevIndex];
    if (prevSong) {
      setCurrentIndex(prevIndex);
      playSong(prevSong);
    }
  };

  // Seek to position
  const seekTo = (time) => {
    if (audioRef.current && !isNaN(time)) {
      audioRef.current.currentTime = time;
      setProgress(time);
    }
  };

  // Toggle shuffle
  const toggleShuffle = () => {
    const newShuffle = !shuffle;
    setShuffle(newShuffle);
    
    if (newShuffle && playlist.length > 0) {
      // Create shuffled playlist
      const shuffled = shuffleArray(playlist);
      setShuffledPlaylist(shuffled);
      
      // Find current song in shuffled playlist
      const currentSongIndex = shuffled.findIndex(song => song._id === currentSong?._id);
      if (currentSongIndex !== -1) {
        setCurrentIndex(currentSongIndex);
      }
    }
  };

  // Toggle repeat mode
  const toggleRepeat = () => {
    const modes = ['none', 'all', 'one'];
    const currentModeIndex = modes.indexOf(repeat);
    const nextModeIndex = (currentModeIndex + 1) % modes.length;
    setRepeat(modes[nextModeIndex]);
  };

  // Toggle mute
  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  // Update volume
  const updateVolume = (newVolume) => {
    const clampedVolume = Math.max(0, Math.min(1, newVolume));
    setVolume(clampedVolume);
    if (isMuted) {
      setIsMuted(false);
    }
  };

  // Add song to queue
  const addToQueue = (song) => {
    setPlaylist(prev => [...prev, song]);
    toast.success('Added to queue');
  };

  // Remove song from queue
  const removeFromQueue = (index) => {
    setPlaylist(prev => prev.filter((_, i) => i !== index));
    
    // Adjust current index if necessary
    if (index < currentIndex) {
      setCurrentIndex(prev => prev - 1);
    } else if (index === currentIndex && index >= playlist.length - 1) {
      // Removed current song and it was the last one
      if (playlist.length > 1) {
        setCurrentIndex(0);
        playSong(playlist[0]);
      } else {
        setCurrentSong(null);
        setIsPlaying(false);
      }
    }
  };

  // Clear queue
  const clearQueue = () => {
    setPlaylist([]);
    setCurrentSong(null);
    setCurrentIndex(0);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }
  };

  // Format time helper
  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Context value
  const value = {
    // State
    currentSong,
    playlist,
    currentIndex,
    isPlaying,
    isLoading,
    volume,
    isMuted,
    progress,
    duration,
    repeat,
    shuffle,
    
    // Actions
    playSong,
    togglePlayPause,
    playNext,
    playPrevious,
    seekTo,
    toggleShuffle,
    toggleRepeat,
    toggleMute,
    updateVolume,
    addToQueue,
    removeFromQueue,
    clearQueue,
    
    // Helpers
    formatTime,
  };

  return (
    <MusicContext.Provider value={value}>
      {children}
    </MusicContext.Provider>
  );
};