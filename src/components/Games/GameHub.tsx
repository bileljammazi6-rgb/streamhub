import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Gamepad2, Trophy, Users, Zap, Target, Brain, Puzzle } from 'lucide-react';
import { SnakeGame } from './SnakeGame';
import { MemoryGame } from './MemoryGame';
import { useAuth } from '../../contexts/AuthContext';

type GameType = 'menu' | 'snake' | 'memory' | 'tetris' | 'puzzle';

export const GameHub: React.FC = () => {
  const [currentGame, setCurrentGame] = useState<GameType>('menu');
  const { user } = useAuth();

  const games = [
    {
      id: 'snake',
      name: 'Snake',
      description: 'Classic snake game with increasing speed',
      icon: Target,
      color: 'from-green-500 to-green-700',
      bgColor: 'bg-green-500',
      comingSoon: false
    },
    {
      id: 'memory',
      name: 'Memory Match',
      description: 'Find matching pairs of cards',
      icon: Brain,
      color: 'from-blue-500 to-blue-700',
      bgColor: 'bg-blue-500',
      comingSoon: false
    },
    {
      id: 'tetris',
      name: 'Tetris',
      description: 'Classic block stacking puzzle',
      icon: Puzzle,
      color: 'from-purple-500 to-purple-700',
      bgColor: 'bg-purple-500',
      comingSoon: true
    },
    {
      id: 'puzzle',
      name: 'Sliding Puzzle',
      description: 'Arrange tiles in correct order',
      icon: Puzzle,
      color: 'from-orange-500 to-orange-700',
      bgColor: 'bg-orange-500',
      comingSoon: true
    }
  ];

  const renderGame = () => {
    switch (currentGame) {
      case 'snake':
        return <SnakeGame />;
      case 'memory':
        return <MemoryGame />;
      case 'tetris':
        return (
          <div className="text-center py-12">
            <div className="text-gray-400 text-lg mb-4">🎮 Tetris Coming Soon!</div>
            <p className="text-gray-500 mb-6">This classic block-stacking game is under development.</p>
            <button
              onClick={() => setCurrentGame('menu')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Back to Games
            </button>
          </div>
        );
      case 'puzzle':
        return (
          <div className="text-center py-12">
            <div className="text-gray-400 text-lg mb-4">🧩 Sliding Puzzle Coming Soon!</div>
            <p className="text-gray-500 mb-6">This sliding tile puzzle game is under development.</p>
            <button
              onClick={() => setCurrentGame('menu')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Back to Games
            </button>
          </div>
        );
      default:
        return renderGameMenu();
    }
  };

  const renderGameMenu = () => (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center space-x-3 mb-4">
          <Gamepad2 className="w-8 h-8 text-purple-400" />
          <h1 className="text-3xl font-bold text-white">Game Hub</h1>
        </div>
        <p className="text-gray-400 text-lg">
          Choose your game and compete for high scores!
        </p>
      </div>

      {/* Game Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {games.map((game) => (
          <motion.div
            key={game.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => !game.comingSoon && setCurrentGame(game.id as GameType)}
            className={`bg-gray-800 rounded-xl p-6 cursor-pointer transition-all duration-200 ${
              game.comingSoon ? 'opacity-60 cursor-not-allowed' : 'hover:bg-gray-700'
            }`}
          >
            <div className="flex items-start space-x-4">
              <div className={`p-3 rounded-lg ${game.bgColor}`}>
                <game.icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <h3 className="text-xl font-bold text-white">{game.name}</h3>
                  {game.comingSoon && (
                    <span className="px-2 py-1 bg-yellow-600 text-yellow-100 text-xs rounded-full">
                      Coming Soon
                    </span>
                  )}
                </div>
                <p className="text-gray-400 mb-4">{game.description}</p>
                {!game.comingSoon && (
                  <button
                    className={`px-4 py-2 bg-gradient-to-r ${game.color} text-white rounded-lg hover:opacity-90 transition-opacity`}
                  >
                    Play Now
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gray-800 rounded-xl p-6 text-center">
          <Trophy className="w-8 h-8 text-yellow-500 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-white mb-2">Leaderboards</h3>
          <p className="text-gray-400 text-sm">Compete with other players and track your progress</p>
        </div>
        <div className="bg-gray-800 rounded-xl p-6 text-center">
          <Users className="w-8 h-8 text-blue-500 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-white mb-2">Multiplayer Ready</h3>
          <p className="text-gray-400 text-sm">Play with friends in real-time (coming soon)</p>
        </div>
        <div className="bg-gray-800 rounded-xl p-6 text-center">
          <Zap className="w-8 h-8 text-green-500 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-white mb-2">Instant Play</h3>
          <p className="text-gray-400 text-sm">No downloads required, play directly in your browser</p>
        </div>
      </div>

      {/* User Stats */}
      {user && (
        <div className="bg-gray-800 rounded-xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Your Gaming Stats</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">0</div>
              <div className="text-gray-400 text-sm">Games Played</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">0</div>
              <div className="text-gray-400 text-sm">High Scores</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-400">0</div>
              <div className="text-gray-400 text-sm">Total Score</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-400">0</div>
              <div className="text-gray-400 text-sm">Achievements</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Navigation */}
      {currentGame !== 'menu' && (
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentGame('menu')}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            <Gamepad2 className="w-4 h-4" />
            <span>Back to Games</span>
          </button>
          <div className="text-white font-semibold">
            Playing: {games.find(g => g.id === currentGame)?.name}
          </div>
        </div>
      )}

      {/* Game Content */}
      {renderGame()}
    </div>
  );
};