import React, { useState } from 'react';
import { useSocket } from '../context/SocketContext';
import Avatar from '../components/Avatar';
import RoleCard from '../components/RoleCard';
import { CheckCircle2, ShieldAlert, ArrowRight } from 'lucide-react';

export default function VotingScreen() {
  const { roomState, socketId, castVote, startPoliceGuess, isHost, myRole } = useSocket();

  const players = roomState?.players || [];
  const votes = roomState?.votes || {};

  // Current user's vote
  const myVote = votes[socketId] || null;
  const [selectedSuspect, setSelectedSuspect] = useState(myVote);

  // Count votes per suspect
  const voteTallies = {};
  Object.values(votes).forEach((suspectId) => {
    voteTallies[suspectId] = (voteTallies[suspectId] || 0) + 1;
  });

  const handleVoteSubmit = (suspectId) => {
    setSelectedSuspect(suspectId);
    castVote(suspectId);
  };

  const totalVotesCast = Object.keys(votes).length;

  return (
    <div className="w-full max-w-md mx-auto p-4 space-y-4">
      {/* Role Reminder */}
      <RoleCard myRole={myRole} />

      {/* Voting Card Grid */}
      <div className="bg-white dark:bg-slate-800/90 rounded-card p-5 border border-cardBorder dark:border-slate-700 shadow-card space-y-4 transition-colors">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-500" />
            <div>
              <h2 className="font-heading font-bold text-slate-800 dark:text-slate-100 text-base">Cast Your Vote</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Who do you suspect is the Thief (Chor)?</p>
            </div>
          </div>

          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {totalVotesCast} / {players.length} Voted
          </span>
        </div>

        {/* Player Avatar Grid */}
        <div className="grid grid-cols-2 gap-3">
          {players.map((player) => {
            const isMe = player.id === socketId;
            const isSelected = selectedSuspect === player.id;
            const votesCount = voteTallies[player.id] || 0;

            return (
              <button
                key={player.id}
                type="button"
                onClick={() => handleVoteSubmit(player.id)}
                className={`relative flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all btn-bounce text-center ${
                  isSelected
                    ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/60 shadow-md scale-102 ring-2 ring-rose-300/50 dark:ring-rose-900/50'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                {/* Checkmark indicator */}
                {isSelected && (
                  <div className="absolute top-2 right-2 text-rose-500">
                    <CheckCircle2 className="w-5 h-5 fill-rose-500 text-white" />
                  </div>
                )}

                {/* Vote Count Badge */}
                {votesCount > 0 && (
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-rose-500 text-white text-[11px] font-extrabold shadow-sm">
                    {votesCount} {votesCount === 1 ? 'vote' : 'votes'}
                  </div>
                )}

                <Avatar avatar={player.avatar} size="lg" className="mb-2" />

                <span className="font-heading font-bold text-slate-800 dark:text-slate-100 text-sm truncate max-w-full">
                  {player.name} {isMe && '(You)'}
                </span>

                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {isSelected ? 'Selected Suspect' : 'Tap to suspect'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Host Control to move to Police Decision */}
      {isHost ? (
        <button
          type="button"
          onClick={startPoliceGuess}
          className="w-full py-3.5 px-6 rounded-btn bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white font-heading font-extrabold text-sm flex items-center justify-center gap-2 shadow-md btn-bounce transition-all"
        >
          Pass to Police for Official Call <ArrowRight className="w-4 h-4" />
        </button>
      ) : (
        <div className="text-center text-xs text-slate-500 dark:text-slate-400 font-medium pt-1">
          Once everyone votes, the host will hand over to the Police player!
        </div>
      )}
    </div>
  );
}
