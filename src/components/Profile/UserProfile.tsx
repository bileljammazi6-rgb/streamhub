import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../../lib/supabase';
import { User, Settings, Heart, Clock, Star, Edit, Save, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface UserProfileData {
  id: string;
  email: string;
  username: string;
  avatar_url: string | null;
  created_at: string;
}

interface WatchHistory {
  id: string;
  content_type: 'movie' | 'episode';
  content_title: string;
  watched_at: string;
  progress: number;
}

interface Favorite {
  id: string;
  content_type: 'movie' | 'series';
  content_title: string;
  added_at: string;
}

export const UserProfile: React.FC = () => {
  const [user, setUser] = useState<UserProfileData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    username: '',
    email: ''
  });
  const [watchHistory, setWatchHistory] = useState<WatchHistory[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [activeTab, setActiveTab] = useState('profile');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      setIsLoading(true);
      
      // Get current user
      const { data: { user: authUser } } = await supabase.auth.getUser();
      
      if (!authUser) {
        toast.error('Please log in to view your profile');
        return;
      }

      // Get user profile data
      const { data: profileData, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (profileError && profileError.code !== 'PGRST116') {
        throw profileError;
      }

      if (profileData) {
        setUser(profileData);
        setEditForm({
          username: profileData.username || '',
          email: profileData.email || ''
        });
      } else {
        // Create profile if it doesn't exist
        const { data: newProfile, error: createError } = await supabase
          .from('users')
          .insert({
            id: authUser.id,
            email: authUser.email || '',
            username: authUser.email?.split('@')[0] || 'user'
          })
          .select()
          .single();

        if (createError) throw createError;
        setUser(newProfile);
        setEditForm({
          username: newProfile.username,
          email: newProfile.email
        });
      }

      // Load watch history
      const { data: historyData } = await supabase
        .from('user_watch_history')
        .select(`
          id,
          content_type,
          watched_at,
          playback_time,
          movies!inner(title),
          episodes!inner(title)
        `)
        .eq('user_id', authUser.id)
        .order('watched_at', { ascending: false })
        .limit(20);

      if (historyData) {
        const formattedHistory = historyData.map(item => ({
          id: item.id,
          content_type: item.content_type,
          content_title: item.content_type === 'movie' 
            ? item.movies?.title 
            : item.episodes?.title,
          watched_at: item.watched_at,
          progress: item.playback_time || 0
        }));
        setWatchHistory(formattedHistory);
      }

      // Load favorites
      const { data: favoritesData } = await supabase
        .from('user_favorites')
        .select(`
          id,
          content_type,
          added_at,
          movies!inner(title),
          series!inner(title)
        `)
        .eq('user_id', authUser.id)
        .order('added_at', { ascending: false });

      if (favoritesData) {
        const formattedFavorites = favoritesData.map(item => ({
          id: item.id,
          content_type: item.content_type,
          content_title: item.content_type === 'movie' 
            ? item.movies?.title 
            : item.series?.title,
          added_at: item.added_at
        }));
        setFavorites(formattedFavorites);
      }

    } catch (error) {
      console.error('Error loading user profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      if (!user) return;

      const { error } = await supabase
        .from('users')
        .update({
          username: editForm.username,
          email: editForm.email,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (error) throw error;

      setUser(prev => prev ? { ...prev, ...editForm } : null);
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    }
  };

  const handleSignOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      toast.success('Signed out successfully');
      // Redirect to home or login
    } catch (error) {
      console.error('Error signing out:', error);
      toast.error('Failed to sign out');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-lg">Please log in to view your profile</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-gray-800 rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">Profile</h1>
          <div className="flex space-x-2">
            {isEditing ? (
              <>
                <button
                  onClick={handleSaveProfile}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  <span>Save</span>
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <X className="w-4 h-4" />
                  <span>Cancel</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Edit className="w-4 h-4" />
                <span>Edit</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-24 h-24 bg-gray-700 rounded-full mx-auto mb-4 flex items-center justify-center">
              <User className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-xl font-semibold text-white">
              {isEditing ? (
                <input
                  type="text"
                  value={editForm.username}
                  onChange={(e) => setEditForm(prev => ({ ...prev, username: e.target.value }))}
                  className="bg-gray-700 text-white px-3 py-1 rounded border border-gray-600"
                />
              ) : (
                user.username
              )}
            </h2>
            <p className="text-gray-400">
              {isEditing ? (
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                  className="bg-gray-700 text-white px-3 py-1 rounded border border-gray-600 text-sm"
                />
              ) : (
                user.email
              )}
            </p>
          </div>

          <div className="md:col-span-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-700 rounded-lg p-4 text-center">
                <Clock className="w-6 h-6 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{watchHistory.length}</div>
                <div className="text-gray-400 text-sm">Watched</div>
              </div>
              <div className="bg-gray-700 rounded-lg p-4 text-center">
                <Heart className="w-6 h-6 text-red-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{favorites.length}</div>
                <div className="text-gray-400 text-sm">Favorites</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-800 rounded-lg p-1 mb-6">
        {[
          { id: 'profile', label: 'Profile', icon: User },
          { id: 'history', label: 'Watch History', icon: Clock },
          { id: 'favorites', label: 'Favorites', icon: Heart },
          { id: 'settings', label: 'Settings', icon: Settings }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-gray-800 rounded-xl p-6">
        {activeTab === 'history' && (
          <div>
            <h3 className="text-xl font-semibold text-white mb-4">Watch History</h3>
            {watchHistory.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                No watch history yet. Start watching some movies!
              </div>
            ) : (
              <div className="space-y-3">
                {watchHistory.map((item) => (
                  <div key={item.id} className="flex items-center justify-between bg-gray-700 rounded-lg p-3">
                    <div>
                      <div className="text-white font-medium">{item.content_title}</div>
                      <div className="text-gray-400 text-sm">
                        {new Date(item.watched_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-gray-400 text-sm">
                      {item.content_type === 'movie' ? 'Movie' : 'Episode'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'favorites' && (
          <div>
            <h3 className="text-xl font-semibold text-white mb-4">Favorites</h3>
            {favorites.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                No favorites yet. Add some movies or series to your favorites!
              </div>
            ) : (
              <div className="space-y-3">
                {favorites.map((item) => (
                  <div key={item.id} className="flex items-center justify-between bg-gray-700 rounded-lg p-3">
                    <div>
                      <div className="text-white font-medium">{item.content_title}</div>
                      <div className="text-gray-400 text-sm">
                        Added {new Date(item.added_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-gray-400 text-sm">
                      {item.content_type === 'movie' ? 'Movie' : 'Series'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div>
            <h3 className="text-xl font-semibold text-white mb-4">Settings</h3>
            <div className="space-y-4">
              <button
                onClick={handleSignOut}
                className="w-full px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
