import React, { useState } from 'react';
import { Eye, EyeOff, Sparkles } from 'lucide-react';
import { soundManager } from '../utils/soundEffects';

export default function RoleCard({ myRole }) {
  const [isFlipped, setIsFlipped] = useState(false);

  if (!myRole) return null;

  const handleFlip = () => {
    soundManager.playCardFlip();
    setIsFlipped(!isFlipped);
  };

  const roleThemeMap = {
    king: {
      title: 'KING (Raja)',
      badge: '👑',
      points: '+1000 Pts',
      bgColor: 'from-amber-400 to-amber-500',
      textColor: 'text-amber-900 dark:text-amber-300',
      lightBg: 'bg-amber-50 dark:bg-amber-950/80',
      borderColor: 'border-amber-300 dark:border-amber-700',
      goal: 'Sit back comfortably. Your kingdom guarantees you 1000 points this round!'
    },
    queen: {
      title: 'QUEEN (Rani)',
      badge: '👸',
      points: '+800 Pts',
      bgColor: 'from-amber-300 to-yellow-500',
      textColor: 'text-amber-900 dark:text-amber-300',
      lightBg: 'bg-amber-50 dark:bg-amber-950/80',
      borderColor: 'border-amber-300 dark:border-amber-700',
      goal: 'Your royal majesty collects 800 points automatically.'
    },
    police: {
      title: 'POLICE (Sipahi)',
      badge: '⭐',
      points: '+500 Pts',
      bgColor: 'from-teal-500 to-emerald-600',
      textColor: 'text-teal-900 dark:text-teal-300',
      lightBg: 'bg-emerald-50 dark:bg-emerald-950/80',
      borderColor: 'border-teal-300 dark:border-teal-700',
      goal: 'Analyze everyone\'s clues and votes! Correctly guess the Thief to score 500 pts.'
    },
    thief: {
      title: 'THIEF (Chor)',
      badge: '🎭',
      points: '+500 Pts',
      bgColor: 'from-rose-500 to-red-600',
      textColor: 'text-rose-900 dark:text-rose-300',
      lightBg: 'bg-rose-50 dark:bg-rose-950/80',
      borderColor: 'border-rose-300 dark:border-rose-700',
      goal: 'Deceive the Police! Act innocent, post clever clues, and evade capture to win 500 pts.'
    },
    soldier: {
      title: 'SOLDIER (Sena)',
      badge: '🛡️',
      points: '+300 Pts',
      bgColor: 'from-sky-400 to-blue-500',
      textColor: 'text-sky-900 dark:text-sky-300',
      lightBg: 'bg-sky-50 dark:bg-sky-950/80',
      borderColor: 'border-sky-300 dark:border-sky-700',
      goal: 'Guard the kingdom. Collect 300 points automatically.'
    }
  };

  const theme = roleThemeMap[myRole.roleKey] || roleThemeMap.soldier;

  return (
    <div className="w-full max-w-sm mx-auto my-3">
      <div
        className="relative h-44 w-full cursor-pointer perspective-1000"
        onClick={handleFlip}
      >
        <div
          className={`relative w-full h-full duration-500 transform-style-3d transition-transform ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* FRONT (HIDDEN / SECRET STATE) */}
          <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-amber-500 via-amber-600 to-orange-600 rounded-card shadow-card border-2 border-white/80 p-5 flex flex-col items-center justify-between text-white backface-hidden">
            <div className="flex items-center gap-1 text-amber-100 text-xs uppercase tracking-widest font-semibold">
              <Sparkles className="w-4 h-4" /> Secret Role Card
            </div>
            
            <div className="text-center space-y-1">
              <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl mx-auto border border-white/40 shadow-inner">
                ❓
              </div>
              <p className="font-heading text-lg font-bold">Tap to Reveal Role</p>
              <p className="text-xs text-amber-100/90">Keep it secret from other players!</p>
            </div>

            <div className="flex items-center gap-1.5 text-xs bg-black/20 px-3 py-1 rounded-full font-medium">
              <Eye className="w-3.5 h-3.5" /> Tap Card to View
            </div>
          </div>

          {/* BACK (REVEALED ROLE STATE) */}
          <div className={`absolute inset-0 w-full h-full bg-white dark:bg-slate-800 rounded-card shadow-card border-2 ${theme.borderColor} p-4 flex flex-col justify-between rotate-y-180 backface-hidden ${theme.lightBg}`}>
            {/* Top row */}
            <div className="flex items-center justify-between">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold bg-white dark:bg-slate-900 border ${theme.borderColor} ${theme.textColor} flex items-center gap-1`}>
                <span>{theme.badge}</span> {theme.title}
              </span>
              <span className="text-xs font-extrabold px-2 py-0.5 bg-white dark:bg-slate-900 border border-cardBorder dark:border-slate-700 rounded-md text-amber-600 dark:text-amber-400 shadow-2xs">
                {theme.points}
              </span>
            </div>

            {/* Middle objective */}
            <div className="my-1 flex items-start gap-3">
              <div className="text-4xl flex-shrink-0">{theme.badge}</div>
              <div>
                <h4 className={`font-heading text-base font-bold ${theme.textColor}`}>
                  {myRole.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug mt-0.5">
                  {theme.goal}
                </p>
              </div>
            </div>

            {/* Bottom hide tip */}
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-black/5 dark:border-white/10">
              <span>Objective: {theme.points}</span>
              <div className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
                <EyeOff className="w-3 h-3" /> Tap to Hide
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
