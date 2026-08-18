import React, { useState } from 'react';
import { useSocket } from '../context/SocketContext';
import Avatar from '../components/Avatar';
import RoleCard from '../components/RoleCard';
import { ShieldCheck, Search, Lock } from 'lucide-react';

export default function PoliceDecisionScreen() {
  const { roomState, myRole, policeGuess } = useSocket();
  const [selectedSuspect, setSelectedSuspect] = useState(null);

  const players = roomState?.players || [];
  const votes = roomState?.votes || {};
  const isPolice = myRole?.roleKey === 'police';

  // Count votes per suspect for Police review
  const voteTallies = {};
  Object.values(votes).forEach((suspectId) => {
    voteTallies[suspectId] = (voteTallies[suspectId] || 0) + 1;
  });

  const handleConfirmGuess = () => {
    if (!selectedSuspect) return;
    policeGuess(selectedSuspect);
  };

  if (!isPolice) {
    return (
      <div className="w-full max-w-md mx-auto p-4 space-y-5">
        <RoleCard myRole={myRole} />

        {/* Suspense Waiting Card for Non-Police */}
        <div className="bg-white dark:bg-slate-800/90 rounded-card p-6 border border-cardBorder dark:border-slate-700 shadow-card text-center space-y-4 transition-colors">
          <div className="w-16 h-16 rounded-full bg-teal-100 dark:bg-teal-950/80 border-2 border-teal-300 dark:border-teal-700 flex items-center justify-center text-3xl mx-auto animate-pulse">
            ⭐
          </div>

          <div className="space-y-1">
            <h2 className="font-heading font-black text-slate-800 dark:text-slate-100 text-xl">
              The Police is Investigating...
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto leading-relaxed">
              The Police player is reviewing clues and team votes to make the single official guess!
            </p>
          </div>

          {/* Animated pulse status */}
          <div className="py-3 px-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-700 inline-flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-300">
            <Search className="w-4 h-4 animate-spin text-teal-600 dark:text-teal-400" />
            <span>Awaiting official arrest call...</span>
          </div>
        </div>
      </div>
    );
  }

  // POLICE PLAYER EXCLUSIVE INTERFACE
  return (
    <div className="w-full max-w-md mx-auto p-4 space-y-4">
      {/* Role Reminder */}
      <RoleCard myRole={myRole} />

      {/* Police Official Guess Card */}
      <div className="bg-white dark:bg-slate-800/90 rounded-card p-5 border-2 border-teal-400 dark:border-teal-600 shadow-card space-y-4 transition-colors">
        <div className="flex items-center gap-3 border-b border-teal-100 dark:border-teal-900/60 pb-3">
          <div className="w-10 h-10 rounded-xl bg-teal-500 text-white flex items-center justify-center shadow-md">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-heading font-black text-teal-900 dark:text-teal-200 text-base">
              OFFICIAL POLICE DECISION
            </h2>
            <p className="text-xs text-teal-700 dark:text-teal-400">
              Select who you believe is the Thief (Chor).
            </p>
          </div>
        </div>

        {/* Suspect Selection Grid */}
        <div className="grid grid-cols-2 gap-3">
          {players.map((player) => {
            const votesCount = voteTallies[player.id] || 0;
            const isSelected = selectedSuspect === player.id;

            return (
              <button
                key={player.id}
                type="button"
                onClick={() => setSelectedSuspect(player.id)}
                className={`relative flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all btn-bounce text-center ${
                  isSelected
                    ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/80 shadow-md scale-102 ring-2 ring-teal-300 dark:ring-teal-700'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                {/* Team Vote Tally Overlay */}
                <span className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                  {votesCount} {votesCount === 1 ? 'vote' : 'votes'}
                </span>

                <Avatar avatar={player.avatar} size="lg" className="mb-2 mt-2" />

                <span className="font-heading font-bold text-slate-800 dark:text-slate-100 text-sm truncate max-w-full">
                  {player.name}
                </span>

                <span className="text-[11px] font-semibold text-teal-700 dark:text-teal-300 mt-0.5">
                  {isSelected ? '★ Target Suspect' : 'Tap to select'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Confirm Arrest Button */}
        <button
          type="button"
          onClick={handleConfirmGuess}
          disabled={!selectedSuspect}
          className={`w-full py-4 px-6 rounded-btn text-white font-heading font-extrabold text-base flex items-center justify-center gap-2 shadow-lg transition-all btn-bounce ${
            selectedSuspect
              ? 'bg-teal-600 hover:bg-teal-700 active:bg-teal-800 shadow-teal-600/30'
              : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed shadow-none'
          }`}
        >
          <Lock className="w-5 h-5" /> Confirm Official Arrest
        </button>
      </div>
    </div>
  );
}
