import React, { useState } from 'react';
import { useSocket } from '../context/SocketContext';
import Avatar from '../components/Avatar';
import { Copy, Check, Users, Play, Crown, AlertCircle, Settings, Clock } from 'lucide-react';

export default function LobbyScreen() {
  const { roomState, isHost, startRound, updateSettings, errorMessage } = useSocket();
  const [copied, setCopied] = useState(false);

  const players = roomState?.players || [];
  const roomCode = roomState?.code || '';
  const settings = roomState?.settings || { clueTimer: 60, votingTimer: 45 };
  const canStart = players.length >= 4;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClueTimerChange = (clueTimer) => {
    updateSettings({ clueTimer, votingTimer: settings.votingTimer });
  };

  const handleVotingTimerChange = (votingTimer) => {
    updateSettings({ clueTimer: settings.clueTimer, votingTimer });
  };

  return (
    <div className="w-full max-w-md mx-auto p-4 space-y-5">
      {/* Room Code Share Banner */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-blue-950/60 rounded-card p-5 border border-blue-200 dark:border-blue-900/60 shadow-sm text-center space-y-2">
        <span className="text-xs font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wider">Share Room Code With Friends</span>
        <div className="flex items-center justify-center gap-3">
          <span className="font-mono text-3xl font-black text-blue-950 dark:text-blue-200 tracking-widest bg-white dark:bg-slate-900 px-4 py-1.5 rounded-xl border border-blue-200 dark:border-blue-800 shadow-inner">
            {roomCode}
          </span>
          <button
            type="button"
            onClick={handleCopyCode}
            className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm btn-bounce flex items-center justify-center"
            title="Copy Code"
          >
            {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
          </button>
        </div>
        {copied && <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 animate-fade-in">Code Copied to Clipboard!</p>}
      </div>

      {/* Error display */}
      {errorMessage && (
        <div className="p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold rounded-xl">
          {errorMessage}
        </div>
      )}

      {/* Host Customizable House Rules */}
      <div className="bg-white dark:bg-slate-800/90 rounded-card p-5 border border-blue-100 dark:border-slate-700 shadow-card space-y-3 transition-colors">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-2.5">
          <Settings className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <h3 className="font-heading font-bold text-slate-800 dark:text-slate-100 text-sm">
            House Rules &amp; Timers {isHost ? '(Host Controls)' : '(Room Settings)'}
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          {/* Clue Phase Timer Selector */}
          <div className="space-y-1.5 bg-blue-50/50 dark:bg-slate-900/60 p-3 rounded-2xl border border-blue-100/80 dark:border-slate-700/80">
            <span className="font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-blue-500" /> Clues Timer
            </span>
            {isHost ? (
              <div className="flex gap-1">
                {[30, 45, 60, 90].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleClueTimerChange(t)}
                    className={`flex-1 py-1 rounded-lg font-bold text-[11px] transition-all btn-bounce ${
                      settings.clueTimer === t
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {t}s
                  </button>
                ))}
              </div>
            ) : (
              <div className="font-bold text-blue-700 dark:text-blue-300 text-sm">{settings.clueTimer} Seconds</div>
            )}
          </div>

          {/* Voting Phase Timer Selector */}
          <div className="space-y-1.5 bg-blue-50/50 dark:bg-slate-900/60 p-3 rounded-2xl border border-blue-100/80 dark:border-slate-700/80">
            <span className="font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-cyan-500" /> Voting Timer
            </span>
            {isHost ? (
              <div className="flex gap-1">
                {[30, 45, 60].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleVotingTimerChange(t)}
                    className={`flex-1 py-1 rounded-lg font-bold text-[11px] transition-all btn-bounce ${
                      settings.votingTimer === t
                        ? 'bg-cyan-600 text-white shadow-xs'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {t}s
                  </button>
                ))}
              </div>
            ) : (
              <div className="font-bold text-cyan-700 dark:text-cyan-300 text-sm">{settings.votingTimer} Seconds</div>
            )}
          </div>
        </div>
      </div>

      {/* Players List Card */}
      <div className="bg-white dark:bg-slate-800/90 rounded-card p-5 border border-blue-100 dark:border-slate-700 shadow-card space-y-4 transition-colors">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="font-heading font-bold text-slate-800 dark:text-slate-100 text-base">Connected Players</h2>
          </div>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
            canStart ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300' : 'bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300'
          }`}>
            {players.length} / 10 Players
          </span>
        </div>

        {/* Players Grid */}
        <div className="grid grid-cols-2 gap-3">
          {players.map((player) => (
            <div
              key={player.id}
              className="flex items-center gap-3 p-3 rounded-2xl bg-blue-50/50 dark:bg-slate-900/60 border border-blue-100/80 dark:border-slate-700 transition-all hover:bg-blue-50 dark:hover:bg-slate-900"
            >
              <Avatar avatar={player.avatar} size="md" />
              <div className="overflow-hidden">
                <div className="font-heading font-bold text-slate-800 dark:text-slate-100 text-sm truncate flex items-center gap-1">
                  {player.name}
                </div>
                {player.isHost ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-950 px-1.5 py-0.2 rounded">
                    <Crown className="w-3 h-3 text-amber-500" /> Host
                  </span>
                ) : (
                  <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">Ready</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Player Count Alert */}
        {!canStart && (
          <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60 rounded-xl text-blue-800 dark:text-blue-300 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
            <span>Need at least 4 players to start the game ({4 - players.length} more needed).</span>
          </div>
        )}
      </div>

      {/* Start Button or Waiting Banner */}
      {isHost ? (
        <button
          type="button"
          onClick={startRound}
          disabled={!canStart}
          className={`w-full py-4 px-6 rounded-btn text-white font-heading font-extrabold text-base flex items-center justify-center gap-2 shadow-lg transition-all btn-bounce ${
            canStart
              ? 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-blue-600/25'
              : 'bg-slate-300 dark:bg-slate-800 text-slate-500 dark:text-slate-600 cursor-not-allowed shadow-none'
          }`}
        >
          <Play className="w-5 h-5 fill-current" /> Start Game Round
        </button>
      ) : (
        <div className="p-4 bg-white dark:bg-slate-800 rounded-card border border-blue-100 dark:border-slate-700 shadow-sm text-center space-y-2">
          <div className="inline-block animate-bounce text-2xl">⏳</div>
          <p className="font-heading font-bold text-slate-800 dark:text-slate-100 text-sm">
            Waiting for Host to start...
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500">The host will launch the round once all players are in!</p>
        </div>
      )}
    </div>
  );
}
