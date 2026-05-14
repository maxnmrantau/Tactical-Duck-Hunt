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
            className="flex flex-col items-center justify-center h-full px-4 gap-2 sm:gap-8 [@media(max-height:500px)]:gap-1"
          >
            <div className="flex flex-col items-center gap-1 sm:gap-2 [@media(max-height:500px)]:scale-90 transition-transform">
              <motion.div
                initial={{ rotate: -10, scale: 0.8 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: 'spring', damping: 10 }}
                className="bg-cyan-500 p-2 sm:p-6 rounded-[1rem] sm:rounded-[2rem] shadow-[0_0_50px_rgba(34,211,238,0.3)] mb-1 sm:mb-4 hidden xs:block [@media(max-height:400px)]:hidden"
              >
                <Target size={24} className="text-[#0A1F1F] sm:w-[64px] sm:h-[64px]" />
              </motion.div>
              <h1 className="text-4xl sm:text-7xl md:text-8xl lg:text-[10rem] font-black tracking-tighter text-center uppercase leading-[0.75] sm:leading-none [@media(max-height:500px)]:text-4xl [@media(max-height:500px)]:leading-[0.8]">
                DUCK<br />
                <span className="text-cyan-400">HUNT</span>
              </h1>
              <p className="text-white/30 font-mono text-[7px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.5em] uppercase mt-0 sm:mt-4 whitespace-nowrap">Tactical Refactor v2.04</p>
            </div>

            <div className="flex flex-col gap-2 w-full max-w-[180px] sm:max-w-xs mt-2 sm:mt-10 [@media(max-height:500px)]:mt-2">
              <button
                onClick={startGame}
                className="group relative flex items-center justify-center gap-2 sm:gap-3 bg-cyan-400 text-[#0A1F1F] font-black py-2 sm:py-5 px-6 sm:px-8 rounded-lg sm:rounded-2xl transition-all hover:bg-white hover:scale-105 active:scale-95 shadow-[0_10px_30px_rgba(34,211,238,0.2)]"
              >
                <Play size={14} fill="currentColor" className="sm:w-[20px] sm:h-[20px]" />
                <span className="tracking-widest uppercase text-[9px] sm:text-base whitespace-nowrap">Initiate Session</span>
              </button>
            </div>

            <div className="mt-4 sm:mt-12 flex gap-8 sm:gap-12 [@media(max-height:500px)]:mt-2">
              <div className="flex flex-col items-center">
                <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-[0.2em] sm:tracking-[0.3em] text-white/30 mb-1 sm:mb-2 leading-none">Previous Best</span>
                <span className="font-black italic text-lg sm:text-3xl text-cyan-400 tracking-tighter leading-none">{lastScore.toLocaleString()}</span>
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
            className="flex flex-col items-center justify-center h-full px-4 text-center gap-2 sm:gap-8 [@media(max-height:500px)]:gap-1"
          >
            <div className="flex flex-col items-center gap-1 sm:gap-2">
              <Trophy className="text-cyan-400 mb-1 sm:mb-4 animate-bounce w-8 h-8 sm:w-20 sm:h-20 [@media(max-height:450px)]:hidden" />
              <h2 className="text-2xl sm:text-7xl font-black italic uppercase tracking-tighter leading-[0.75] sm:leading-none [@media(max-height:500px)]:text-2xl">SESSION COMPLETED</h2>
              <div className="flex flex-col items-center mt-2 sm:mt-6 hud-panel px-4 py-2 sm:px-16 sm:py-8 rounded-xl sm:rounded-3xl w-full max-w-[180px] sm:max-w-none [@media(max-height:500px)]:mt-1 [@media(max-height:500px)]:py-1">
                <span className="text-white/40 text-[7px] sm:text-[10px] uppercase tracking-[0.4em] mb-0.5 sm:mb-2 font-bold leading-none">Acquired Points</span>
                <span className="text-3xl sm:text-8xl font-black text-cyan-400 tracking-tighter italic leading-none">{lastScore.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex flex-row sm:flex-row gap-2 sm:gap-4 mt-2 sm:mt-8 w-full max-w-[240px] sm:max-w-none justify-center [@media(max-height:500px)]:mt-2">
              <button
                onClick={startGame}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 sm:gap-3 bg-cyan-400 text-[#0A1F1F] font-black py-2 sm:py-5 px-4 sm:px-10 rounded-lg sm:rounded-2xl transition-all hover:bg-white hover:scale-105 active:scale-95 uppercase tracking-widest text-[8px] sm:text-sm shadow-xl whitespace-nowrap"
              >
                <RefreshCw size={12} className="sm:w-[18px] sm:h-[18px]" />
                Re-Deploy
              </button>
              <button
                onClick={goToMenu}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 sm:gap-3 bg-white/5 border border-white/10 text-white font-black py-2 sm:py-5 px-4 sm:px-10 rounded-lg sm:rounded-2xl hover:bg-white/10 transition-all uppercase tracking-widest text-[8px] sm:text-sm whitespace-nowrap"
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

