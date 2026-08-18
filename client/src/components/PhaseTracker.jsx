import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { soundManager } from '../utils/soundEffects';
import { Sun, Moon, Volume2, VolumeX } from 'lucide-react';

const PHASES = [
  { key: 'lobby', label: 'Lobby' },
  { key: 'clues', label: 'Clues' },
  { key: 'voting', label: 'Voting' },
  { key: 'police_guess', label: 'Police Guess' },
  { key: 'reveal', label: 'Reveal' }
];

export default function PhaseTracker({ currentPhase = 'lobby', round = 0, roomCode = '' }) {
  const { isDark, toggleTheme } = useTheme();
  const [isMuted, setIsMuted] = useState(soundManager.isMuted());
  const currentIndex = PHASES.findIndex(p => p.key === currentPhase);

  const handleToggleMute = () => {
    const muted = soundManager.toggleMute();
    setIsMuted(muted);
    if (!muted) {
      soundManager.playClick();
    }
  };

  return (
    <div className="w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-blue-100 dark:border-blue-900/60 py-3 px-4 sticky top-0 z-30 shadow-sm transition-colors">
      <div className="max-w-md mx-auto flex flex-col gap-2">
        {/* Top Info Bar */}
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 font-mono tracking-wider font-bold border border-blue-200 dark:border-blue-800/80">
              ROOM: {roomCode}
            </span>
            {round > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                Round {round}
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider text-[11px] mr-1">
              {PHASES[currentIndex]?.label || 'Waiting'}
            </span>

            {/* Audio Mute Toggle Button */}
            <button
              type="button"
              onClick={handleToggleMute}
              className="p-1.5 rounded-full bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-blue-300 hover:scale-105 transition-all btn-bounce border border-blue-200 dark:border-blue-700 shadow-2xs"
              title={isMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
            </button>

            {/* Dark / Light Toggle Button */}
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                toggleTheme();
              }}
              className="p-1.5 rounded-full bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-blue-300 hover:scale-105 transition-all btn-bounce border border-blue-200 dark:border-blue-700 shadow-2xs"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-blue-600" />}
            </button>
          </div>
        </div>

        {/* Phase Timeline Indicator */}
        <div className="flex items-center justify-between relative gap-1">
          {PHASES.map((p, idx) => {
            const isActive = p.key === currentPhase;
            const isCompleted = idx < currentIndex;

            return (
              <React.Fragment key={p.key}>
                <div className="flex flex-col items-center flex-1 z-10">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                      isActive
                        ? 'bg-blue-600 text-white ring-4 ring-blue-100 dark:ring-blue-950 scale-110 shadow-md'
                        : isCompleted
                        ? 'bg-cyan-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {isCompleted ? '✓' : idx + 1}
                  </div>
                  <span
                    className={`text-[10px] font-medium mt-1 truncate max-w-[60px] text-center ${
                      isActive
                        ? 'text-blue-800 dark:text-blue-300 font-bold'
                        : isCompleted
                        ? 'text-cyan-700 dark:text-cyan-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {p.label}
                  </span>
                </div>

                {idx < PHASES.length - 1 && (
                  <div
                    className={`h-[2px] flex-1 -mt-4 transition-all duration-300 ${
                      idx < currentIndex
                        ? 'bg-cyan-500 dark:bg-cyan-500'
                        : 'bg-blue-100 dark:bg-slate-800'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
