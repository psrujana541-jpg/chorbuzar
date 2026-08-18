import React, { useState } from 'react';
import { useSocket } from '../context/SocketContext';
import { useTheme } from '../context/ThemeContext';
import AvatarPicker from '../components/AvatarPicker';
import { AVATAR_OPTIONS, COLOR_OPTIONS } from '../components/Avatar';
import { Sparkles, ArrowRight, PlusCircle, LogIn, Sun, Moon } from 'lucide-react';

export default function HomeScreen() {
  const { createRoom, joinRoom, errorMessage } = useSocket();
  const { isDark, toggleTheme } = useTheme();
  const [tab, setTab] = useState('create'); // 'create' | 'join'
  const [playerName, setPlayerName] = useState('');
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [avatar, setAvatar] = useState({
    emoji: AVATAR_OPTIONS[0].emoji,
    bg: COLOR_OPTIONS[0]
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!playerName.trim()) return;
    createRoom(playerName, avatar);
  };

  const handleJoin = (e) => {
    e.preventDefault();
    if (!playerName.trim() || !roomCodeInput.trim()) return;
    joinRoom(roomCodeInput, playerName, avatar);
  };

  return (
    <div className="w-full max-w-md mx-auto p-4 py-8 space-y-6">
      {/* Header / Logo + Theme Toggle */}
      <div className="text-center space-y-3 relative">
        <button
          type="button"
          onClick={toggleTheme}
          className="absolute top-0 right-0 p-2 rounded-full bg-white dark:bg-slate-800 border border-blue-200 dark:border-slate-700 text-blue-600 dark:text-amber-400 shadow-sm hover:scale-105 btn-bounce"
          title={isDark ? 'Light Mode' : 'Dark Mode'}
        >
          {isDark ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-blue-600" />}
        </button>

        <div className="inline-flex items-center gap-2 bg-blue-100/90 dark:bg-blue-950/80 border border-blue-200 dark:border-blue-800/80 text-blue-900 dark:text-blue-200 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider shadow-2xs">
          <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Classic Party Game
        </div>

        <h1 className="font-heading text-3xl font-black text-slate-900 dark:text-slate-50 tracking-tight">
          Thief &amp; Police
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
          Raja Rani Chor Sipahi — Social Deduction &amp; Bluffing
        </p>
      </div>

      {/* Main Card */}
      <div className="bg-white dark:bg-slate-800/90 rounded-card p-6 border border-blue-100 dark:border-slate-700/80 shadow-card space-y-5 transition-colors">
        {/* Toggle Tabs */}
        <div className="flex bg-blue-50/80 dark:bg-slate-900/80 p-1 rounded-2xl border border-blue-100 dark:border-slate-700/60">
          <button
            type="button"
            onClick={() => setTab('create')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all btn-bounce ${
              tab === 'create'
                ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <PlusCircle className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Create Room
          </button>
          <button
            type="button"
            onClick={() => setTab('join')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all btn-bounce ${
              tab === 'join'
                ? 'bg-white dark:bg-slate-800 text-cyan-700 dark:text-cyan-300 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <LogIn className="w-4 h-4 text-cyan-600 dark:text-cyan-400" /> Join Room
          </button>
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold rounded-xl">
            {errorMessage}
          </div>
        )}

        {/* Character Customization */}
        <AvatarPicker selectedAvatar={avatar} onChange={setAvatar} />

        {/* Form Inputs */}
        <form onSubmit={tab === 'create' ? handleCreate : handleJoin} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Your Nickname</label>
            <input
              type="text"
              required
              maxLength={15}
              placeholder="e.g. Vikram, Maya, Alex"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="w-full px-4 py-3 rounded-btn border border-blue-100 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm font-semibold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 transition-all placeholder:text-slate-400"
            />
          </div>

          {tab === 'join' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5 uppercase tracking-wider">Room Code</label>
              <input
                type="text"
                required
                maxLength={4}
                placeholder="4-LETTER CODE"
                value={roomCodeInput}
                onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                className="w-full px-4 py-3 rounded-btn border border-blue-100 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-mono text-center text-lg tracking-widest font-bold outline-none uppercase focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 dark:focus:ring-cyan-900 transition-all placeholder:text-slate-400 placeholder:font-sans placeholder:text-sm placeholder:tracking-normal"
              />
            </div>
          )}

          <button
            type="submit"
            className={`w-full py-3.5 px-6 rounded-btn text-white font-heading font-extrabold text-base flex items-center justify-center gap-2 shadow-md transition-all btn-bounce ${
              tab === 'create'
                ? 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-blue-600/25'
                : 'bg-cyan-600 hover:bg-cyan-700 active:bg-cyan-800 shadow-cyan-600/25'
            }`}
          >
            {tab === 'create' ? 'Create Game Room' : 'Join Room'}
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>
      </div>

      {/* Rules summary banner */}
      <div className="bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/50 rounded-card p-4 text-center text-xs text-blue-950 dark:text-blue-200 space-y-1">
        <p className="font-bold text-blue-900 dark:text-blue-300">🎭 How to Play (Quick Rules)</p>
        <p className="leading-relaxed">
          4+ Players randomly assigned roles (King, Queen, Police, Thief, Soldiers). Police must guess who the Thief is!
        </p>
      </div>
    </div>
  );
}
