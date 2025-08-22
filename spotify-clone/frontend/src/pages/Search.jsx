/**
 * Search Page
 * Advanced search functionality for songs, artists, and playlists
 */

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMusic } from '../context/MusicContext';
import { songsAPI, playlistsAPI } from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  Search as SearchIcon, 
  Filter, 
  Play, 
  Pause, 
  Music,
  User,
  Heart,
  Clock
} from 'lucide-react';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { playSong, currentSong, isPlaying } = useMusic();
  
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [filter, setFilter] = useState('all');
  const [genre, setGenre] = useState('');
  const [results, setResults] = useState({
    songs: [],
    playlists: []
  });
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const genres = [
    'all', 'pop', 'rock', 'hip-hop', 'jazz', 'classical', 
    'electronic', 'country', 'reggae', 'blues', 'folk'
  ];

  const filters = [
    { value: 'all', label: 'All' },
    { value: 'songs', label: 'Songs' },
    { value: 'playlists', label: 'Playlists' },
    { value: 'popular', label: 'Popular' },
    { value: 'recent', label: 'Recent' }
  ];

  // Load initial search if query parameter exists
  useEffect(() => {
    const initialQuery = searchParams.get('q');
    if (initialQuery) {
      setQuery(initialQuery);
      performSearch(initialQuery);
    }
  }, []);

  // Perform search
  const performSearch = async (searchQuery = query) => {
    if (!searchQuery.trim() && filter === 'all') return;
    
    setLoading(true);
    setHasSearched(true);
    
    try {
      const searchParams = {
        search: searchQuery.trim(),
        genre: genre === 'all' ? '' : genre,
        limit: 20
      };

      // Add special filters
      if (filter === 'popular') {
        searchParams.sortBy = 'playCount';
        searchParams.sortOrder = 'desc';
      } else if (filter === 'recent') {
        searchParams.sortBy = 'createdAt';
        searchParams.sortOrder = 'desc';
      }

      const promises = [];

      // Search songs if filter allows
      if (filter === 'all' || filter === 'songs' || filter === 'popular' || filter === 'recent') {
        promises.push(songsAPI.getAllSongs(searchParams));
      }

      // Search playlists if filter allows
      if (filter === 'all' || filter === 'playlists') {
        promises.push(playlistsAPI.getAllPlaylists(searchParams));
      }

      const responses = await Promise.all(promises);
      
      const newResults = { songs: [], playlists: [] };
      
      if (filter === 'all' || filter === 'songs' || filter === 'popular' || filter === 'recent') {
        const songsResponse = responses[0];
        if (songsResponse.data.success) {
          newResults.songs = songsResponse.data.data.songs;
        }
      }

      if (filter === 'all' || filter === 'playlists') {
        const playlistsIndex = (filter === 'all' || filter === 'songs' || filter === 'popular' || filter === 'recent') ? 1 : 0;
        const playlistsResponse = responses[playlistsIndex];
        if (playlistsResponse && playlistsResponse.data.success) {
          newResults.playlists = playlistsResponse.data.data.playlists;
        }
      }

      setResults(newResults);

    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle search submit
  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchParams({ q: query.trim() });
    }
    performSearch();
  };

  // Handle filter change
  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
    if (hasSearched) {
      performSearch();
    }
  };

  // Handle genre change
  const handleGenreChange = (newGenre) => {
    setGenre(newGenre);
    if (hasSearched) {
      performSearch();
    }
  };

  // Handle song play
  const handlePlaySong = (song, playlist, index = 0) => {
    playSong(song, playlist, index);
  };

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-6">Search</h1>
        
        {/* Search Form */}
        <form onSubmit={handleSearch} className="mb-6">
          <div className="relative max-w-2xl">
            <SearchIcon 
              size={20} 
              className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" 
            />
            <input
              type="text"
              placeholder="What do you want to listen to?"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-gray-800 border border-gray-600 rounded-full text-white placeholder-gray-400 focus:outline-none focus:border-spotify-green focus:ring-2 focus:ring-spotify-green/20 transition-colors text-lg"
              data-testid="input-search-query"
            />
          </div>
        </form>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 items-center">
          {/* Content Filter */}
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-400" />
            <div className="flex gap-2">
              {filters.map((filterOption) => (
                <button
                  key={filterOption.value}
                  onClick={() => handleFilterChange(filterOption.value)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    filter === filterOption.value
                      ? 'bg-spotify-green text-black'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                  data-testid={`filter-${filterOption.value}`}
                >
                  {filterOption.label}
                </button>
              ))}
            </div>
          </div>

          {/* Genre Filter */}
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Genre:</span>
            <select
              value={genre}
              onChange={(e) => handleGenreChange(e.target.value)}
              className="bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-spotify-green"
              data-testid="select-genre"
            >
              {genres.map((genreOption) => (
                <option key={genreOption} value={genreOption}>
                  {genreOption.charAt(0).toUpperCase() + genreOption.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="large" />
        </div>
      )}

      {/* Search Results */}
      {!loading && hasSearched && (
        <div className="space-y-8">
          {/* Songs Results */}
          {results.songs.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <Music size={24} className="text-spotify-green" />
                Songs ({results.songs.length})
              </h2>
              
              <div className="space-y-2">
                {results.songs.map((song, index) => (
                  <div
                    key={song._id}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-800/50 transition-colors group cursor-pointer"
                    onClick={() => handlePlaySong(song, results.songs, index)}
                    data-testid={`search-song-${index}`}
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
                      <p className="text-sm text-gray-400 truncate">{song.artist}</p>
                    </div>

                    {/* Album */}
                    <div className="hidden md:block min-w-0 w-40">
                      <p className="text-sm text-gray-400 truncate">{song.album}</p>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-4 text-sm text-gray-400">
                      <div className="flex items-center gap-1">
                        <Heart size={14} />
                        <span>{song.likeCount}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span>{song.playCount} plays</span>
                      </div>
                    </div>

                    {/* Duration */}
                    <div className="w-12 text-right">
                      <span className="text-sm text-gray-400">{song.formattedDuration}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Playlists Results */}
          {results.playlists.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <User size={24} className="text-spotify-green" />
                Playlists ({results.playlists.length})
              </h2>
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {results.playlists.map((playlist) => (
                  <div
                    key={playlist._id}
                    className="bg-gray-800/30 rounded-lg p-4 hover:bg-gray-700/50 transition-all duration-200 cursor-pointer group"
                    onClick={() => window.location.href = `/playlist/${playlist._id}`}
                    data-testid={`search-playlist-${playlist._id}`}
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
                          e.stopPropagation();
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
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* No Results */}
          {results.songs.length === 0 && results.playlists.length === 0 && (
            <div className="text-center py-12">
              <SearchIcon size={48} className="text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No results found</h3>
              <p className="text-gray-400 mb-6">
                Try searching with different keywords or check your spelling
              </p>
              
              {/* Search Suggestions */}
              <div className="max-w-md mx-auto">
                <h4 className="text-lg font-medium text-white mb-4">Try searching for:</h4>
                <div className="flex flex-wrap gap-2 justify-center">
                  {['Popular songs', 'Rock music', 'Latest hits', 'Chill playlists'].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => {
                        setQuery(suggestion);
                        performSearch(suggestion);
                      }}
                      className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-full text-sm transition-colors"
                      data-testid={`suggestion-${suggestion.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Initial State */}
      {!hasSearched && !loading && (
        <div className="text-center py-12">
          <SearchIcon size={48} className="text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Start searching</h3>
          <p className="text-gray-400 mb-6">
            Find your favorite songs, artists, and playlists
          </p>
          
          {/* Popular Categories */}
          <div className="max-w-2xl mx-auto">
            <h4 className="text-lg font-medium text-white mb-4">Browse by genre:</h4>
            <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
              {genres.slice(1).map((genreOption) => (
                <button
                  key={genreOption}
                  onClick={() => {
                    setGenre(genreOption);
                    setFilter('all');
                    performSearch('');
                  }}
                  className="p-4 bg-gradient-to-br from-gray-800 to-gray-700 rounded-lg hover:from-gray-700 hover:to-gray-600 transition-all duration-200 text-center"
                  data-testid={`genre-button-${genreOption}`}
                >
                  <Music size={24} className="mx-auto mb-2 text-spotify-green" />
                  <span className="text-sm font-medium text-white capitalize">{genreOption}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Search;