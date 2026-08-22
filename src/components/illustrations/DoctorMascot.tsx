import React, { useState } from 'react';
import { Sparkles, HeartPulse, ShieldCheck } from 'lucide-react';

interface DoctorMascotProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  quote?: string;
  interactive?: boolean;
}

export const DoctorMascot: React.FC<DoctorMascotProps> = ({
  className = '',
  size = 'md',
  quote = "Hi! I'm Dr. Zoey. All medications are monitored for safety & expiries!",
  interactive = true,
}) => {
  const [isWaving, setIsWaving] = useState(false);
  const [currentTip, setCurrentTip] = useState(quote);

  const tips = [
    "Tip: Filter by 'Expiring Soon' to discount items before they expire!",
    "Tip: Check the POS Dispenser for rapid prescription billing!",
    "Tip: Keep insulin and syrups in Cold Storage under 8°C.",
    "Stock radar active! Zero near-expiry items went unnoticed today.",
    quote,
  ];

  const handlePoke = () => {
    if (!interactive) return;
    setIsWaving(true);
    const nextTip = tips[Math.floor(Math.random() * tips.length)];
    setCurrentTip(nextTip);
    setTimeout(() => setIsWaving(false), 1200);
  };

  const dimensions = {
    sm: 'w-24 h-24',
    md: 'w-48 h-48 md:w-56 md:h-56',
    lg: 'w-64 h-64 md:w-72 md:h-72',
  }[size];

  return (
    <div className={`relative inline-flex flex-col items-center select-none ${className}`}>
      {/* Speech bubble */}
      {currentTip && (
        <div 
          onClick={handlePoke}
          className="mb-2 max-w-xs cursor-pointer animate-fade-in bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl shadow-soft-md border border-emerald-200 text-xs font-medium text-emerald-950 flex items-center gap-2 hover:border-emerald-400 transition-all group"
        >
          <div className="p-1 rounded-full bg-emerald-100 text-emerald-700 flex-shrink-0 group-hover:scale-110 transition-transform">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span className="leading-snug">{currentTip}</span>
          {/* Arrow */}
          <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-b border-r border-emerald-200 rotate-45" />
        </div>
      )}

      {/* Interactive Doctor SVG Container */}
      <div 
        onClick={handlePoke}
        className={`relative ${dimensions} cursor-pointer group transition-transform duration-300 hover:scale-105 active:scale-95`}
        title="Click Dr. Zoey for pharmacy tips!"
      >
        {/* Glow halo behind doctor */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-emerald-300/40 via-mint-soft to-teal-200/40 blur-xl group-hover:blur-2xl transition-all" />

        {/* Doctor SVG */}
        <svg 
          viewBox="0 0 240 240" 
          className="relative w-full h-full drop-shadow-md"
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Soft Shadow */}
          <ellipse cx="120" cy="225" rx="60" ry="10" fill="#064E3B" fillOpacity="0.12" />

          {/* Doctor Body / Coat */}
          <g className="animate-bounce-gentle">
            {/* White Coat Main Body */}
            <path 
              d="M70 150 C70 130 95 125 120 125 C145 125 170 130 170 150 L175 220 C175 225 170 230 165 230 L75 230 C70 230 65 225 65 220 Z" 
              fill="#FFFFFF" 
              stroke="#E2E8F0" 
              strokeWidth="2"
            />
            {/* Inner Emerald Scrubs */}
            <path 
              d="M98 126 L120 162 L142 126 Z" 
              fill="#10B981" 
            />
            <path 
              d="M108 126 L120 146 L132 126 Z" 
              fill="#047857" 
            />

            {/* Coat Lapels */}
            <path d="M72 135 L102 175 L92 225 L70 220 Z" fill="#F8FAFC" />
            <path d="M168 135 L138 175 L148 225 L170 220 Z" fill="#F8FAFC" />

            {/* Stethoscope around neck */}
            <path 
              d="M95 130 C90 155 92 185 110 190 C125 190 125 175 125 168" 
              stroke="#047857" 
              strokeWidth="4.5" 
              strokeLinecap="round" 
            />
            <path 
              d="M145 130 C150 155 148 185 130 190" 
              stroke="#047857" 
              strokeWidth="4.5" 
              strokeLinecap="round" 
            />
            {/* Stethoscope Chestpiece */}
            <circle cx="110" cy="192" r="7" fill="#CBD5E1" stroke="#047857" strokeWidth="2.5" />
            <circle cx="110" cy="192" r="3.5" fill="#10B981" />

            {/* Pocket with Pen & Cross Badge */}
            <rect x="138" y="172" width="22" height="24" rx="4" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
            <rect x="145" y="166" width="3" height="10" rx="1.5" fill="#3B82F6" />
            <rect x="150" y="164" width="3" height="12" rx="1.5" fill="#10B981" />
            <path d="M149 184 H145 M147 182 V186" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />

            {/* ID Badge */}
            <rect x="80" y="170" width="18" height="12" rx="2" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1" />
            <circle cx="85" cy="176" r="2.5" fill="#0284C7" />
            <line x1="90" y1="174" x2="95" y2="174" stroke="#64748B" strokeWidth="1.5" />
            <line x1="90" y1="178" x2="94" y2="178" stroke="#94A3B8" strokeWidth="1" />

            {/* Doctor Head */}
            <g className={isWaving ? 'animate-bounce' : ''}>
              {/* Neck */}
              <rect x="110" y="112" width="20" height="18" rx="6" fill="#FCD34D" />

              {/* Head Base */}
              <circle cx="120" cy="85" r="36" fill="#FDE68A" />

              {/* Friendly Hair */}
              <path 
                d="M84 78 C84 48 105 44 120 44 C135 44 156 48 156 78 C156 82 153 82 151 76 C145 60 135 55 120 55 C105 55 95 60 89 76 C87 82 84 82 84 78 Z" 
                fill="#374151" 
              />
              <path d="M84 76 C82 85 86 92 88 95" stroke="#374151" strokeWidth="3" strokeLinecap="round" />
              <path d="M156 76 C158 85 154 92 152 95" stroke="#374151" strokeWidth="3" strokeLinecap="round" />

              {/* Medical Doctor Cap */}
              <path 
                d="M88 62 C88 48 102 40 120 40 C138 40 152 48 152 62 Z" 
                fill="#10B981" 
                stroke="#047857" 
                strokeWidth="2" 
              />
              {/* Cap White Medical Cross */}
              <path d="M120 47 V57 M115 52 H125" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />

              {/* Big Friendly Glasses */}
              <rect x="94" y="78" width="22" height="18" rx="7" fill="#FFFFFF" fillOpacity="0.4" stroke="#047857" strokeWidth="2.5" />
              <rect x="124" y="78" width="22" height="18" rx="7" fill="#FFFFFF" fillOpacity="0.4" stroke="#047857" strokeWidth="2.5" />
              <path d="M116 86 H124" stroke="#047857" strokeWidth="2.5" />

              {/* Sparkly Happy Eyes */}
              <circle cx="105" cy="86" r="3.5" fill="#1F2937" />
              <circle cx="107" cy="84" r="1.2" fill="#FFFFFF" />
              <circle cx="135" cy="86" r="3.5" fill="#1F2937" />
              <circle cx="137" cy="84" r="1.2" fill="#FFFFFF" />

              {/* Rosy Cheeks */}
              <ellipse cx="96" cy="94" rx="4.5" ry="2.5" fill="#F87171" fillOpacity="0.5" />
              <ellipse cx="144" cy="94" rx="4.5" ry="2.5" fill="#F87171" fillOpacity="0.5" />

              {/* Cheerful Smile */}
              <path 
                d="M112 96 Q120 105 128 96" 
                stroke="#92400E" 
                strokeWidth="2.5" 
                strokeLinecap="round" 
                fill="none" 
              />
            </g>

            {/* Left Arm / Clipboard */}
            <g>
              <path d="M72 150 L52 185 C50 190 54 195 60 192 L75 180" stroke="#FFFFFF" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
              {/* Clipboard */}
              <rect x="42" y="172" width="24" height="32" rx="3" fill="#B45309" stroke="#78350F" strokeWidth="1.5" transform="rotate(-10 42 172)" />
              <rect x="44" y="174" width="20" height="26" rx="2" fill="#FEF3C7" transform="rotate(-10 44 174)" />
              <line x1="48" y1="182" x2="60" y2="180" stroke="#047857" strokeWidth="1.5" />
              <line x1="49" y1="188" x2="59" y2="186" stroke="#047857" strokeWidth="1.5" />
              <line x1="50" y1="194" x2="58" y2="192" stroke="#047857" strokeWidth="1.5" />
            </g>

            {/* Right Arm (Waving animation) */}
            <g className={isWaving ? 'animate-bounce' : 'animate-float-slow'}>
              <path 
                d="M168 150 L188 165 C194 170 195 178 190 182 L175 190" 
                stroke="#FFFFFF" 
                strokeWidth="12" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
              />
              {/* Hand holding a green medicine capsule */}
              <circle cx="188" cy="178" r="7" fill="#FDE68A" />
              {/* Mini Pill */}
              <g transform="translate(182, 168) rotate(25)">
                <rect x="0" y="0" width="16" height="7" rx="3.5" fill="#10B981" />
                <rect x="8" y="0" width="8" height="7" rx="3.5" fill="#FFFFFF" />
              </g>
            </g>
          </g>
        </svg>

        {/* Floating status badges */}
        <div className="absolute -bottom-1 -right-2 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md flex items-center gap-1 border-2 border-white animate-pulse-subtle">
          <ShieldCheck className="w-3 h-3" />
          <span>Active</span>
        </div>

        <div className="absolute top-8 -left-3 bg-white text-emerald-800 text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-soft-sm flex items-center gap-1 border border-emerald-200">
          <HeartPulse className="w-3 h-3 text-red-500 animate-heartbeat" />
          <span>98.6% Stock Safe</span>
        </div>
      </div>
    </div>
  );
};
