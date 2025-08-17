import React, { useState } from 'react';
import { Heart, MessageCircle, Share2, Play, Clock, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

interface FeedPost {
  id: string;
  user: {
    name: string;
    avatar: string;
    verified: boolean;
  };
  content: {
    text: string;
    movie?: {
      title: string;
      poster: string;
      rating: number;
    };
    type: 'text' | 'movie_review' | 'watch_party' | 'recommendation';
  };
  timestamp: string;
  likes: number;
  comments: number;
  shares: number;
  isLiked: boolean;
}

const feedPosts: FeedPost[] = [
  {
    id: '1',
    user: {
      name: 'Sarah Chen',
      avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=100',
      verified: true
    },
    content: {
      text: 'Just finished watching Inception for the 5th time and I still discover new details! The layered storytelling is absolutely brilliant. Anyone else obsessed with Christopher Nolan\'s work?',
      movie: {
        title: 'Inception',
        poster: 'https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=200',
        rating: 9.2
      },
      type: 'movie_review'
    },
    timestamp: '2 hours ago',
    likes: 234,
    comments: 45,
    shares: 12,
    isLiked: false
  },
  {
    id: '2',
    user: {
      name: 'Mike Rodriguez',
      avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=100',
      verified: false
    },
    content: {
      text: 'Starting a watch party for The Dark Knight in 30 minutes! Room code: BATMAN2024. Come join us for some epic superhero action! 🦇',
      type: 'watch_party'
    },
    timestamp: '30 minutes ago',
    likes: 89,
    comments: 23,
    shares: 8,
    isLiked: true
  },
  {
    id: '3',
    user: {
      name: 'Emma Thompson',
      avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=100',
      verified: true
    },
    content: {
      text: 'Looking for something new to watch this weekend. Any recommendations for psychological thrillers? I loved Shutter Island and Gone Girl!',
      type: 'recommendation'
    },
    timestamp: '4 hours ago',
    likes: 156,
    comments: 67,
    shares: 5,
    isLiked: false
  }
];

export const Feed: React.FC = () => {
  const [posts, setPosts] = useState(feedPosts);
  const [newPost, setNewPost] = useState('');

  const handleLike = (postId: string) => {
    setPosts(posts.map(post => 
      post.id === postId 
        ? { 
            ...post, 
            isLiked: !post.isLiked,
            likes: post.isLiked ? post.likes - 1 : post.likes + 1
          }
        : post
    ));
  };

  const handleNewPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.trim()) return;

    const post: FeedPost = {
      id: Date.now().toString(),
      user: {
        name: 'You',
        avatar: 'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg?auto=compress&cs=tinysrgb&w=100',
        verified: false
      },
      content: {
        text: newPost,
        type: 'text'
      },
      timestamp: 'just now',
      likes: 0,
      comments: 0,
      shares: 0,
      isLiked: false
    };

    setPosts([post, ...posts]);
    setNewPost('');
  };

  const getPostIcon = (type: string) => {
    switch (type) {
      case 'movie_review': return <Play className="w-4 h-4" />;
      case 'watch_party': return <Clock className="w-4 h-4" />;
      case 'recommendation': return <TrendingUp className="w-4 h-4" />;
      default: return <MessageCircle className="w-4 h-4" />;
    }
  };

  const getPostTypeLabel = (type: string) => {
    switch (type) {
      case 'movie_review': return 'Movie Review';
      case 'watch_party': return 'Watch Party';
      case 'recommendation': return 'Looking for Recommendations';
      default: return 'Post';
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Community Feed</h1>
        <p className="text-gray-400">Share your thoughts and discover what others are watching</p>
      </div>

      {/* New Post */}
      <div className="bg-gray-800 rounded-xl p-6">
        <form onSubmit={handleNewPost}>
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder="What are you watching? Share your thoughts..."
            className="w-full bg-gray-700 text-white p-4 rounded-lg border border-gray-600 focus:border-red-500 focus:outline-none resize-none h-24"
          />
          <div className="flex justify-between items-center mt-4">
            <div className="flex space-x-2">
              <button
                type="button"
                className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-gray-300 text-sm rounded-lg transition-colors"
              >
                📽️ Movie
              </button>
              <button
                type="button"
                className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-gray-300 text-sm rounded-lg transition-colors"
              >
                🎬 Review
              </button>
              <button
                type="button"
                className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-gray-300 text-sm rounded-lg transition-colors"
              >
                👥 Watch Party
              </button>
            </div>
            <button
              type="submit"
              disabled={!newPost.trim()}
              className="px-6 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white rounded-lg transition-colors font-medium"
            >
              Post
            </button>
          </div>
        </form>
      </div>

      {/* Feed Posts */}
      <div className="space-y-6">
        {posts.map((post) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800 rounded-xl p-6"
          >
            {/* Post Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <img
                  src={post.user.avatar}
                  alt={post.user.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-white font-semibold">{post.user.name}</span>
                    {post.user.verified && (
                      <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center space-x-2 text-gray-400 text-sm">
                    {getPostIcon(post.content.type)}
                    <span>{getPostTypeLabel(post.content.type)}</span>
                    <span>•</span>
                    <span>{post.timestamp}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Post Content */}
            <div className="mb-4">
              <p className="text-gray-300 leading-relaxed">{post.content.text}</p>
              
              {post.content.movie && (
                <div className="mt-4 bg-gray-700 rounded-lg p-4 flex items-center space-x-4">
                  <img
                    src={post.content.movie.poster}
                    alt={post.content.movie.title}
                    className="w-16 h-24 object-cover rounded"
                  />
                  <div>
                    <h4 className="text-white font-semibold">{post.content.movie.title}</h4>
                    <div className="flex items-center space-x-1 mt-1">
                      <span className="text-yellow-400">★</span>
                      <span className="text-gray-300">{post.content.movie.rating}/10</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Post Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-700">
              <div className="flex items-center space-x-6">
                <button
                  onClick={() => handleLike(post.id)}
                  className={`flex items-center space-x-2 transition-colors ${
                    post.isLiked ? 'text-red-500' : 'text-gray-400 hover:text-red-400'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${post.isLiked ? 'fill-current' : ''}`} />
                  <span>{post.likes}</span>
                </button>
                
                <button className="flex items-center space-x-2 text-gray-400 hover:text-blue-400 transition-colors">
                  <MessageCircle className="w-5 h-5" />
                  <span>{post.comments}</span>
                </button>
                
                <button className="flex items-center space-x-2 text-gray-400 hover:text-green-400 transition-colors">
                  <Share2 className="w-5 h-5" />
                  <span>{post.shares}</span>
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Load More */}
      <div className="text-center">
        <button className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors">
          Load More Posts
        </button>
      </div>
    </div>
  );
};