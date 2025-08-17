import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../../lib/supabase';
import { Users, MessageCircle, Share, Copy, Play, Pause, Volume2, VolumeX } from 'lucide-react';
import toast from 'react-hot-toast';

interface WatchParty {
  id: string;
  room_code: string;
  host_id: string;
  content_type: 'movie' | 'episode';
  content_id: string;
  content_title: string;
  is_playing: boolean;
  current_time: number;
  created_at: string;
}

interface Participant {
  id: string;
  user_id: string;
  username: string;
  joined_at: string;
  is_host: boolean;
}

interface Message {
  id: string;
  user_id: string;
  username: string;
  message: string;
  timestamp: string;
}

interface WatchPartyProps {
  movie?: any;
  series?: any;
  episode?: any;
  onClose: () => void;
}

export const WatchParty: React.FC<WatchPartyProps> = ({ movie, series, episode, onClose }) => {
  const [watchParty, setWatchParty] = useState<WatchParty | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isHost, setIsHost] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [roomCode, setRoomCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (movie || series || episode) {
      createWatchParty();
    }
  }, [movie, series, episode]);

  useEffect(() => {
    if (watchParty) {
      subscribeToWatchParty();
    }
  }, [watchParty]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const createWatchParty = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('Please log in to create a watch party');
        return;
      }

      const content = movie || series || episode;
      const contentType = movie ? 'movie' : 'episode';
      const contentId = content.id;

      const { data, error } = await supabase
        .rpc('create_watch_party', {
          p_content_type: contentType,
          p_content_id: contentId,
          p_content_title: content.title
        });

      if (error) throw error;

      setWatchParty(data);
      setIsHost(true);
      setRoomCode(data.room_code);
      toast.success(`Watch party created! Room code: ${data.room_code}`);
    } catch (error) {
      console.error('Error creating watch party:', error);
      toast.error('Failed to create watch party');
    }
  };

  const joinWatchParty = async (code: string) => {
    try {
      setIsJoining(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('Please log in to join a watch party');
        return;
      }

      const { data, error } = await supabase
        .from('watch_party_participants')
        .insert({
          watch_party_id: code,
          user_id: user.id,
          is_host: false
        })
        .select(`
          watch_parties!inner(*)
        `)
        .single();

      if (error) throw error;

      setWatchParty(data.watch_parties);
      setIsHost(false);
      setRoomCode(code);
      setShowJoinModal(false);
      toast.success('Joined watch party successfully!');
    } catch (error) {
      console.error('Error joining watch party:', error);
      toast.error('Failed to join watch party');
    } finally {
      setIsJoining(false);
    }
  };

  const subscribeToWatchParty = () => {
    if (!watchParty) return;

    // Subscribe to watch party updates
    const watchPartySubscription = supabase
      .channel(`watch_party_${watchParty.id}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'watch_parties',
        filter: `id=eq.${watchParty.id}`
      }, (payload) => {
        const updatedParty = payload.new as WatchParty;
        setWatchParty(updatedParty);
        setIsPlaying(updatedParty.is_playing);
        setCurrentTime(updatedParty.current_time);
        
        if (videoRef.current) {
          if (updatedParty.is_playing) {
            videoRef.current.play();
          } else {
            videoRef.current.pause();
          }
          videoRef.current.currentTime = updatedParty.current_time;
        }
      })
      .subscribe();

    // Subscribe to participants
    const participantsSubscription = supabase
      .channel(`participants_${watchParty.id}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'watch_party_participants',
        filter: `watch_party_id=eq.${watchParty.id}`
      }, () => {
        loadParticipants();
      })
      .subscribe();

    // Subscribe to messages
    const messagesSubscription = supabase
      .channel(`messages_${watchParty.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'comments',
        filter: `watch_party_id=eq.${watchParty.id}`
      }, (payload) => {
        const newMessage = payload.new as Message;
        setMessages(prev => [...prev, newMessage]);
      })
      .subscribe();

    return () => {
      watchPartySubscription.unsubscribe();
      participantsSubscription.unsubscribe();
      messagesSubscription.unsubscribe();
    };
  };

  const loadParticipants = async () => {
    if (!watchParty) return;

    try {
      const { data, error } = await supabase
        .from('watch_party_participants')
        .select(`
          id,
          user_id,
          joined_at,
          is_host,
          users!inner(username)
        `)
        .eq('watch_party_id', watchParty.id);

      if (error) throw error;

      const formattedParticipants = data.map(p => ({
        id: p.id,
        user_id: p.user_id,
        username: p.users.username,
        joined_at: p.joined_at,
        is_host: p.is_host
      }));

      setParticipants(formattedParticipants);
    } catch (error) {
      console.error('Error loading participants:', error);
    }
  };

  const loadMessages = async () => {
    if (!watchParty) return;

    try {
      const { data, error } = await supabase
        .from('comments')
        .select(`
          id,
          message,
          created_at,
          users!inner(username)
        `)
        .eq('watch_party_id', watchParty.id)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const formattedMessages = data.map(m => ({
        id: m.id,
        user_id: m.users.id,
        username: m.users.username,
        message: m.message,
        timestamp: m.created_at
      }));

      setMessages(formattedMessages);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !watchParty) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('comments')
        .insert({
          watch_party_id: watchParty.id,
          user_id: user.id,
          message: newMessage.trim(),
          content_type: 'watch_party'
        });

      if (error) throw error;

      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    }
  };

  const togglePlayPause = async () => {
    if (!watchParty || !isHost) return;

    try {
      const newIsPlaying = !isPlaying;
      setIsPlaying(newIsPlaying);

      const { error } = await supabase
        .from('watch_parties')
        .update({
          is_playing: newIsPlaying,
          current_time: currentTime
        })
        .eq('id', watchParty.id);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating play state:', error);
    }
  };

  const seekTo = async (time: number) => {
    if (!watchParty || !isHost) return;

    try {
      setCurrentTime(time);
      const { error } = await supabase
        .from('watch_parties')
        .update({ current_time: time })
        .eq('id', watchParty.id);

      if (error) throw error;
    } catch (error) {
      console.error('Error seeking:', error);
    }
  };

  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomCode);
    toast.success('Room code copied to clipboard!');
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const content = movie || series || episode;
  const videoUrl = content?.watch_links?.[0] || '';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-gray-900 rounded-xl w-full max-w-6xl h-full max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-bold text-white">Watch Party</h2>
            {roomCode && (
              <div className="flex items-center space-x-2 bg-gray-800 px-3 py-1 rounded-lg">
                <span className="text-gray-400 text-sm">Room:</span>
                <span className="text-white font-mono">{roomCode}</span>
                <button
                  onClick={copyRoomCode}
                  className="text-gray-400 hover:text-white"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1 text-gray-400">
              <Users className="w-4 h-4" />
              <span className="text-sm">{participants.length}</span>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="flex-1 flex">
          {/* Video Player */}
          <div className="flex-1 relative">
            <video
              ref={videoRef}
              src={videoUrl}
              className="w-full h-full object-contain"
              onTimeUpdate={(e) => {
                if (isHost) {
                  setCurrentTime(e.currentTarget.currentTime);
                }
              }}
              onPlay={() => {
                if (isHost) {
                  setIsPlaying(true);
                }
              }}
              onPause={() => {
                if (isHost) {
                  setIsPlaying(false);
                }
              }}
            />
            
            {/* Video Controls */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
              <div className="flex items-center space-x-4">
                {isHost && (
                  <button
                    onClick={togglePlayPause}
                    className="text-white hover:text-gray-300"
                  >
                    {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                  </button>
                )}
                
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="text-white hover:text-gray-300"
                >
                  {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                </button>
                
                <div className="flex-1 bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full"
                    style={{ width: `${(currentTime / (videoRef.current?.duration || 1)) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Chat Sidebar */}
          <div className="w-80 bg-gray-800 flex flex-col">
            <div className="p-4 border-b border-gray-700">
              <h3 className="text-white font-semibold">Chat</h3>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((message) => (
                <div key={message.id} className="bg-gray-700 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-white font-medium text-sm">{message.username}</span>
                    <span className="text-gray-400 text-xs">
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-gray-300 text-sm">{message.message}</p>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            
            <div className="p-4 border-t border-gray-700">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Type a message..."
                  className="flex-1 bg-gray-700 text-white px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={sendMessage}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Join Modal */}
      <AnimatePresence>
        {showJoinModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-gray-800 rounded-xl p-6 w-96"
            >
              <h3 className="text-xl font-bold text-white mb-4">Join Watch Party</h3>
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value)}
                placeholder="Enter room code..."
                className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex space-x-2">
                <button
                  onClick={() => joinWatchParty(roomCode)}
                  disabled={isJoining}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {isJoining ? 'Joining...' : 'Join'}
                </button>
                <button
                  onClick={() => setShowJoinModal(false)}
                  className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
