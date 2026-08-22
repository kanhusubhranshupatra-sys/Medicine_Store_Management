import React from 'react';

export const StethoscopeSvg: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => {
  return (
    <div className={`relative inline-block ${className} animate-bounce-gentle`}>
      <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-sm">
        {/* Earpieces */}
        <path d="M25 20 C25 15 32 15 32 20 L32 35 C32 45 42 55 50 55 C58 55 68 45 68 35 L68 20 C68 15 75 15 75 20" stroke="#047857" strokeWidth="6" strokeLinecap="round" />
        <circle cx="28.5" cy="16" r="4" fill="#10B981" />
        <circle cx="71.5" cy="16" r="4" fill="#10B981" />

        {/* Tube from Y-junction */}
        <path d="M50 55 L50 72 C50 82 62 88 72 82 C80 77 82 68 76 60 L75 58" stroke="#047857" strokeWidth="6" strokeLinecap="round" />

        {/* Chestpiece */}
        <circle cx="75" cy="56" r="12" fill="#E2E8F0" stroke="#047857" strokeWidth="4" />
        <circle cx="75" cy="56" r="6" fill="#10B981" />
      </svg>
    </div>
  );
};
