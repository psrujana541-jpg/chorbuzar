import React from 'react';
import Avatar, { AVATAR_OPTIONS, COLOR_OPTIONS } from './Avatar';

export default function AvatarPicker({ selectedAvatar, onChange }) {
  const currentEmoji = selectedAvatar?.emoji || AVATAR_OPTIONS[0].emoji;
  const currentBg = selectedAvatar?.bg || COLOR_OPTIONS[0];

  const handleEmojiSelect = (emoji) => {
    onChange({ emoji, bg: currentBg });
  };

  const handleBgSelect = (bg) => {
    onChange({ emoji: currentEmoji, bg });
  };

  return (
    <div className="space-y-4">
      {/* Preview */}
      <div className="flex flex-col items-center justify-center p-3 bg-bgCream/60 dark:bg-slate-900/60 rounded-2xl border border-cardBorder dark:border-slate-700/80">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">Your Character</span>
        <Avatar avatar={{ emoji: currentEmoji, bg: currentBg }} size="xl" />
      </div>

      {/* Avatar Emoji Grid */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wider">Choose Avatar</label>
        <div className="grid grid-cols-6 gap-2">
          {AVATAR_OPTIONS.map((opt) => (
            <button
              key={opt.emoji}
              type="button"
              onClick={() => handleEmojiSelect(opt.emoji)}
              className={`h-11 rounded-xl text-xl flex items-center justify-center border transition-all btn-bounce ${
                currentEmoji === opt.emoji
                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/60 scale-105 shadow-sm'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              {opt.emoji}
            </button>
          ))}
        </div>
      </div>

      {/* Color Palette Grid */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2 uppercase tracking-wider">Pastel Color</label>
        <div className="flex items-center justify-between gap-1.5">
          {COLOR_OPTIONS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => handleBgSelect(color)}
              className={`w-8 h-8 rounded-full border-2 transition-all btn-bounce ${
                currentBg === color ? 'border-amber-500 scale-110 shadow-md ring-2 ring-amber-300/50 dark:ring-amber-500/50' : 'border-white dark:border-slate-700 hover:scale-105'
              }`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
