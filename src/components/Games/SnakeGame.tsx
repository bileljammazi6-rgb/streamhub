import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Trophy, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { SnakeGameState } from '../../types/games';
import toast from 'react-hot-toast';

const BOARD_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_FOOD = { x: 15, y: 15 };

export const SnakeGame: React.FC = () => {
  const { user } = useAuth();
  const [gameState, setGameState] = useState<SnakeGameState>({
    snake: INITIAL_SNAKE,
    food: INITIAL_FOOD,
    direction: 'RIGHT',
    score: 0,
    gameOver: false,
    paused: false
  });
  const [highScores, setHighScores] = useState<any[]>([]);
  const [gameSpeed, setGameSpeed] = useState(150);

  useEffect(() => {
    loadHighScores();
  }, []);

  useEffect(() => {
    if (!gameState.gameOver && !gameState.paused) {
      const gameLoop = setInterval(() => {
        moveSnake();
      }, gameSpeed);

      return () => clearInterval(gameLoop);
    }
  }, [gameState, gameSpeed]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (gameState.direction !== 'DOWN') {
            setGameState(prev => ({ ...prev, direction: 'UP' }));
          }
          break;
        case 'ArrowDown':
          if (gameState.direction !== 'UP') {
            setGameState(prev => ({ ...prev, direction: 'DOWN' }));
          }
          break;
        case 'ArrowLeft':
          if (gameState.direction !== 'RIGHT') {
            setGameState(prev => ({ ...prev, direction: 'LEFT' }));
          }
          break;
        case 'ArrowRight':
          if (gameState.direction !== 'LEFT') {
            setGameState(prev => ({ ...prev, direction: 'RIGHT' }));
          }
          break;
        case ' ':
          e.preventDefault();
          togglePause();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameState.direction]);

  const loadHighScores = async () => {
    try {
      const { data, error } = await supabase
        .from('game_scores')
        .select('*')
        .eq('game_type', 'snake')
        .order('score', { ascending: false })
        .limit(10);

      if (error) throw error;
      setHighScores(data || []);
    } catch (error) {
      console.error('Error loading high scores:', error);
    }
  };

  const saveScore = async (score: number) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('game_scores')
        .insert({
          user_id: user.id,
          username: user.user_metadata?.username || user.email?.split('@')[0] || 'Anonymous',
          game_type: 'snake',
          score: score
        });

      if (error) throw error;
      await loadHighScores();
      toast.success(`Score saved: ${score}!`);
    } catch (error) {
      console.error('Error saving score:', error);
      toast.error('Failed to save score');
    }
  };

  const moveSnake = () => {
    setGameState(prev => {
      const newSnake = [...prev.snake];
      const head = { ...newSnake[0] };

      switch (prev.direction) {
        case 'UP':
          head.y = head.y <= 0 ? BOARD_SIZE - 1 : head.y - 1;
          break;
        case 'DOWN':
          head.y = head.y >= BOARD_SIZE - 1 ? 0 : head.y + 1;
          break;
        case 'LEFT':
          head.x = head.x <= 0 ? BOARD_SIZE - 1 : head.x - 1;
          break;
        case 'RIGHT':
          head.x = head.x >= BOARD_SIZE - 1 ? 0 : head.x + 1;
          break;
      }

      // Check collision with self
      if (newSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
        return { ...prev, gameOver: true };
      }

      newSnake.unshift(head);

      // Check if food is eaten
      if (head.x === prev.food.x && head.y === prev.food.y) {
        const newFood = generateFood(newSnake);
        const newScore = prev.score + 10;
        const newSpeed = Math.max(50, gameSpeed - 2);
        setGameSpeed(newSpeed);
        return {
          ...prev,
          snake: newSnake,
          food: newFood,
          score: newScore
        };
      } else {
        newSnake.pop();
        return {
          ...prev,
          snake: newSnake
        };
      }
    });
  };

  const generateFood = (snake: Array<{ x: number; y: number }>) => {
    let food;
    do {
      food = {
        x: Math.floor(Math.random() * BOARD_SIZE),
        y: Math.floor(Math.random() * BOARD_SIZE)
      };
    } while (snake.some(segment => segment.x === food.x && segment.y === food.y));
    return food;
  };

  const resetGame = () => {
    setGameState({
      snake: INITIAL_SNAKE,
      food: INITIAL_FOOD,
      direction: 'RIGHT',
      score: 0,
      gameOver: false,
      paused: false
    });
    setGameSpeed(150);
  };

  const togglePause = () => {
    setGameState(prev => ({ ...prev, paused: !prev.paused }));
  };

  const handleGameOver = () => {
    if (gameState.score > 0) {
      saveScore(gameState.score);
    }
  };

  useEffect(() => {
    if (gameState.gameOver) {
      handleGameOver();
    }
  }, [gameState.gameOver]);

  const renderBoard = () => {
    const board = [];
    for (let y = 0; y < BOARD_SIZE; y++) {
      for (let x = 0; x < BOARD_SIZE; x++) {
        const isSnake = gameState.snake.some(segment => segment.x === x && segment.y === y);
        const isHead = gameState.snake[0]?.x === x && gameState.snake[0]?.y === y;
        const isFood = gameState.food.x === x && gameState.food.y === y;

        let className = 'w-4 h-4 border border-gray-700';
        if (isHead) {
          className += ' bg-green-500';
        } else if (isSnake) {
          className += ' bg-green-400';
        } else if (isFood) {
          className += ' bg-red-500';
        } else {
          className += ' bg-gray-800';
        }

        board.push(
          <div key={`${x}-${y}`} className={className} />
        );
      }
    }
    return board;
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Game Board */}
      <div className="flex-1">
        <div className="bg-gray-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-white">Snake Game</h2>
            <div className="flex items-center space-x-2">
              <span className="text-white font-semibold">Score: {gameState.score}</span>
              <button
                onClick={togglePause}
                className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                {gameState.paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
              <button
                onClick={resetGame}
                className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {gameState.gameOver ? (
            <div className="text-center py-8">
              <div className="text-red-400 text-xl mb-4">Game Over!</div>
              <div className="text-white text-lg mb-4">Final Score: {gameState.score}</div>
              <button
                onClick={resetGame}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Play Again
              </button>
            </div>
          ) : (
            <div className="flex justify-center">
              <div 
                className="grid gap-0.5"
                style={{ 
                  gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)`,
                  width: `${BOARD_SIZE * 16 + BOARD_SIZE - 1}px`
                }}
              >
                {renderBoard()}
              </div>
            </div>
          )}

          <div className="mt-4 text-center text-gray-400 text-sm">
            <p>Use arrow keys to control the snake</p>
            <p>Press spacebar to pause/resume</p>
          </div>
        </div>
      </div>

      {/* Controls and Leaderboard */}
      <div className="w-full lg:w-80 space-y-6">
        {/* Controls */}
        <div className="bg-gray-800 rounded-xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Controls</h3>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div></div>
            <button className="p-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600">
              <ArrowUp className="w-6 h-6 mx-auto" />
            </button>
            <div></div>
            <button className="p-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600">
              <ArrowLeft className="w-6 h-6 mx-auto" />
            </button>
            <div className="p-3 bg-gray-700 text-white rounded-lg">
              <span className="text-xs">SPACE</span>
            </div>
            <button className="p-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600">
              <ArrowRight className="w-6 h-6 mx-auto" />
            </button>
            <div></div>
            <button className="p-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600">
              <ArrowDown className="w-6 h-6 mx-auto" />
            </button>
            <div></div>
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
                  <span className="text-white font-medium">{score.username}</span>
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
