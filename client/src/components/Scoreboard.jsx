import React from 'react';
import Avatar from './Avatar';
import { Trophy } from 'lucide-react';

export default function Scoreboard({ players = [], lastResult = null }) {
  // Sort players by cumulative score descending
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="bg-white dark:bg-slate-800/90 rounded-card p-5 border border-cardBorder dark:border-slate-700 shadow-card space-y-4 transition-colors">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950/80 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-slate-800 dark:text-slate-100 text-base">Scoreboard</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Cumulative game points</p>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        {sortedPlayers.map((player, index) => {
          const roundDetails = lastResult?.roundScores?.[player.id];
          const isTop3 = index < 3;
          const rankColors = ['bg-amber-400 text-white', 'bg-slate-300 text-slate-700 dark:bg-slate-700 dark:text-slate-200', 'bg-amber-700 text-white'];

          return (
            <div
              key={player.id}
              className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                index === 0
                  ? 'bg-amber-50/50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/60 shadow-2xs'
                  : 'bg-slate-50/50 dark:bg-slate-900/50 border-slate-100 dark:border-slate-700/80'
              }`}
            >
              <div className="flex items-center gap-3">
                {/* Rank Badge */}
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    isTop3 ? rankColors[index] : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {index + 1}
                </div>

                {/* Avatar */}
                <Avatar avatar={player.avatar} role={lastResult ? player.role : null} size="md" />

                {/* Name */}
                <div>
                  <div className="font-heading font-bold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-1.5">
                    {player.name}
                    {player.isHost && (
                      <span className="text-[10px] bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-semibold px-1.5 py-0.2 rounded">
                        HOST
                      </span>
                    )}
                  </div>
                  {lastResult && roundDetails?.role && (
                    <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                      Role: <strong className="text-slate-700 dark:text-slate-300">{roundDetails.role}</strong>
                    </span>
                  )}
                </div>
              </div>

              {/* Score breakdown */}
              <div className="text-right">
                <div className="font-heading font-extrabold text-amber-600 dark:text-amber-400 text-base">
                  {player.score} pts
                </div>
                {roundDetails && (
                  <span className={`text-[11px] font-semibold ${roundDetails.points > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
                    +{roundDetails.points} this round
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
