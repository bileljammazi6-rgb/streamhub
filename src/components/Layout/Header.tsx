import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Home, Film, Tv, TrendingUp, Star, Users, User, MessageCircle, Gamepad2, Plus, LogOut, Sparkles } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { Login } from '../Auth/Login';
import { SearchBar } from '../Search/SearchBar';

interface HeaderProps {
  currentView: string;
  onViewChange: (view: string) => void;
  onSearch: (query: string) => void;
  user?: any;
}

export const Header: React.FC<HeaderProps> = ({ 
  currentView, 
  onViewChange, 
  onSearch, 
  user 
}) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  
  const { signOut } = useAuth();

  const navigationItems = [
    { id: 'home', label: 'Home', icon: Home, color: 'from-purple-500 to-pink-500' },
    { id: 'movies', label: 'Movies', icon: Film, color: 'from-blue-500 to-blue-600' },
    { id: 'series', label: 'Series', icon: Tv, color: 'from-purple-500 to-purple-600' },
    { id: 'games', label: 'Games', icon: Gamepad2, color: 'from-green-500 to-green-600' },
    { id: 'feed', label: 'Feed', icon: Users, color: 'from-orange-500 to-red-500' }
  ];

  const handleSignOut = async () => {
    try {
      await signOut();
      setShowProfileMenu(false);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <>
      <header className="bg-gradient-to-r from-gray-900 via-purple-900 to-gray-900 border-b border-purple-800/50 sticky top-0 z-40 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <div className="flex items-center space-x-4">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="flex items-center space-x-3 cursor-pointer"
                onClick={() => onViewChange('home')}
              >
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 rounded-xl opacity-20 animate-pulse"></div>
                </div>
                <div>
                  <span className="text-white font-bold text-2xl">StreamHub</span>
                  <div className="text-purple-300 text-xs font-medium">Empire</div>
                </div>
              </motion.div>
            </div>

            {/* Navigation */}
            <nav className="hidden lg:flex items-center space-x-2">
              {navigationItems.map((item) => (
                <motion.button
                  key={item.id}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onViewChange(item.id)}
                  className={`flex items-center space-x-2 px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
                    currentView === item.id
                      ? `bg-gradient-to-r ${item.color} text-white shadow-lg`
                      : 'text-gray-300 hover:text-white hover:bg-white/10 backdrop-blur-sm'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="text-sm font-semibold">{item.label}</span>
                </motion.button>
              ))}
            </nav>

            {/* Search Bar */}
            <div className="flex-1 max-w-md mx-6">
              <SearchBar 
                onSearch={onSearch}
                placeholder="Search movies, series, and more..."
              />
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center space-x-3">
              {/* AI Chat Button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onViewChange('ai-chat')}
                className="flex items-center space-x-2 px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg"
              >
                <MessageCircle className="w-5 h-5" />
                <span className="text-sm font-semibold hidden sm:inline">AI Chat</span>
              </motion.button>

              {/* Profile Menu */}
              <div className="relative">
                {user ? (
                  <>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowProfileMenu(!showProfileMenu)}
                      className="flex items-center space-x-3 px-4 py-3 bg-white/10 backdrop-blur-sm text-white rounded-xl hover:bg-white/20 transition-all duration-300 border border-white/20"
                    >
                      <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-white" />
                      </div>
                      <div className="hidden sm:block text-left">
                        <div className="text-sm font-semibold">
                          {user.user_metadata?.username || user.email?.split('@')[0] || 'User'}
                        </div>
                        <div className="text-xs text-gray-300">Profile</div>
                      </div>
                    </motion.button>

                    {/* Profile Dropdown */}
                    <AnimatePresence>
                      {showProfileMenu && (
                        <motion.div
                          initial={{ opacity: 0, y: -10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -10, scale: 0.95 }}
                          className="absolute right-0 mt-3 w-64 bg-gray-800/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-purple-500/20 z-50"
                        >
                          <div className="p-4">
                            <div className="flex items-center space-x-3 mb-4 p-3 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-xl">
                              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                                <User className="w-6 h-6 text-white" />
                              </div>
                              <div>
                                <p className="text-white font-semibold">
                                  {user.user_metadata?.username || user.email?.split('@')[0]}
                                </p>
                                <p className="text-gray-300 text-sm">{user.email}</p>
                              </div>
                            </div>
                            
                            <div className="space-y-2">
                              <button
                                onClick={() => {
                                  onViewChange('profile');
                                  setShowProfileMenu(false);
                                }}
                                className="flex items-center space-x-3 w-full px-4 py-3 text-left text-gray-300 hover:bg-white/10 hover:text-white transition-all duration-300 rounded-xl"
                              >
                                <User className="w-5 h-5" />
                                <span className="font-medium">My Profile</span>
                              </button>
                              <button
                                onClick={() => {
                                  onViewChange('favorites');
                                  setShowProfileMenu(false);
                                }}
                                className="flex items-center space-x-3 w-full px-4 py-3 text-left text-gray-300 hover:bg-white/10 hover:text-white transition-all duration-300 rounded-xl"
                              >
                                <Star className="w-5 h-5" />
                                <span className="font-medium">My Favorites</span>
                              </button>
                              <button
                                onClick={() => {
                                  onViewChange('history');
                                  setShowProfileMenu(false);
                                }}
                                className="flex items-center space-x-3 w-full px-4 py-3 text-left text-gray-300 hover:bg-white/10 hover:text-white transition-all duration-300 rounded-xl"
                              >
                                <TrendingUp className="w-5 h-5" />
                                <span className="font-medium">Watch History</span>
                              </button>
                            </div>
                            
                            <div className="border-t border-gray-700 mt-4 pt-4">
                              <button
                                onClick={handleSignOut}
                                className="flex items-center space-x-3 w-full px-4 py-3 text-left text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-300 rounded-xl"
                              >
                                <LogOut className="w-5 h-5" />
                                <span className="font-medium">Sign Out</span>
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowLogin(true)}
                    className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 font-semibold shadow-lg"
                  >
                    <User className="w-5 h-5" />
                    <span className="text-sm font-semibold">Sign In</span>
                  </motion.button>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Navigation */}
          <div className="lg:hidden py-4 border-t border-purple-800/50">
            <div className="flex items-center justify-between overflow-x-auto space-x-2">
              {navigationItems.map((item) => (
                <motion.button
                  key={item.id}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onViewChange(item.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm whitespace-nowrap font-medium transition-all duration-300 ${
                    currentView === item.id
                      ? `bg-gradient-to-r ${item.color} text-white shadow-lg`
                      : 'text-gray-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Login Modal */}
      <AnimatePresence>
        {showLogin && (
          <Login onClose={() => setShowLogin(false)} />
        )}
      </AnimatePresence>
    </>
  );
};