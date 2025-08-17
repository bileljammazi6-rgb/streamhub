import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Header } from './components/Layout/Header';
import { MovieGrid } from './components/Movies/MovieGrid';
import { MoviePlayer } from './components/Movies/MoviePlayer';
import { ImportModal } from './components/Import/ImportModal';
import AIChat from './components/AI/AIChat';
import { GameHub } from './components/Games/GameHub';
import { Feed } from './components/Feed/Feed';
import { UserProfile } from './components/Profile/UserProfile';
import { WatchParty } from './components/WatchParty/WatchParty';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { supabase, testSupabaseConnection } from './lib/supabase';
import { generateAIResponse } from './lib/gemini';
import { 
  getTrendingMovies, 
  getPopularMovies, 
  getPopularTVShows, 
  searchMovies,
  updateAllMoviesWithTMDBData,
  updateAllSeriesWithTMDBData
} from './lib/tmdb';
import { movieLinks } from './data/movieLinks';
import { Plus, TrendingUp, Film, Tv, Home, Star, Users, MessageCircle, Gamepad2, RefreshCw, Sparkles, Zap, Database, TestTube } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

interface Movie {
  id: string;
  title: string;
  tmdb_id: number | null;
  overview: string | null;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string | null;
  genre_ids: number[] | null;
  vote_average: number | null;
  watch_links: string[];
  type: 'movie' | 'tv';
  season_number: number | null;
  episode_number: number | null;
  created_at: string;
  updated_at: string;
}

interface Series {
  id: string;
  title: string;
  tmdb_id: number | null;
  overview: string | null;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string | null;
  genre_ids: number[] | null;
  vote_average: number | null;
  total_seasons: number;
  total_episodes: number;
  status: string;
  created_at: string;
  updated_at: string;
}

interface Episode {
  id: string;
  series_id: string;
  season_number: number;
  episode_number: number;
  title: string;
  overview: string | null;
  watch_links: string[];
  duration: number | null;
  created_at: string;
  updated_at: string;
}

// Database Test Component
const DatabaseTest: React.FC = () => {
  const [testResults, setTestResults] = useState<any>(null);
  const [isTesting, setIsTesting] = useState(false);

  const runDatabaseTests = async () => {
    setIsTesting(true);
    const results: any = {};

    try {
      // Test 1: Basic connection
      console.log('🧪 Test 1: Basic connection');
      const connectionTest = await testSupabaseConnection();
      results.connection = connectionTest;
      console.log('Connection test result:', connectionTest);

      // Test 2: Check users table
      console.log('🧪 Test 2: Check users table');
      const { data: users, error: usersError } = await supabase
        .from('users')
        .select('*')
        .limit(5);
      results.users = { data: users, error: usersError };
      console.log('Users test result:', { data: users, error: usersError });

      // Test 3: Check movies table
      console.log('🧪 Test 3: Check movies table');
      const { data: movies, error: moviesError } = await supabase
        .from('movies')
        .select('*')
        .limit(5);
      results.movies = { data: movies, error: moviesError };
      console.log('Movies test result:', { data: movies, error: moviesError });

      // Test 4: Insert test user
      console.log('🧪 Test 4: Insert test user');
      const testUser = {
        id: 'test-user-' + Date.now(),
        email: 'test@example.com',
        username: 'testuser',
        bio: 'Test user for debugging'
      };
      const { error: insertError } = await supabase
        .from('users')
        .insert(testUser);
      results.insertTest = { error: insertError };
      console.log('Insert test result:', { error: insertError });

      // Test 5: Delete test user
      console.log('🧪 Test 5: Delete test user');
      const { error: deleteError } = await supabase
        .from('users')
        .delete()
        .eq('id', testUser.id);
      results.deleteTest = { error: deleteError };
      console.log('Delete test result:', { error: deleteError });

    } catch (error) {
      console.error('❌ Database test error:', error);
      results.error = error;
    }

    setTestResults(results);
    setIsTesting(false);
  };

  return (
    <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
      <div className="flex items-center space-x-3 mb-4">
        <TestTube className="w-6 h-6 text-purple-400" />
        <h3 className="text-xl font-bold text-white">Database Test Panel</h3>
      </div>
      
      <button
        onClick={runDatabaseTests}
        disabled={isTesting}
        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 mb-4"
      >
        {isTesting ? 'Testing...' : 'Run Database Tests'}
      </button>

      {testResults && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-800 rounded-lg p-4">
              <h4 className="font-semibold text-white mb-2">Connection Test</h4>
              <div className={`text-sm ${testResults.connection?.success ? 'text-green-400' : 'text-red-400'}`}>
                {testResults.connection?.success ? '✅ Success' : '❌ Failed'}
              </div>
              {testResults.connection?.error && (
                <div className="text-xs text-gray-400 mt-1">{testResults.connection.error}</div>
              )}
            </div>

            <div className="bg-gray-800 rounded-lg p-4">
              <h4 className="font-semibold text-white mb-2">Users Table</h4>
              <div className={`text-sm ${testResults.users?.error ? 'text-red-400' : 'text-green-400'}`}>
                {testResults.users?.error ? '❌ Error' : '✅ Working'}
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {testResults.users?.data?.length || 0} users found
              </div>
            </div>

            <div className="bg-gray-800 rounded-lg p-4">
              <h4 className="font-semibold text-white mb-2">Movies Table</h4>
              <div className={`text-sm ${testResults.movies?.error ? 'text-red-400' : 'text-green-400'}`}>
                {testResults.movies?.error ? '❌ Error' : '✅ Working'}
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {testResults.movies?.data?.length || 0} movies found
              </div>
            </div>

            <div className="bg-gray-800 rounded-lg p-4">
              <h4 className="font-semibold text-white mb-2">Insert/Delete Test</h4>
              <div className={`text-sm ${testResults.insertTest?.error || testResults.deleteTest?.error ? 'text-red-400' : 'text-green-400'}`}>
                {testResults.insertTest?.error || testResults.deleteTest?.error ? '❌ Failed' : '✅ Working'}
              </div>
            </div>
          </div>

          <details className="bg-gray-800 rounded-lg p-4">
            <summary className="font-semibold text-white cursor-pointer">Raw Test Results</summary>
            <pre className="text-xs text-gray-300 mt-2 overflow-auto">
              {JSON.stringify(testResults, null, 2)}
            </pre>
          </details>
        </div>
      )}
    </div>
  );
};

