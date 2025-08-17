import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Calendar, Star, Eye, Tv, Film, ExternalLink, Heart, MessageCircle, Sparkles } from 'lucide-react';
import { Movie, Series } from '../../types/movies';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

interface MovieCardProps {
  movie?: Movie;
  series?: Series;
  viewMode?: 'grid' | 'list';
  onClick?: (item: Movie | Series) => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({ 
  movie, 
  series, 
  viewMode = 'grid',
  onClick 
}) => {
  const { user } = useAuth();
  const item = movie || series;
  if (!item) return null;

  const isSeries = !!series;
  const posterPath = item.poster_path;
  const backdropPath = item.backdrop_path;
  const [isFavorite, setIsFavorite] = useState(false);
  const [userRating, setUserRating] = useState<number | null>(null);
  const [showRatingModal, setShowRatingModal] = useState(false);

  const getImageUrl = (path: string | null, type: 'poster' | 'backdrop' = 'poster') => {
    if (path) {
      return `https://image.tmdb.org/t/p/${type === 'poster' ? 'w500' : 'w1280'}${path}`;
    }
    // Fallback to Pexels placeholder
    const searchTerm = encodeURIComponent(item.title);
    return `https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=${type === 'poster' ? '500' : '1280'}`;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Unknown';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return 'Unknown';
    }
  };

  const formatRating = (rating: number | null) => {
    if (!rating) return 'N/A';
    return rating.toFixed(1);
  };

  const handleClick = () => {
    if (onClick) {
      onClick(item);
    }
  };

