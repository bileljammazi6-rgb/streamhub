import React, { useState } from 'react';
import { X, Upload, Search, Plus, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { searchMovies, TMDBMovie } from '../../lib/tmdb';
import Papa from 'papaparse';
import toast from 'react-hot-toast';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (movies: any[]) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({ isOpen, onClose, onImport }) => {
  const [activeTab, setActiveTab] = useState<'manual' | 'search' | 'csv'>('manual');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<TMDBMovie[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [manualForm, setManualForm] = useState({
    title: '',
    watchLinks: '',
    type: 'movie' as 'movie' | 'tv'
  });

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    try {
      const results = await searchMovies(searchQuery);
      setSearchResults(results.results);
    } catch (error) {
      toast.error('Failed to search movies');
    } finally {
      setIsSearching(false);
    }
  };

  const handleManualImport = () => {
    if (!manualForm.title.trim() || !manualForm.watchLinks.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    const links = manualForm.watchLinks.split('\n').filter(link => link.trim());
    const movie = {
      title: manualForm.title,
      watch_links: links,
      type: manualForm.type,
      overview: null,
      poster_path: null,
      backdrop_path: null,
      release_date: null,
      vote_average: null,
      tmdb_id: null,
      genre_ids: []
    };

    onImport([movie]);
    setManualForm({ title: '', watchLinks: '', type: 'movie' });
    toast.success('Movie imported successfully!');
  };

  const handleTMDBImport = (tmdbMovie: TMDBMovie) => {
    const movie = {
      title: tmdbMovie.title || tmdbMovie.name || 'Unknown Title',
      watch_links: [], // User will need to add links later
      type: tmdbMovie.media_type || 'movie',
      overview: tmdbMovie.overview,
      poster_path: tmdbMovie.poster_path,
      backdrop_path: tmdbMovie.backdrop_path,
      release_date: tmdbMovie.release_date || tmdbMovie.first_air_date,
      vote_average: tmdbMovie.vote_average,
      tmdb_id: tmdbMovie.id,
      genre_ids: tmdbMovie.genre_ids
    };

    onImport([movie]);
    toast.success('Movie imported from TMDB!');
  };

  const handleCSVUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      complete: (results) => {
        const movies = results.data.map((row: any) => ({
          title: row.title || row.name || 'Unknown Title',
          watch_links: row.watch_links ? row.watch_links.split(',').map((link: string) => link.trim()) : [],
          type: row.type || 'movie',
          overview: row.overview || null,
          poster_path: row.poster_path || null,
          backdrop_path: row.backdrop_path || null,
          release_date: row.release_date || null,
          vote_average: row.vote_average ? parseFloat(row.vote_average) : null,
          tmdb_id: row.tmdb_id ? parseInt(row.tmdb_id) : null,
          genre_ids: row.genre_ids ? row.genre_ids.split(',').map((id: string) => parseInt(id.trim())) : []
        })).filter(movie => movie.title && movie.title !== 'Unknown Title');

        onImport(movies);
        toast.success(`Imported ${movies.length} movies from CSV!`);
      },
      error: (error) => {
        toast.error('Failed to parse CSV file');
        console.error('CSV parsing error:', error);
      }
    });
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-gray-900 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-800">
            <h2 className="text-2xl font-bold text-white">Import Movies</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-800">
            {[
              { id: 'manual', label: 'Manual Entry', icon: Plus },
              { id: 'search', label: 'Search TMDB', icon: Search },
              { id: 'csv', label: 'CSV Import', icon: FileText }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 px-6 py-4 transition-colors ${
                    activeTab === tab.id
                      ? 'bg-red-600 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="p-6 max-h-[60vh] overflow-y-auto">
            {activeTab === 'manual' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-white font-medium mb-2">Title *</label>
                  <input
                    type="text"
                    value={manualForm.title}
                    onChange={(e) => setManualForm({ ...manualForm, title: e.target.value })}
                    className="w-full bg-gray-800 text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-red-500 focus:outline-none"
                    placeholder="Enter movie/show title"
                  />
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">Type</label>
                  <select
                    value={manualForm.type}
                    onChange={(e) => setManualForm({ ...manualForm, type: e.target.value as 'movie' | 'tv' })}
                    className="w-full bg-gray-800 text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-red-500 focus:outline-none"
                  >
                    <option value="movie">Movie</option>
                    <option value="tv">TV Show</option>
                  </select>
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">Watch Links * (one per line)</label>
                  <textarea
                    value={manualForm.watchLinks}
                    onChange={(e) => setManualForm({ ...manualForm, watchLinks: e.target.value })}
                    className="w-full bg-gray-800 text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-red-500 focus:outline-none h-32"
                    placeholder="https://example.com/video1.mp4&#10;https://example.com/video2.mp4"
                  />
                </div>

                <button
                  onClick={handleManualImport}
                  className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg transition-colors font-medium"
                >
                  Import Movie
                </button>
              </div>
            )}

            {activeTab === 'search' && (
              <div className="space-y-4">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    className="flex-1 bg-gray-800 text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-red-500 focus:outline-none"
                    placeholder="Search for movies or TV shows..."
                  />
                  <button
                    onClick={handleSearch}
                    disabled={isSearching}
                    className="px-6 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white rounded-lg transition-colors font-medium"
                  >
                    {isSearching ? 'Searching...' : 'Search'}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {searchResults.map((movie) => (
                    <div key={movie.id} className="bg-gray-800 rounded-lg p-4 flex space-x-4">
                      <img
                        src={movie.poster_path ? `https://image.tmdb.org/t/p/w200${movie.poster_path}` : 'https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=200'}
                        alt={movie.title || movie.name}
                        className="w-16 h-24 object-cover rounded"
                      />
                      <div className="flex-1">
                        <h3 className="text-white font-medium">{movie.title || movie.name}</h3>
                        <p className="text-gray-400 text-sm">
                          {movie.release_date || movie.first_air_date ? new Date(movie.release_date || movie.first_air_date!).getFullYear() : 'N/A'}
                        </p>
                        <p className="text-gray-300 text-sm mt-1 line-clamp-2">{movie.overview}</p>
                        <button
                          onClick={() => handleTMDBImport(movie)}
                          className="mt-2 px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition-colors"
                        >
                          Import
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'csv' && (
              <div className="space-y-4">
                <div className="bg-gray-800 rounded-lg p-4">
                  <h3 className="text-white font-medium mb-2">CSV Format</h3>
                  <p className="text-gray-300 text-sm mb-4">
                    Your CSV file should include the following columns:
                  </p>
                  <div className="bg-gray-700 rounded p-3 text-sm text-gray-300 font-mono">
                    title,type,watch_links,overview,poster_path,release_date,vote_average
                  </div>
                  <p className="text-gray-400 text-xs mt-2">
                    * watch_links should be comma-separated URLs
                  </p>
                </div>

                <div className="border-2 border-dashed border-gray-700 rounded-lg p-8 text-center">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-white font-medium mb-2">Upload CSV File</p>
                  <p className="text-gray-400 text-sm mb-4">
                    Select a CSV file to import multiple movies at once
                  </p>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleCSVUpload}
                    className="hidden"
                    id="csv-upload"
                  />
                  <label
                    htmlFor="csv-upload"
                    className="inline-block px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors cursor-pointer font-medium"
                  >
                    Choose File
                  </label>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};