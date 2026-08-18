import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { useSocket } from '../context/SocketContext';
import Avatar from '../components/Avatar';
import Scoreboard from '../components/Scoreboard';
import { soundManager } from '../utils/soundEffects';
import { Play } from 'lucide-react';

export default function RevealScreen() {
  const { roomState, nextRound, isHost } = useSocket();

  const lastResult = roomState?.lastResult;
  const players = roomState?.players || [];
  const isCorrect = lastResult?.isCorrect || false;

  // Trigger celebratory confetti & sound effects on reveal
  useEffect(() => {
    if (isCorrect) {
      soundManager.playVictoryFanfare();
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } else {
      soundManager.playThiefEscape();
    }
  }, [isCorrect]);

  return (
    <div className="w-full max-w-md mx-auto p-4 space-y-5">
      {/* Result Announcement Banner */}
      <div
        className={`rounded-card p-6 border-2 text-center shadow-lg space-y-3 animate-fade-in ${
          isCorrect
            ? 'bg-gradient-to-br from-emerald-50 via-teal-50 to-emerald-100 dark:from-emerald-950/80 dark:via-teal-950/80 dark:to-emerald-900/80 border-emerald-300 dark:border-emerald-700 text-emerald-950 dark:text-emerald-100'
            : 'bg-gradient-to-br from-rose-50 via-red-50 to-orange-50 dark:from-rose-950/80 dark:via-red-950/80 dark:to-orange-950/80 border-rose-300 dark:border-rose-700 text-rose-950 dark:text-rose-100'
        }`}
      >
        <div className="text-5xl animate-bounce">
          {isCorrect ? '👮‍♂️🎉' : '🎭💨'}
        </div>

        <div className="space-y-1">
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
            isCorrect ? 'bg-emerald-200/80 dark:bg-emerald-900/80 text-emerald-900 dark:text-emerald-200' : 'bg-rose-200/80 dark:bg-rose-900/80 text-rose-900 dark:text-rose-200'
          }`}>
            {isCorrect ? 'Arrest Successful!' : 'Thief Escaped!'}
          </span>
          <h2 className="font-heading font-black text-2xl tracking-tight">
            {isCorrect ? 'Police Caught The Thief!' : 'The Thief Evaded Capture!'}
          </h2>
          <p className="text-xs opacity-90 max-w-xs mx-auto leading-relaxed">
            {isCorrect
              ? `${lastResult?.police?.name} (Police) correctly arrested ${lastResult?.thief?.name} (Thief)! Police & King win points!`
              : `${lastResult?.police?.name} (Police) guessed ${lastResult?.guessed?.name}, but ${lastResult?.thief?.name} was the true Thief! Thief claims 500 bonus points!`}
          </p>
        </div>
      </div>

      {/* Key Roles Cards */}
      <div className="grid grid-cols-2 gap-3">
        {/* Police */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-3 border border-teal-200 dark:border-teal-800 shadow-sm flex items-center gap-3">
          <Avatar avatar={lastResult?.police?.avatar} role="police" size="md" />
          <div className="overflow-hidden">
            <span className="text-[10px] font-extrabold uppercase text-teal-700 dark:text-teal-400 tracking-wider">Police</span>
            <div className="font-heading font-bold text-slate-800 dark:text-slate-100 text-sm truncate">{lastResult?.police?.name}</div>
          </div>
        </div>

        {/* Thief */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-3 border border-rose-200 dark:border-rose-800 shadow-sm flex items-center gap-3">
          <Avatar avatar={lastResult?.thief?.avatar} role="thief" size="md" />
          <div className="overflow-hidden">
            <span className="text-[10px] font-extrabold uppercase text-rose-700 dark:text-rose-400 tracking-wider">True Thief</span>
            <div className="font-heading font-bold text-slate-800 dark:text-slate-100 text-sm truncate">{lastResult?.thief?.name}</div>
          </div>
        </div>
      </div>

      {/* Cumulative Scoreboard */}
      <Scoreboard players={players} lastResult={lastResult} />

      {/* Next Round Action */}
      {isHost ? (
        <button
          type="button"
          onClick={nextRound}
          className="w-full py-4 px-6 rounded-btn bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white font-heading font-extrabold text-base flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 btn-bounce transition-all"
        >
          <Play className="w-5 h-5 fill-current" /> Start Next Round
        </button>
      ) : (
        <div className="p-4 bg-white dark:bg-slate-800 rounded-card border border-cardBorder dark:border-slate-700 shadow-sm text-center text-xs text-slate-500 dark:text-slate-400 font-medium">
          Waiting for the host to start the next round...
        </div>
      )}
    </div>
  );
}
