import React from 'react';

const ROLE_BADGES = {
  king: '👑',
  queen: '👸',
  police: '⭐',
  thief: '🎭',
  soldier: '🛡️'
};

export const AVATAR_OPTIONS = [
  { emoji: '🦊', label: 'Fox' },
  { emoji: '🐯', label: 'Tiger' },
  { emoji: '🦁', label: 'Lion' },
  { emoji: '🐼', label: 'Panda' },
  { emoji: '🦉', label: 'Owl' },
  { emoji: '🐸', label: 'Frog' },
  { emoji: '🦄', label: 'Unicorn' },
  { emoji: '🤖', label: 'Robot' },
  { emoji: '🐱', label: 'Cat' },
  { emoji: '🐶', label: 'Dog' },
  { emoji: '🐵', label: 'Monkey' },
  { emoji: '🐰', label: 'Rabbit' }
];

export const COLOR_OPTIONS = [
  '#DBEAFE', // Soft Sky Blue
  '#BFDBFE', // Ice Blue
  '#E0F2FE', // Light Cyan Blue
  '#FEF3C7', // Warm Amber
  '#FDE68A', // Gold
  '#D1FAE5', // Mint
  '#FEE2E2', // Coral
  '#E0E7FF'  // Lavender Blue
];

export default function Avatar({ avatar, role, size = 'md', className = '' }) {
  const emoji = avatar?.emoji || '🦊';
  const bg = avatar?.bg || '#DBEAFE';

  const sizeClasses = {
    sm: 'w-8 h-8 text-base',
    md: 'w-12 h-12 text-2xl',
    lg: 'w-16 h-16 text-3xl',
    xl: 'w-20 h-20 text-4xl'
  };

  const badgeSizeClasses = {
    sm: 'w-4 h-4 text-[10px] -bottom-1 -right-1',
    md: 'w-6 h-6 text-xs -bottom-1 -right-1',
    lg: 'w-7 h-7 text-sm -bottom-1 -right-1',
    xl: 'w-8 h-8 text-base -bottom-1 -right-1'
  };

  return (
    <div className={`relative inline-block ${className}`}>
      <div
        className={`${sizeClasses[size]} rounded-full flex items-center justify-center shadow-inner border-2 border-white dark:border-slate-800 select-none transition-transform hover:scale-105`}
        style={{ backgroundColor: bg }}
      >
        <span>{emoji}</span>
      </div>
      
      {role && ROLE_BADGES[role] && (
        <div
          className={`absolute ${badgeSizeClasses[size]} rounded-full bg-white dark:bg-slate-800 shadow-md flex items-center justify-center border border-blue-200 dark:border-slate-700 font-bold`}
          title={role.toUpperCase()}
        >
          {ROLE_BADGES[role]}
        </div>
      )}
    </div>
  );
}
