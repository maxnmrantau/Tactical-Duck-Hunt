/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Game } from './components/Game';
import { GameState } from './types';
import { Target, Trophy, Play, RefreshCw } from 'lucide-react';
import { soundManager } from './services/soundService';

export default function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [lastScore, setLastScore] = useState(0);

  const startGame = () => {
    soundManager.playLevelStart();
    setGameState(GameState.PLAYING);
  };
  const goToMenu = () => setGameState(GameState.MENU);
  const gameOver = useCallback((score: number) => {
    soundManager.playGameOver();
    setLastScore(score);
    setGameState(GameState.GAME_OVER);
  }, []);

  return (
    <div className="relative w-full h-screen bg-[#0A1F1F] text-white overflow-hidden font-sans select-none bg-geometric">
      <AnimatePresence mode="wait">
        {gameState === GameState.MENU && (
          <motion.div
            key="menu"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex flex-col items-center justify-center h-full gap-8 px-4"
          >
            <div className="flex flex-col items-center gap-2">
              <motion.div
                initial={{ rotate: -10, scale: 0.8 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: 'spring', damping: 10 }}
                className="bg-cyan-500 p-6 rounded-[2rem] shadow-[0_0_50px_rgba(34,211,238,0.3)] mb-4"
              >
                <Target size={64} className="text-[#0A1F1F]" />
              </motion.div>
              <h1 className="text-8xl font-black tracking-tighter text-center uppercase sm:text-[10rem] leading-none">
                DUCK<br />
                <span className="text-cyan-400">HUNT</span>
              </h1>
              <p className="text-white/30 font-mono text-[10px] tracking-[0.5em] uppercase mt-4">Tactical Refactor v2.04</p>
            </div>

            <div className="flex flex-col gap-4 w-full max-w-xs mt-8">
              <button
                onClick={startGame}
                className="group relative flex items-center justify-center gap-3 bg-cyan-400 text-[#0A1F1F] font-black py-5 px-8 rounded-2xl transition-all hover:bg-white hover:scale-105 active:scale-95 shadow-[0_10px_30px_rgba(34,211,238,0.2)]"
              >
                <Play size={20} fill="currentColor" />
                <span className="tracking-widest uppercase">Initiate Session</span>
              </button>
            </div>

            <div className="mt-12 flex gap-12">
              <div className="flex flex-col items-center">
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/30 mb-2">Previous Best</span>
                <span className="font-black italic text-3xl text-cyan-400 tracking-tighter">{lastScore.toLocaleString()}</span>
              </div>
            </div>
          </motion.div>
        )}

        {gameState === GameState.PLAYING && (
          <motion.div
            key="playing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full"
          >
            <Game onGameOver={gameOver} />
          </motion.div>
        )}

        {gameState === GameState.GAME_OVER && (
          <motion.div
            key="gameover"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center h-full gap-8"
          >
            <div className="flex flex-col items-center gap-2">
              <Trophy size={80} className="text-cyan-400 mb-4 animate-bounce" />
              <h2 className="text-7xl font-black italic uppercase tracking-tighter">SESSION COMPLETED</h2>
              <div className="flex flex-col items-center mt-6 hud-panel px-16 py-8 rounded-3xl">
                <span className="text-white/40 text-[10px] uppercase tracking-[0.4em] mb-2 font-bold">Acquired Points</span>
                <span className="text-8xl font-black text-cyan-400 tracking-tighter italic">{lastScore.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button
                onClick={startGame}
                className="flex items-center gap-3 bg-cyan-400 text-[#0A1F1F] font-black py-5 px-10 rounded-2xl hover:bg-white transition-all transform hover:scale-105 uppercase tracking-widest text-sm shadow-xl"
              >
                <RefreshCw size={20} />
                Re-Deploy
              </button>
              <button
                onClick={goToMenu}
                className="flex items-center gap-3 bg-white/5 border border-white/10 text-white font-black py-5 px-10 rounded-2xl hover:bg-white/10 transition-all uppercase tracking-widest text-sm"
              >
                Return to Base
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