  const handleWatchClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (item.watch_links && item.watch_links.length > 0) {
      window.open(item.watch_links[0], '_blank');
      // Add to watch history
      addToWatchHistory();
    }
  };

  const addToWatchHistory = async () => {
    if (!user) return;

    try {
      await supabase
        .from('user_watch_history')
        .insert({
          user_id: user.id,
          content_type: isSeries ? 'episode' : 'movie',
          content_id: item.id,
          content_title: item.title,
          progress: 0
        });
    } catch (error) {
      console.error('Error adding to watch history:', error);
    }
  };

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      toast.error('Please sign in to add favorites');
      return;
    }

    try {
      if (isFavorite) {
        await supabase
          .from('user_favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('content_id', item.id);
        setIsFavorite(false);
        toast.success('Removed from favorites');
      } else {
        await supabase
          .from('user_favorites')
          .insert({
            user_id: user.id,
            content_type: isSeries ? 'series' : 'movie',
            content_id: item.id,
            content_title: item.title
          });
        setIsFavorite(true);
        toast.success('Added to favorites');
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      toast.error('Failed to update favorites');
    }
  };

  const handleRate = async (rating: number) => {
    if (!user) {
      toast.error('Please sign in to rate content');
      return;
    }

    try {
      await supabase
        .from('content_ratings')
        .upsert({
          user_id: user.id,
          content_type: isSeries ? 'episode' : 'movie',
          content_id: item.id,
          rating: rating
        });
      
      setUserRating(rating);
      setShowRatingModal(false);
      toast.success(`Rated ${rating}/5 stars`);
    } catch (error) {
      console.error('Error rating content:', error);
      toast.error('Failed to save rating');
    }
  };

  if (viewMode === 'list') {
    return (
      <motion.div
        whileHover={{ scale: 1.02, y: -2 }}
        className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-2xl overflow-hidden cursor-pointer group border border-gray-700/50 shadow-xl hover:shadow-2xl transition-all duration-300"
        onClick={handleClick}
      >
        <div className="flex">
          {/* Poster Image */}
          <div className="w-24 h-36 flex-shrink-0 relative">
            <img
              src={getImageUrl(posterPath, 'poster')}
              alt={item.title}
              className="w-full h-full object-cover"
            />
            {/* Favorite Button */}
            <button
              onClick={toggleFavorite}
              className="absolute top-2 right-2 p-1.5 bg-black/60 backdrop-blur-sm rounded-full hover:bg-black/80 transition-all duration-300"
            >
              <Heart 
                className={`w-4 h-4 ${isFavorite ? 'text-red-500 fill-current' : 'text-white'}`} 
              />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-3">
                  <h3 className="text-lg font-bold text-white group-hover:text-purple-300 transition-colors">
                    {item.title}
                  </h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    isSeries ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white' : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white'
                  }`}>
                    {isSeries ? <Tv className="w-3 h-3 inline mr-1" /> : <Film className="w-3 h-3 inline mr-1" />}
                    {isSeries ? 'TV' : 'Movie'}
                  </span>
                </div>

                {item.overview && (
                  <p className="text-gray-300 text-sm mb-4 line-clamp-2">
                    {item.overview}
                  </p>
                )}

                <div className="flex items-center space-x-6 text-sm text-gray-400">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-purple-400" />
                    <span>{formatDate(isSeries ? item.first_air_date : item.release_date)}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Star className="w-4 h-4 text-yellow-400" />
                    <span className="font-semibold">{formatRating(item.vote_average)}</span>
                  </div>
                  {item.view_count && (
                    <div className="flex items-center space-x-2">
                      <Eye className="w-4 h-4 text-blue-400" />
                      <span>{item.view_count.toLocaleString()}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col space-y-3 ml-6">
                {item.watch_links && item.watch_links.length > 0 && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleWatchClick}
                    className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 font-semibold shadow-lg"
                  >
                    <Play className="w-4 h-4" />
                    <span>Watch</span>
                  </motion.button>
                )}
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={(e) => { e.stopPropagation(); setShowRatingModal(true); }}
                  className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-gray-700 to-gray-800 text-white rounded-xl hover:from-gray-600 hover:to-gray-700 transition-all duration-300 font-semibold"
                >
                  <Star className="w-4 h-4" />
                  <span>Rate</span>
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        {/* Rating Modal */}
        {showRatingModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 max-w-sm w-full mx-4 border border-purple-500/20 shadow-2xl"
            >
              <h3 className="text-white text-xl font-bold mb-6 text-center">Rate "{item.title}"</h3>
              <div className="flex justify-center space-x-3 mb-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <motion.button
                    key={star}
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleRate(star)}
                    className="text-3xl hover:scale-110 transition-transform"
                  >
                    ⭐
                  </motion.button>
                ))}
              </div>
              <div className="flex space-x-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowRatingModal(false)}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-xl hover:from-gray-500 hover:to-gray-600 font-semibold transition-all duration-300"
                >
                  Cancel
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </motion.div>
    );
  }

  // Grid View (default)
  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -8 }}
      className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl overflow-hidden cursor-pointer group border border-gray-700/50 shadow-xl hover:shadow-2xl transition-all duration-500"
      onClick={handleClick}
    >
      {/* Poster Image */}
      <div className="relative">
        <img
          src={getImageUrl(posterPath, 'poster')}
          alt={item.title}
          className="w-full h-72 object-cover group-hover:scale-110 transition-transform duration-500"
        />
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {item.watch_links && item.watch_links.length > 0 ? (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleWatchClick}
                className="flex items-center space-x-3 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 font-bold shadow-2xl"
              >
                <Play className="w-6 h-6" />
                <span>Watch Now</span>
              </motion.button>
            ) : (
              <div className="text-center">
                <div className="text-white text-lg font-bold mb-2">No Watch Links</div>
                <div className="text-gray-300 text-sm">Check back later</div>
              </div>
            )}
          </div>
        </div>

        {/* Type Badge */}
        <div className="absolute top-3 left-3">
          <span className={`px-3 py-1.5 rounded-full text-xs font-bold shadow-lg ${
            isSeries ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white' : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white'
          }`}>
            {isSeries ? <Tv className="w-3 h-3 inline mr-1" /> : <Film className="w-3 h-3 inline mr-1" />}
            {isSeries ? 'TV' : 'Movie'}
          </span>
        </div>

        {/* Favorite Button */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={toggleFavorite}
          className="absolute top-3 right-3 p-2 bg-black/60 backdrop-blur-sm rounded-full hover:bg-black/80 transition-all duration-300"
        >
          <Heart 
            className={`w-5 h-5 ${isFavorite ? 'text-red-500 fill-current' : 'text-white'}`} 
          />
        </motion.button>

        {/* Rating Badge */}
        {item.vote_average && (
          <div className="absolute bottom-3 right-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-black px-3 py-1.5 rounded-full text-sm font-bold shadow-lg">
            ⭐ {formatRating(item.vote_average)}
          </div>
        )}

        {/* Sparkles Effect */}
        <div className="absolute top-3 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <Sparkles className="w-4 h-4 text-yellow-400 animate-pulse" />
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="text-white font-bold text-lg mb-3 group-hover:text-purple-300 transition-colors line-clamp-1">
          {item.title}
        </h3>

        {item.overview && (
          <p className="text-gray-300 text-sm mb-4 line-clamp-2">
            {item.overview}
          </p>
        )}

        <div className="flex items-center justify-between text-sm text-gray-400">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-purple-400" />
            <span className="font-medium">{formatDate(isSeries ? item.first_air_date : item.release_date)}</span>
          </div>
          {item.view_count && (
            <div className="flex items-center space-x-2">
              <Eye className="w-4 h-4 text-blue-400" />
              <span className="font-medium">{item.view_count.toLocaleString()}</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};