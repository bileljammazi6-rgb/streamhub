import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Play, Film, Tv, Clock, Star } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Movie, Series } from '../../types/movies';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

interface SearchResult {
  id: string;
  title: string;
  type: 'movie' | 'series';
  poster_path: string | null;
  vote_average: number | null;
  release_date?: string | null;
  first_air_date?: string | null;
  overview: string | null;
  watch_links: string[];
}

interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  className?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({ 
  onSearch, 
  placeholder = "Search movies and series...",
  className = ""
}) => {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const loadRecentSearches = () => {
      const saved = localStorage.getItem('recentSearches');
      if (saved) {
        setRecentSearches(JSON.parse(saved));
      }
    };
    loadRecentSearches();
  }, []);

  const saveRecentSearch = (searchTerm: string) => {
    const updated = [searchTerm, ...recentSearches.filter(s => s !== searchTerm)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  const performSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    try {
      // Search in movies
      const { data: movies } = await supabase
        .from('movies')
        .select('*')
        .ilike('title', `%${searchQuery}%`)
        .limit(5);

      // Search in series
      const { data: series } = await supabase
        .from('series')
        .select('*')
        .ilike('title', `%${searchQuery}%`)
        .limit(5);

      const combinedResults: SearchResult[] = [
        ...(movies || []).map(m => ({
          ...m,
          type: 'movie' as const,
          release_date: m.release_date
        })),
        ...(series || []).map(s => ({
          ...s,
          type: 'series' as const,
          first_air_date: s.first_air_date
        }))
      ];

      setResults(combinedResults);
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Search failed');
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query.trim()) {
        performSearch(query);
        setShowResults(true);
      } else {
        setResults([]);
        setShowResults(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query]);

  const handleSearch = (searchTerm: string) => {
    setQuery(searchTerm);
    onSearch(searchTerm);
    saveRecentSearch(searchTerm);
    setShowResults(false);
  };

  const handleResultClick = (result: SearchResult) => {
    if (result.watch_links && result.watch_links.length > 0) {
      window.open(result.watch_links[0], '_blank');
      // Add to watch history
      addToWatchHistory(result);
    }
    setShowResults(false);
  };

  const addToWatchHistory = async (result: SearchResult) => {
    if (!user) return;

    try {
      await supabase
        .from('user_watch_history')
        .insert({
          user_id: user.id,
          content_type: result.type === 'series' ? 'episode' : 'movie',
          content_id: result.id,
          content_title: result.title,
          progress: 0
        });
    } catch (error) {
      console.error('Error adding to watch history:', error);
    }
  };

  const getImageUrl = (path: string | null) => {
    if (path) {
      return `https://image.tmdb.org/t/p/w200${path}`;
    }
    return 'https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=200';
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '';
    try {
      return new Date(dateString).getFullYear().toString();
    } catch {
      return '';
    }
  };

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setShowResults(true)}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-3 bg-gray-800 text-white rounded-lg border border-gray-700 focus:border-blue-500 focus:outline-none"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Search Results Dropdown */}
      <AnimatePresence>
        {showResults && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 bg-gray-800 rounded-lg border border-gray-700 shadow-xl z-50 max-h-96 overflow-y-auto"
          >
            {isSearching ? (
              <div className="p-4 text-center text-gray-400">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto mb-2"></div>
                Searching...
              </div>
            ) : query.trim() ? (
              <>
                {results.length > 0 ? (
                  <div className="py-2">
                    {results.map((result) => (
                      <motion.div
                        key={`${result.type}-${result.id}`}
                        whileHover={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}
                        className="flex items-center space-x-3 p-3 cursor-pointer hover:bg-blue-500 hover:bg-opacity-10 transition-colors"
                        onClick={() => handleResultClick(result)}
                      >
                        <img
                          src={getImageUrl(result.poster_path)}
                          alt={result.title}
                          className="w-12 h-16 object-cover rounded"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <h4 className="text-white font-medium truncate">{result.title}</h4>
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              result.type === 'series' ? 'bg-purple-600 text-white' : 'bg-blue-600 text-white'
                            }`}>
                              {result.type === 'series' ? <Tv className="w-3 h-3 inline mr-1" /> : <Film className="w-3 h-3 inline mr-1" />}
                              {result.type === 'series' ? 'TV' : 'Movie'}
                            </span>
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-gray-400 mt-1">
                            {result.vote_average && (
                              <div className="flex items-center space-x-1">
                                <Star className="w-3 h-3 text-yellow-500" />
                                <span>{result.vote_average.toFixed(1)}</span>
                              </div>
                            )}
                            <div className="flex items-center space-x-1">
                              <Clock className="w-3 h-3" />
                              <span>{formatDate(result.release_date || result.first_air_date)}</span>
                            </div>
                          </div>
                        </div>
                        {result.watch_links && result.watch_links.length > 0 && (
                          <Play className="w-4 h-4 text-blue-400" />
                        )}
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-gray-400">
                    No results found for "{query}"
                  </div>
                )}
              </>
            ) : (
              <div className="py-2">
                {recentSearches.length > 0 && (
                  <div className="px-3 py-2 text-sm text-gray-400 border-b border-gray-700">
                    Recent Searches
                  </div>
                )}
                {recentSearches.map((search, index) => (
                  <div
                    key={index}
                    onClick={() => handleSearch(search)}
                    className="flex items-center space-x-3 p-3 cursor-pointer hover:bg-gray-700 transition-colors"
                  >
                    <Search className="w-4 h-4 text-gray-400" />
                    <span className="text-white">{search}</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
