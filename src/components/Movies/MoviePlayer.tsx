import React, { useState, useRef, useEffect } from 'react';
import { X, Play, Pause, Volume2, VolumeX, Maximize, MessageCircle, Users, Share2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Movie {
  id: string;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string | null;
  vote_average: number | null;
  overview: string | null;
  watch_links: string[];
  type: 'movie' | 'tv';
}

interface Comment {
  id: string;
  user: string;
  content: string;
  timestamp: number;
  time: string;
}

interface MoviePlayerProps {
  movie: Movie;
  onClose: () => void;
}

export const MoviePlayer: React.FC<MoviePlayerProps> = ({ movie, onClose }) => {
  const [currentLinkIndex, setCurrentLinkIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState<Comment[]>([
    {
      id: '1',
      user: 'MovieFan123',
      content: 'This scene is amazing! 🔥',
      timestamp: Date.now() - 300000,
      time: '5:23'
    },
    {
      id: '2',
      user: 'CinemaLover',
      content: 'The cinematography here is incredible',
      timestamp: Date.now() - 180000,
      time: '12:45'
    }
  ]);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) {
      const comment: Comment = {
        id: Date.now().toString(),
        user: 'You',
        content: newComment,
        timestamp: Date.now(),
        time: '15:30' // In a real app, this would be the current video time
      };
      setComments([comment, ...comments]);
      setNewComment('');
    }
  };

  const formatTimeAgo = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black z-50 flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-gray-900/90 backdrop-blur-sm">
        <div className="flex items-center space-x-4">
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-white" />
          </button>
          <div>
            <h1 className="text-white text-xl font-semibold">{movie.title}</h1>
            <p className="text-gray-400 text-sm">
              {movie.watch_links.length} source{movie.watch_links.length !== 1 ? 's' : ''} available
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center space-x-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-white" />
            <span className="text-white text-sm">Comments</span>
          </button>
          <button className="flex items-center space-x-2 px-3 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors">
            <Users className="w-4 h-4 text-white" />
            <span className="text-white text-sm">Watch Party</span>
          </button>
          <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
            <Share2 className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Video Player */}
        <div className="flex-1 bg-black flex items-center justify-center relative">
          {movie.watch_links.length > 0 ? (
            <video
              ref={videoRef}
              src={movie.watch_links[currentLinkIndex]}
              className="w-full h-full object-contain"
              controls
              autoPlay
              onError={() => {
                // Try next source if current one fails
                if (currentLinkIndex < movie.watch_links.length - 1) {
                  setCurrentLinkIndex(currentLinkIndex + 1);
                }
              }}
            />
          ) : (
            <div className="text-center text-gray-400">
              <Play className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg">No video sources available</p>
              <p className="text-sm">Please check back later</p>
            </div>
          )}

          {/* Source Selector */}
          {movie.watch_links.length > 1 && (
            <div className="absolute top-4 right-4 bg-black bg-opacity-70 rounded-lg p-2">
              <select
                value={currentLinkIndex}
                onChange={(e) => setCurrentLinkIndex(Number(e.target.value))}
                className="bg-transparent text-white text-sm outline-none"
              >
                {movie.watch_links.map((_, index) => (
                  <option key={index} value={index} className="bg-gray-800">
                    Source {index + 1}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Comments Sidebar */}
        <AnimatePresence>
          {showComments && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 400, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="bg-gray-900 border-l border-gray-800 flex flex-col"
            >
              <div className="p-4 border-b border-gray-800">
                <h3 className="text-white font-semibold">Live Comments</h3>
                <p className="text-gray-400 text-sm">{comments.length} comments</p>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {comments.map((comment) => (
                  <div key={comment.id} className="bg-gray-800 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white font-medium text-sm">{comment.user}</span>
                      <div className="flex items-center space-x-2 text-xs text-gray-400">
                        <span>{comment.time}</span>
                        <span>•</span>
                        <span>{formatTimeAgo(comment.timestamp)}</span>
                      </div>
                    </div>
                    <p className="text-gray-300 text-sm">{comment.content}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddComment} className="p-4 border-t border-gray-800">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a comment..."
                    className="flex-1 bg-gray-800 text-white px-3 py-2 rounded-lg border border-gray-700 focus:border-red-500 focus:outline-none text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm font-medium"
                  >
                    Send
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};