import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../context/SocketContext';
import RoleCard from '../components/RoleCard';
import Avatar from '../components/Avatar';
import { soundManager } from '../utils/soundEffects';
import { Send, Clock, MessageSquare, ArrowRight, Smile } from 'lucide-react';

const QUICK_CLUE_EMOJIS = [
  // Smile & Happy
  { emoji: '😊', label: 'Smile' },
  { emoji: '😏', label: 'Smirk' },
  { emoji: '😂', label: 'Laugh' },
  { emoji: '😎', label: 'Cool' },
  { emoji: '😜', label: 'Playful' },
  // Anger & Reaction
  { emoji: '😡', label: 'Angry' },
  { emoji: '🤬', label: 'Rage' },
  { emoji: '😤', label: 'Frustrated' },
  { emoji: '🤨', label: 'Suspicious' },
  { emoji: '🤯', label: 'Mind Blown' },
  { emoji: '😱', label: 'Shocked' },
  // Mystery & Roles
  { emoji: '🕵️', label: 'Detective' },
  { emoji: '🤫', label: 'Secret' },
  { emoji: '😇', label: 'Innocent' },
  { emoji: '😈', label: 'Guilty' },
  { emoji: '🎭', label: 'Thief' },
  { emoji: '👮‍♂️', label: 'Police' },
  { emoji: '👑', label: 'King' },
  { emoji: '👸', label: 'Queen' },
  { emoji: '🛡️', label: 'Soldier' },
  { emoji: '🔍', label: 'Inspect' },
  { emoji: '💰', label: 'Loot' },
  { emoji: '👀', label: 'Watching' },
  { emoji: '🤡', label: 'Joker' }
];

export default function ClueScreen() {
  const { roomState, myRole, submitClue, startVoting, isHost } = useSocket();
  const [clueText, setClueText] = useState('');
  const [timeLeft, setTimeLeft] = useState(roomState?.timerSeconds || 60);
  const feedRef = useRef(null);

  const clues = roomState?.clues || [];

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 10 && prev > 1) {
          soundManager.playTimerTick();
        }
        if (prev <= 1) {
          clearInterval(timer);
          if (isHost) startVoting();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isHost]);

  // Scroll to bottom of clue feed
  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [clues]);

  const handleSendClue = (e) => {
    e.preventDefault();
    if (!clueText.trim()) return;
    submitClue(clueText);
    setClueText('');
  };

  const handleAddEmoji = (emoji) => {
    soundManager.playClick();
    setClueText((prev) => (prev ? `${prev} ${emoji}` : emoji));
  };

  return (
    <div className="w-full max-w-md mx-auto p-4 space-y-4">
      {/* Role Secret Flip Card */}
      <RoleCard myRole={myRole} />

      {/* Clues Timeline Feed Card */}
      <div className="bg-white dark:bg-slate-800/90 rounded-card p-5 border border-blue-100 dark:border-slate-700 shadow-card space-y-4 transition-colors">
        {/* Top Header & Timer */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="font-heading font-bold text-slate-800 dark:text-slate-100 text-base">Clue Feed</h2>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-slate-900 text-blue-800 dark:text-blue-300 text-xs font-bold font-mono border border-blue-200 dark:border-slate-700">
            <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400 animate-spin" />
            <span>{timeLeft}s</span>
          </div>
        </div>

        {/* Live Feed Stream */}
        <div
          ref={feedRef}
          className="h-52 overflow-y-auto space-y-3 pr-1 scroll-smooth"
        >
          {clues.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 text-xs text-center space-y-2 p-4">
              <span className="text-3xl">💡</span>
              <p className="font-medium text-slate-600 dark:text-slate-400">No clues posted yet!</p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">
                Share a subtle statement or drop emojis to hint or bluff without revealing your role.
              </p>
            </div>
          ) : (
            clues.map((c) => (
              <div
                key={c.id}
                className="flex items-start gap-2.5 p-2.5 rounded-2xl bg-blue-50/50 dark:bg-slate-900/60 border border-blue-100/80 dark:border-slate-700/80 text-xs animate-fade-in"
              >
                <Avatar avatar={c.senderAvatar} size="sm" />
                <div className="flex-1 overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="font-heading font-bold text-slate-800 dark:text-slate-200">{c.senderName}</span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">
                      {new Date(c.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-relaxed font-medium break-words">
                    "{c.text}"
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Quick Emoji Reaction / Clue Bar */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wider">
            <span className="flex items-center gap-1">
              <Smile className="w-3.5 h-3.5 text-blue-500" /> Reaction &amp; Clue Emojis
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-normal lowercase">scroll for more →</span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 no-scrollbar scroll-smooth">
            {QUICK_CLUE_EMOJIS.map(({ emoji, label }) => (
              <button
                key={label}
                type="button"
                onClick={() => handleAddEmoji(emoji)}
                className="px-2.5 py-1 rounded-xl bg-blue-50 dark:bg-slate-900 border border-blue-200 dark:border-slate-700 hover:bg-blue-100 dark:hover:bg-slate-800 text-base transition-all btn-bounce flex-shrink-0"
                title={`Add ${label}`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Clue Input Form */}
        <form onSubmit={handleSendClue} className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
          <input
            type="text"
            maxLength={140}
            placeholder="Write your clue or tap emojis..."
            value={clueText}
            onChange={(e) => setClueText(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-btn border border-blue-100 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs font-semibold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 transition-all placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={!clueText.trim()}
            className={`p-2.5 rounded-btn text-white transition-all btn-bounce flex items-center justify-center ${
              clueText.trim()
                ? 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-sm shadow-blue-600/30'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Host Action or Waiting for Voting */}
      {isHost ? (
        <button
          type="button"
          onClick={startVoting}
          className="w-full py-3.5 px-6 rounded-btn bg-cyan-600 hover:bg-cyan-700 active:bg-cyan-800 text-white font-heading font-extrabold text-sm flex items-center justify-center gap-2 shadow-md btn-bounce transition-all"
        >
          Proceed to Voting Phase <ArrowRight className="w-4 h-4" />
        </button>
      ) : (
        <div className="text-center text-xs text-slate-500 dark:text-slate-400 font-medium pt-1">
          When ready, the host or timer will proceed to voting.
        </div>
      )}
    </div>
  );
}
