import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, RotateCcw, Trophy, Clock, Target } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { MemoryGameState } from '../../types/games';
import toast from 'react-hot-toast';

const CARD_SYMBOLS = ['🎬', '🎭', '🎪', '🎨', '🎵', '🎮', '🎯', '🎲', '🎸', '🎹', '🎺', '🎻'];
const GAME_SIZE = 12; // 6 pairs

export const MemoryGame: React.FC = () => {
  const { user } = useAuth();
  const [gameState, setGameState] = useState<MemoryGameState>({
    cards: [],
    flippedCards: [],
    score: 0,
    moves: 0,
    gameOver: false,
    timeElapsed: 0
  });
  const [highScores, setHighScores] = useState<any[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timer, setTimer] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadHighScores();
    initializeGame();
  }, []);

  useEffect(() => {
    if (isPlaying && !gameState.gameOver) {
      const interval = setInterval(() => {
        setGameState(prev => ({ ...prev, timeElapsed: prev.timeElapsed + 1 }));
      }, 1000);
      setTimer(interval);
      return () => clearInterval(interval);
    }
  }, [isPlaying, gameState.gameOver]);

  const loadHighScores = async () => {
    try {
      const { data, error } = await supabase
        .from('game_scores')
        .select('*')
        .eq('game_type', 'memory')
        .order('score', { ascending: false })
        .limit(10);

      if (error) throw error;
      setHighScores(data || []);
    } catch (error) {
      console.error('Error loading high scores:', error);
    }
  };

  const saveScore = async (score: number, moves: number, timeElapsed: number) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('game_scores')
        .insert({
          user_id: user.id,
          username: user.user_metadata?.username || user.email?.split('@')[0] || 'Anonymous',
          game_type: 'memory',
          score: score,
          time_played: timeElapsed
        });

      if (error) throw error;
      await loadHighScores();
      toast.success(`Score saved: ${score} points in ${Math.floor(timeElapsed / 60)}:${(timeElapsed % 60).toString().padStart(2, '0')}!`);
    } catch (error) {
      console.error('Error saving score:', error);
      toast.error('Failed to save score');
    }
  };

  const initializeGame = () => {
    const symbols = CARD_SYMBOLS.slice(0, GAME_SIZE / 2);
    const cards = [...symbols, ...symbols]
      .sort(() => Math.random() - 0.5)
      .map((symbol, index) => ({
        id: index,
        value: symbol,
        isFlipped: false,
        isMatched: false
      }));

    setGameState({
      cards,
      flippedCards: [],
      score: 0,
      moves: 0,
      gameOver: false,
      timeElapsed: 0
    });
    setIsPlaying(false);
  };

  const startGame = () => {
    setIsPlaying(true);
    setGameState(prev => ({ ...prev, timeElapsed: 0 }));
  };

  const handleCardClick = (cardId: number) => {
    if (!isPlaying || gameState.gameOver) return;

    const card = gameState.cards.find(c => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;

    if (gameState.flippedCards.length === 0) {
      // First card flipped
      setGameState(prev => ({
        ...prev,
        cards: prev.cards.map(c => c.id === cardId ? { ...c, isFlipped: true } : c),
        flippedCards: [cardId]
      }));
    } else if (gameState.flippedCards.length === 1) {
      // Second card flipped
      const firstCardId = gameState.flippedCards[0];
      const firstCard = gameState.cards.find(c => c.id === firstCardId);
      
      setGameState(prev => ({
        ...prev,
        cards: prev.cards.map(c => c.id === cardId ? { ...c, isFlipped: true } : c),
        flippedCards: [...prev.flippedCards, cardId],
        moves: prev.moves + 1
      }));

      // Check for match
      setTimeout(() => {
        if (firstCard && card && firstCard.value === card.value) {
          // Match found
          setGameState(prev => ({
            ...prev,
            cards: prev.cards.map(c => 
              c.id === cardId || c.id === firstCardId 
                ? { ...c, isMatched: true, isFlipped: true }
                : c
            ),
            flippedCards: [],
            score: prev.score + 10
          }));

          // Check if game is complete
          setTimeout(() => {
            setGameState(prev => {
              const allMatched = prev.cards.every(c => c.isMatched);
              if (allMatched) {
                const finalScore = prev.score + 10 + Math.max(0, 100 - prev.moves * 2) + Math.max(0, 100 - Math.floor(prev.timeElapsed / 10));
                setIsPlaying(false);
                saveScore(finalScore, prev.moves, prev.timeElapsed);
                return { ...prev, gameOver: true, score: finalScore };
              }
              return prev;
            });
          }, 500);
        } else {
          // No match
          setGameState(prev => ({
            ...prev,
            cards: prev.cards.map(c => 
              c.id === cardId || c.id === firstCardId 
                ? { ...c, isFlipped: false }
                : c
            ),
            flippedCards: []
          }));
        }
      }, 1000);
    }
  };

  const resetGame = () => {
    if (timer) clearInterval(timer);
    initializeGame();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Game Board */}
      <div className="flex-1">
        <div className="bg-gray-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Memory Game</h2>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Target className="w-5 h-5 text-blue-400" />
                <span className="text-white font-semibold">Score: {gameState.score}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-green-400" />
                <span className="text-white font-semibold">{formatTime(gameState.timeElapsed)}</span>
              </div>
              <span className="text-white font-semibold">Moves: {gameState.moves}</span>
            </div>
          </div>

          {!isPlaying && !gameState.gameOver ? (
            <div className="text-center py-8">
              <div className="text-white text-xl mb-4">Ready to play?</div>
              <button
                onClick={startGame}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Play className="w-5 h-5 inline mr-2" />
                Start Game
              </button>
            </div>
          ) : gameState.gameOver ? (
            <div className="text-center py-8">
              <div className="text-green-400 text-xl mb-4">🎉 Congratulations! 🎉</div>
              <div className="text-white text-lg mb-4">Final Score: {gameState.score}</div>
              <div className="text-gray-400 mb-4">
                Time: {formatTime(gameState.timeElapsed)} | Moves: {gameState.moves}
              </div>
              <button
                onClick={resetGame}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <RotateCcw className="w-5 h-5 inline mr-2" />
                Play Again
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-4">
              {gameState.cards.map((card) => (
                <motion.div
                  key={card.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleCardClick(card.id)}
                  className={`aspect-square rounded-lg cursor-pointer flex items-center justify-center text-4xl transition-all duration-300 ${
                    card.isFlipped || card.isMatched
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-700 text-gray-700 hover:bg-gray-600'
                  } ${card.isMatched ? 'ring-2 ring-green-400' : ''}`}
                >
                  {(card.isFlipped || card.isMatched) && card.value}
                </motion.div>
              ))}
            </div>
          )}

          <div className="mt-6 text-center text-gray-400 text-sm">
            <p>Click cards to find matching pairs</p>
            <p>Complete the game with the fewest moves and fastest time!</p>
          </div>
        </div>
      </div>

      {/* Stats and Leaderboard */}
      <div className="w-full lg:w-80 space-y-6">
        {/* Game Stats */}
        <div className="bg-gray-800 rounded-xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Game Stats</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-400">Time:</span>
              <span className="text-white font-semibold">{formatTime(gameState.timeElapsed)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Moves:</span>
              <span className="text-white font-semibold">{gameState.moves}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Score:</span>
              <span className="text-white font-semibold">{gameState.score}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Pairs Found:</span>
              <span className="text-white font-semibold">
                {gameState.cards.filter(c => c.isMatched).length / 2}
              </span>
            </div>
          </div>
        </div>

        {/* Leaderboard */}
        <div className="bg-gray-800 rounded-xl p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Trophy className="w-5 h-5 text-yellow-500" />
            <h3 className="text-xl font-bold text-white">Leaderboard</h3>
          </div>
          <div className="space-y-2">
            {highScores.map((score, index) => (
              <div key={score.id} className="flex items-center justify-between bg-gray-700 rounded-lg p-3">
                <div className="flex items-center space-x-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold ${
                    index === 0 ? 'bg-yellow-500 text-black' :
                    index === 1 ? 'bg-gray-400 text-black' :
                    index === 2 ? 'bg-yellow-700 text-white' :
                    'bg-gray-600 text-white'
                  }`}>
                    {index + 1}
                  </span>
                  <div>
                    <div className="text-white font-medium">{score.username}</div>
                    <div className="text-gray-400 text-xs">
                      {score.time_played ? `${Math.floor(score.time_played / 60)}:${(score.time_played % 60).toString().padStart(2, '0')}` : 'N/A'}
                    </div>
                  </div>
                </div>
                <span className="text-green-400 font-bold">{score.score}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
