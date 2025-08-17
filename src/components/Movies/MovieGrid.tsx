import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, SortAsc, SortDesc, Calendar, Star, Eye, Grid, List } from 'lucide-react';
import { MovieCard } from './MovieCard';
import { Movie, Series } from '../../types/movies';

interface MovieGridProps {
  movies?: Movie[];
  series?: Series[];
  title?: string;
  showFilters?: boolean;
  viewMode?: 'grid' | 'list';
  onMovieSelect?: (movie: Movie) => void;
  onSeriesSelect?: (series: Series) => void;
}

type SortOption = 'date' | 'title' | 'rating' | 'views';
type SortOrder = 'asc' | 'desc';
type ViewMode = 'grid' | 'list';
type ContentType = 'all' | 'movies' | 'series';

export const MovieGrid: React.FC<MovieGridProps> = ({ 
  movies = [], 
  series = [], 
  title = "Content", 
  showFilters = true,
  viewMode: propViewMode = 'grid',
  onMovieSelect,
  onSeriesSelect
}) => {
  const [sortBy, setSortBy] = useState<SortOption>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [viewMode, setViewMode] = useState<ViewMode>(propViewMode);
  const [contentType, setContentType] = useState<ContentType>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);

  // Combine and sort content
  const sortedContent = useMemo(() => {
    let content: any[] = [];
    
    if (contentType === 'all' || contentType === 'movies') {
      content.push(...movies.map(movie => ({ ...movie, type: 'movie' as const })));
    }
    
    if (contentType === 'all' || contentType === 'series') {
      content.push(...series.map(show => ({ ...show, type: 'series' as const })));
    }

    // Filter by search term
    if (searchTerm) {
      content = content.filter(item => 
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.overview && item.overview.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Sort content
    content.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'date':
          aValue = a.release_date || a.first_air_date || new Date(0);
          bValue = b.release_date || b.first_air_date || new Date(0);
          break;
        case 'title':
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case 'rating':
          aValue = a.vote_average || 0;
          bValue = b.vote_average || 0;
          break;
        case 'views':
          aValue = a.view_count || 0;
          bValue = b.view_count || 0;
          break;
        default:
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return content;
  }, [movies, series, sortBy, sortOrder, contentType, searchTerm]);

  const toggleSortOrder = () => {
    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
  };

  const getSortIcon = () => {
    return sortOrder === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />;
  };

  const getSortLabel = () => {
    switch (sortBy) {
      case 'date': return 'Date';
      case 'title': return 'Title';
      case 'rating': return 'Rating';
      case 'views': return 'Views';
      default: return 'Title';
    }
  };

  const handleMovieClick = (movie: Movie) => {
    if (onMovieSelect) {
      onMovieSelect(movie);
    }
  };

  const handleSeriesClick = (series: Series) => {
    if (onSeriesSelect) {
      onSeriesSelect(series);
    }
  };

  if (sortedContent.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-gray-400 text-6xl mb-4">
          {contentType === 'movies' ? '🎬' : contentType === 'series' ? '📺' : '🎭'}
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">
          {searchTerm ? 'No content found' : 'No content available'}
        </h3>
        <p className="text-gray-500">
          {searchTerm 
            ? `No results found for "${searchTerm}"` 
            : `No ${contentType === 'all' ? 'content' : contentType} available yet.`
          }
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Title and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          <p className="text-gray-400">
            {sortedContent.length} {sortedContent.length === 1 ? 'item' : 'items'} found
          </p>
        </div>
        
        {showFilters && (
          <div className="flex items-center space-x-3">
            {/* View Mode Toggle */}
            <div className="flex bg-gray-800 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === 'grid' 
                    ? 'bg-blue-600 text-white' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === 'list' 
                    ? 'bg-blue-600 text-white' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            {/* Filters Button */}
            <button
              onClick={() => setShowFiltersPanel(!showFiltersPanel)}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
            </button>
          </div>
        )}
      </div>

      {/* Filters Panel */}
      <AnimatePresence>
        {showFiltersPanel && showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-gray-800 rounded-xl p-6 space-y-4"
          >
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Search</label>
              <input
                type="text"
                placeholder="Search by title or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Content Type Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Content Type</label>
                <select
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value as ContentType)}
                  className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                >
                  <option value="all">All Content</option>
                  <option value="movies">Movies Only</option>
                  <option value="series">Series Only</option>
                </select>
              </div>

              {/* Sort By */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                >
                  <option value="date">Release Date</option>
                  <option value="title">Title</option>
                  <option value="rating">Rating</option>
                  <option value="views">Views</option>
                </select>
              </div>

              {/* Sort Order */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Sort Order</label>
                <button
                  onClick={toggleSortOrder}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 hover:bg-gray-600 transition-colors"
                >
                  {getSortIcon()}
                  <span>{getSortLabel()}</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content Grid/List */}
      <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' : 'space-y-4'}>
        <AnimatePresence>
          {sortedContent.map((item, index) => (
            <motion.div
              key={`${item.type}-${item.id}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.05 }}
              className={viewMode === 'list' ? 'w-full' : ''}
            >
              <MovieCard
                movie={item.type === 'movie' ? item : undefined}
                series={item.type === 'series' ? item : undefined}
                viewMode={viewMode}
                onClick={item.type === 'movie' ? handleMovieClick : handleSeriesClick}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Quick Stats */}
      {sortedContent.length > 0 && (
        <div className="bg-gray-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Quick Stats</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">
                {sortedContent.filter(item => item.type === 'movie').length}
              </div>
              <div className="text-gray-400 text-sm">Movies</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-400">
                {sortedContent.filter(item => item.type === 'series').length}
              </div>
              <div className="text-gray-400 text-sm">Series</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">
                {Math.round(sortedContent.reduce((acc, item) => acc + (item.vote_average || 0), 0) / sortedContent.length * 10) / 10}
              </div>
              <div className="text-gray-400 text-sm">Avg Rating</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-400">
                {sortedContent.reduce((acc, item) => acc + (item.view_count || 0), 0).toLocaleString()}
              </div>
              <div className="text-gray-400 text-sm">Total Views</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};