function AppContent() {
  const [currentView, setCurrentView] = useState('home');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [series, setSeries] = useState<Series[]>([]);
  const [trendingMovies, setTrendingMovies] = useState<Movie[]>([]);
  const [popularMovies, setPopularMovies] = useState<Movie[]>([]);
  const [popularTVShows, setPopularTVShows] = useState<Movie[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [selectedSeries, setSelectedSeries] = useState<Series | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingTMDB, setIsUpdatingTMDB] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showWatchParty, setShowWatchParty] = useState(false);
  const [watchPartyContent, setWatchPartyContent] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState({
    supabase: false,
    gemini: false,
    tmdb: false
  });
  const [showDatabaseTest, setShowDatabaseTest] = useState(false);
  
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading) {
      testConnections();
      loadInitialData();
    }
  }, [authLoading]);

  const testConnections = async () => {
    console.log('🧪 Testing all connections...');
    
    // Test Supabase
    try {
      console.log('🧪 Testing Supabase connection...');
      const supabaseResult = await testSupabaseConnection();
      setConnectionStatus(prev => ({ ...prev, supabase: supabaseResult.success }));
      if (supabaseResult.success) {
        console.log('✅ Supabase connection successful');
        toast.success('Database connected successfully!');
      } else {
        console.error('❌ Supabase connection failed:', supabaseResult.error);
        toast.error('Database connection failed');
      }
    } catch (error) {
      console.error('❌ Supabase test error:', error);
      setConnectionStatus(prev => ({ ...prev, supabase: false }));
    }

    // Test Gemini AI
    try {
      console.log('🧪 Testing Gemini AI connection...');
      const aiResponse = await generateAIResponse('Hello, this is a test message.');
      console.log('🧪 AI Response:', aiResponse);
      if (aiResponse && !aiResponse.includes('Sorry')) {
        setConnectionStatus(prev => ({ ...prev, gemini: true }));
        console.log('✅ Gemini AI connection successful');
        toast.success('AI Chat connected successfully!');
      } else {
        setConnectionStatus(prev => ({ ...prev, gemini: false }));
        console.error('❌ Gemini AI connection failed');
        toast.error('AI Chat connection failed');
      }
    } catch (error) {
      console.error('❌ Gemini AI test error:', error);
      setConnectionStatus(prev => ({ ...prev, gemini: false }));
    }

    // Test TMDB
    try {
      console.log('🧪 Testing TMDB connection...');
      const tmdbTest = await getTrendingMovies();
      console.log('🧪 TMDB Response:', tmdbTest);
      if (tmdbTest && tmdbTest.length > 0) {
        setConnectionStatus(prev => ({ ...prev, tmdb: true }));
        console.log('✅ TMDB connection successful');
        toast.success('Movie data connected successfully!');
      } else {
        setConnectionStatus(prev => ({ ...prev, tmdb: false }));
        console.error('❌ TMDB connection failed');
        toast.error('Movie data connection failed');
      }
    } catch (error) {
      console.error('❌ TMDB test error:', error);
      setConnectionStatus(prev => ({ ...prev, tmdb: false }));
    }
  };

  const loadInitialData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Load existing content from database
      await loadContentFromDatabase();
      
      // Load TMDB data
      await loadTMDBData();
      
      // Import predefined content if database is empty
      const { data: existingMovies } = await supabase
        .from('movies')
        .select('*')
        .limit(1);
      
      const { data: existingSeries } = await supabase
        .from('series')
        .select('*')
        .limit(1);
      
      if ((!existingMovies || existingMovies.length === 0) && 
          (!existingSeries || existingSeries.length === 0)) {
        await importPredefinedContent();
      }
    } catch (error) {
      console.error('Error loading initial data:', error);
      setError('Failed to load content. Please refresh the page.');
      toast.error('Failed to load initial data');
    } finally {
      setIsLoading(false);
    }
  };

  const loadContentFromDatabase = async () => {
    try {
      // Load movies
      const { data: moviesData, error: moviesError } = await supabase
        .from('movies')
        .select('*')
        .order('created_at', { ascending: false });

      if (moviesError) {
        console.error('Movies error:', moviesError);
        setMovies([]);
      } else {
        // Enhance movies with TMDB data if missing
        const enhancedMovies = await updateAllMoviesWithTMDBData(moviesData || []);
        setMovies(enhancedMovies);
      }

      // Load series
      const { data: seriesData, error: seriesError } = await supabase
        .from('series')
        .select('*')
        .order('created_at', { ascending: false });

      if (seriesError) {
        console.error('Series error:', seriesError);
        setSeries([]);
      } else {
        // Enhance series with TMDB data if missing
        const enhancedSeries = await updateAllSeriesWithTMDBData(seriesData || []);
        setSeries(enhancedSeries);
      }

    } catch (error) {
      console.error('Error loading content from database:', error);
      setMovies([]);
      setSeries([]);
    }
  };

  const loadTMDBData = async () => {
    try {
      const [trending, popular, tvShows] = await Promise.all([
        getTrendingMovies(),
        getPopularMovies(),
        getPopularTVShows()
      ]);

      setTrendingMovies(trending || []);
      setPopularMovies(popular || []);
      setPopularTVShows(tvShows || []);
    } catch (error) {
      console.error('Error loading TMDB data:', error);
      setTrendingMovies([]);
      setPopularMovies([]);
      setPopularTVShows([]);
    }
  };

  const importPredefinedContent = async () => {
    try {
      // Import movies from movieLinks
      const moviesToImport = Object.entries(movieLinks).map(([title, links]) => ({
        title,
        watch_links: links,
        type: 'movie' as const
      }));

      // Filter out series (those with multiple episodes)
      const movies = moviesToImport.filter(item => 
        !['mobland', 'all of us are dead', 'the queen\'s gambit', 'attack on titan', 'the chestnut man', 'train to busan'].includes(item.title.toLowerCase())
      );

      const series = moviesToImport.filter(item => 
        ['mobland', 'all of us are dead', 'the queen\'s gambit', 'attack on titan', 'the chestnut man', 'train to busan'].includes(item.title.toLowerCase())
      );

      // Insert movies
      if (movies.length > 0) {
        const { error: moviesError } = await supabase
          .from('movies')
          .insert(movies);

        if (moviesError) {
          console.error('Error importing movies:', moviesError);
        } else {
          console.log(`Imported ${movies.length} movies`);
        }
      }

      // Insert series
      if (series.length > 0) {
        const { error: seriesError } = await supabase
          .from('series')
          .insert(series.map(s => ({ title: s.title })));

        if (seriesError) {
          console.error('Error importing series:', seriesError);
        } else {
          console.log(`Imported ${series.length} series`);
        }
      }

      // Reload data after import
      await loadContentFromDatabase();
      toast.success('Content imported successfully!');
    } catch (error) {
      console.error('Error importing predefined content:', error);
      toast.error('Failed to import content');
    }
  };

  const handleMovieSelect = (movie: Movie) => {
    setSelectedMovie(movie);
  };

  const handleSeriesSelect = (series: Series) => {
    setSelectedSeries(series);
  };

  const handleCloseMovie = () => {
    setSelectedMovie(null);
  };

  const handleCloseSeries = () => {
    setSelectedSeries(null);
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      try {
        const results = await searchMovies(query);
        setMovies(results || []);
      } catch (error) {
        console.error('Search error:', error);
        toast.error('Search failed');
      }
    } else {
      await loadContentFromDatabase();
    }
  };

  const handleUpdateTMDBData = async () => {
    try {
      setIsUpdatingTMDB(true);
      await loadContentFromDatabase();
      await loadTMDBData();
      toast.success('TMDB data updated successfully!');
    } catch (error) {
      console.error('Error updating TMDB data:', error);
      toast.error('Failed to update TMDB data');
    } finally {
      setIsUpdatingTMDB(false);
    }
  };

  const handleWatchPartyCreate = (content: any) => {
    setWatchPartyContent(content);
    setShowWatchParty(true);
  };

  const handleWatchPartyClose = () => {
    setShowWatchParty(false);
    setWatchPartyContent(null);
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-500 mx-auto mb-6"></div>
            <div className="absolute inset-0 rounded-full border-2 border-purple-300 opacity-20 animate-ping"></div>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">StreamHub Empire</h2>
          <p className="text-purple-200 text-lg">Loading your entertainment universe...</p>
          
          {/* Connection Status */}
          <div className="mt-6 space-y-2">
            <div className="flex items-center justify-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${connectionStatus.supabase ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-sm text-gray-300">Database</span>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${connectionStatus.gemini ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-sm text-gray-300">AI Chat</span>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${connectionStatus.tmdb ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-sm text-gray-300">Movie Data</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-900 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-white mb-4">Oops! Something went wrong</h2>
          <p className="text-red-200 text-lg mb-6">{error}</p>
          <button
            onClick={loadInitialData}
            className="px-8 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl hover:from-red-700 hover:to-red-800 transition-all duration-300 font-semibold shadow-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      <Header 
        onSearch={handleSearch}
        onViewChange={setCurrentView}
        currentView={currentView}
        user={user}
      />

      <main className="container mx-auto px-4 py-8">
        {/* Connection Status Bar */}
        <div className="mb-6 p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${connectionStatus.supabase ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-sm text-gray-300">Database</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${connectionStatus.gemini ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-sm text-gray-300">AI Chat</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${connectionStatus.tmdb ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-sm text-gray-300">Movie Data</span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={testConnections}
                className="px-3 py-1 bg-purple-600 text-white rounded-lg text-xs hover:bg-purple-700 transition-colors"
              >
                Test Connections
              </button>
              <button
                onClick={() => setShowDatabaseTest(!showDatabaseTest)}
                className="px-3 py-1 bg-blue-600 text-white rounded-lg text-xs hover:bg-blue-700 transition-colors"
              >
                {showDatabaseTest ? 'Hide' : 'Show'} DB Test
              </button>
            </div>
          </div>
        </div>

        {/* Database Test Panel */}
        {showDatabaseTest && (
          <div className="mb-8">
            <DatabaseTest />
          </div>
        )}

        {/* Hero Section for Home */}
        {currentView === 'home' && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <div className="relative bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 rounded-3xl p-8 overflow-hidden">
              <div className="absolute inset-0 bg-black bg-opacity-20"></div>
              <div className="relative z-10 text-center">
                <div className="flex items-center justify-center space-x-3 mb-4">
                  <Sparkles className="w-8 h-8 text-yellow-300" />
                  <h1 className="text-4xl md:text-6xl font-bold text-white">StreamHub Empire</h1>
                  <Sparkles className="w-8 h-8 text-yellow-300" />
                </div>
                <p className="text-xl text-purple-100 mb-8 max-w-3xl mx-auto">
                  Your ultimate entertainment destination. Watch movies, play games, and connect with friends in one amazing platform.
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-xl p-4 text-center">
                    <div className="text-3xl font-bold text-white">{movies.length}</div>
                    <div className="text-purple-100">Movies</div>
                  </div>
                  <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-xl p-4 text-center">
                    <div className="text-3xl font-bold text-white">{series.length}</div>
                    <div className="text-purple-100">Series</div>
                  </div>
                  <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-xl p-4 text-center">
                    <div className="text-3xl font-bold text-white">4</div>
                    <div className="text-purple-100">Games</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-4 mb-8 justify-center">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:from-green-700 hover:to-green-800 transition-all duration-300 font-semibold shadow-lg"
          >
            <Plus className="w-5 h-5" />
            <span>Import Content</span>
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleUpdateTMDBData}
            disabled={isUpdatingTMDB}
            className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all duration-300 font-semibold shadow-lg disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 ${isUpdatingTMDB ? 'animate-spin' : ''}`} />
            <span>{isUpdatingTMDB ? 'Updating...' : 'Update TMDB Data'}</span>
          </motion.button>
        </div>

        {/* Content Sections */}
        <AnimatePresence mode="wait">
          {currentView === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-16"
            >
              {/* Trending Movies */}
              {trendingMovies.length > 0 && (
                <section>
                  <div className="flex items-center space-x-3 mb-8">
                    <div className="p-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-white">Trending Now</h2>
                      <p className="text-gray-300">What's hot this week</p>
                    </div>
                  </div>
                  <MovieGrid 
                    movies={trendingMovies}
                    onMovieSelect={handleMovieSelect}
                    viewMode="grid"
                  />
                </section>
              )}

              {/* Popular Movies */}
              {popularMovies.length > 0 && (
                <section>
                  <div className="flex items-center space-x-3 mb-8">
                    <div className="p-2 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl">
                      <Film className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-white">Popular Movies</h2>
                      <p className="text-gray-300">Everyone's favorites</p>
                    </div>
                  </div>
                  <MovieGrid 
                    movies={popularMovies}
                    onMovieSelect={handleMovieSelect}
                    viewMode="grid"
                  />
                </section>
              )}

              {/* Popular TV Shows */}
              {popularTVShows.length > 0 && (
                <section>
                  <div className="flex items-center space-x-3 mb-8">
                    <div className="p-2 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl">
                      <Tv className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-white">Popular TV Shows</h2>
                      <p className="text-gray-300">Binge-worthy series</p>
                    </div>
                  </div>
                  <MovieGrid 
                    movies={popularTVShows}
                    onMovieSelect={handleMovieSelect}
                    viewMode="grid"
                  />
                </section>
              )}

              {/* All Movies */}
              {movies.length > 0 && (
                <section>
                  <div className="flex items-center space-x-3 mb-8">
                    <div className="p-2 bg-gradient-to-r from-green-500 to-green-600 rounded-xl">
                      <Film className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-white">All Movies</h2>
                      <p className="text-gray-300">Complete movie library</p>
                    </div>
                  </div>
                  <MovieGrid 
                    movies={movies}
                    onMovieSelect={handleMovieSelect}
                    viewMode="grid"
                  />
                </section>
              )}

              {/* All Series */}
              {series.length > 0 && (
                <section>
                  <div className="flex items-center space-x-3 mb-8">
                    <div className="p-2 bg-gradient-to-r from-pink-500 to-pink-600 rounded-xl">
                      <Tv className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-white">All Series</h2>
                      <p className="text-gray-300">Complete series library</p>
                    </div>
                  </div>
                  <MovieGrid 
                    series={series}
                    onSeriesSelect={handleSeriesSelect}
                    viewMode="grid"
                  />
                </section>
              )}
            </motion.div>
          )}

          {currentView === 'movies' && (
            <motion.div
              key="movies"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="flex items-center space-x-3 mb-8">
                <div className="p-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl">
                  <Film className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-white">Movies</h1>
                  <p className="text-gray-300">Explore our movie collection</p>
                </div>
              </div>
              <MovieGrid 
                movies={movies}
                onMovieSelect={handleMovieSelect}
                viewMode="grid"
              />
            </motion.div>
          )}

          {currentView === 'series' && (
            <motion.div
              key="series"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="flex items-center space-x-3 mb-8">
                <div className="p-3 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl">
                  <Tv className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-white">TV Series</h1>
                  <p className="text-gray-300">Discover amazing shows</p>
                </div>
              </div>
              <MovieGrid 
                series={series}
                onSeriesSelect={handleSeriesSelect}
                viewMode="grid"
              />
            </motion.div>
          )}

          {currentView === 'games' && (
            <motion.div
              key="games"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <GameHub />
            </motion.div>
          )}

          {currentView === 'feed' && (
            <motion.div
              key="feed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Feed />
            </motion.div>
          )}

          {currentView === 'profile' && user && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <UserProfile user={user} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {isImportModalOpen && (
          <ImportModal 
            onClose={() => setIsImportModalOpen(false)}
            onImport={importPredefinedContent}
          />
        )}

        {selectedMovie && (
          <MoviePlayer 
            movie={selectedMovie}
            onClose={handleCloseMovie}
          />
        )}

        {showWatchParty && watchPartyContent && (
          <WatchParty 
            content={watchPartyContent}
            onClose={handleWatchPartyClose}
          />
        )}
      </AnimatePresence>

      {/* AI Chat */}
      <AIChat />

      {/* Toast Notifications */}
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1f2937',
            color: '#fff',
            border: '1px solid #374151',
            borderRadius: '12px',
            padding: '16px',
          },
        }}
      />
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;