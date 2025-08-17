export interface GameScore {
  id: string;
  user_id: string;
  username: string;
  game_type: 'snake' | 'tetris' | 'memory' | 'puzzle';
  score: number;
  level?: number;
  time_played?: number;
  created_at: string;
}

export interface GameSession {
  id: string;
  user_id: string;
  game_type: 'snake' | 'tetris' | 'memory' | 'puzzle';
  is_active: boolean;
  current_score: number;
  current_level: number;
  start_time: string;
  end_time?: string;
}

export interface SnakeGameState {
  snake: Array<{ x: number; y: number }>;
  food: { x: number; y: number };
  direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
  score: number;
  gameOver: boolean;
  paused: boolean;
}

export interface TetrisGameState {
  board: number[][];
  currentPiece: number[][];
  currentPosition: { x: number; y: number };
  score: number;
  level: number;
  linesCleared: number;
  gameOver: boolean;
  paused: boolean;
}

export interface MemoryGameState {
  cards: Array<{ id: number; value: string; isFlipped: boolean; isMatched: boolean }>;
  flippedCards: number[];
  score: number;
  moves: number;
  gameOver: boolean;
  timeElapsed: number;
}

export interface PuzzleGameState {
  tiles: number[];
  emptyTileIndex: number;
  moves: number;
  timeElapsed: number;
  gameOver: boolean;
  isSolved: boolean;
}
