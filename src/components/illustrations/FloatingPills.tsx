import React from 'react';

export const FloatingPills: React.FC<{ variant?: 'hero' | 'subtle' | 'dense' }> = ({ variant = 'hero' }) => {
  if (variant === 'subtle') {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {/* Subtle pill 1 */}
        <div className="absolute top-12 left-[8%] animate-float-slow opacity-30">
          <svg width="40" height="20" viewBox="0 0 60 30" fill="none">
            <rect width="60" height="30" rx="15" fill="#10B981" fillOpacity="0.4" />
            <rect x="30" width="30" height="30" rx="15" fill="#34D399" fillOpacity="0.6" />
          </svg>
        </div>
        {/* Subtle pill 2 */}
        <div className="absolute bottom-20 right-[10%] animate-float-reverse opacity-25">
          <svg width="36" height="18" viewBox="0 0 60 30" fill="none">
            <rect width="60" height="30" rx="15" fill="#3B82F6" fillOpacity="0.4" />
            <rect x="30" width="30" height="30" rx="15" fill="#F8FAFC" fillOpacity="0.8" />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
      {/* 3D Capsule Green/White (Top Left) */}
      <div className="absolute top-[12%] left-[4%] md:left-[8%] animate-float-slow">
        <div className="relative transform rotate-[25deg] hover:scale-110 transition-transform">
          <svg width="68" height="34" viewBox="0 0 80 40" fill="none" className="drop-shadow-lg">
            <defs>
              <linearGradient id="capGreen1" x1="0" y1="0" x2="0" y2="40" gradientUnits="userSpaceOnUse">
                <stop stopColor="#34D399" />
                <stop offset="0.5" stopColor="#10B981" />
                <stop offset="1" stopColor="#047857" />
              </linearGradient>
              <linearGradient id="capWhite1" x1="0" y1="0" x2="0" y2="40" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FFFFFF" />
                <stop offset="0.7" stopColor="#F1F5F9" />
                <stop offset="1" stopColor="#CBD5E1" />
              </linearGradient>
            </defs>
            {/* Left green half */}
            <path d="M40 0 H20 C8.95 0 0 8.95 0 20 C0 31.05 8.95 40 20 40 H40 V0 Z" fill="url(#capGreen1)" />
            {/* Right white half */}
            <path d="M40 0 H60 C71.05 0 80 8.95 80 20 C80 31.05 71.05 40 60 40 H40 V0 Z" fill="url(#capWhite1)" />
            {/* Middle band */}
            <line x1="40" y1="0" x2="40" y2="40" stroke="#064E3B" strokeWidth="1.5" strokeOpacity="0.3" />
            {/* Gloss reflection shine */}
            <ellipse cx="40" cy="8" rx="28" ry="3.5" fill="#FFFFFF" fillOpacity="0.6" />
          </svg>
        </div>
      </div>

      {/* 3D Round Tablet with scored line (Top Right) */}
      <div className="absolute top-[18%] right-[5%] md:right-[12%] animate-float-reverse delay-300">
        <div className="relative transform -rotate-12 hover:scale-110 transition-transform">
          <svg width="56" height="56" viewBox="0 0 60 60" fill="none" className="drop-shadow-lg">
            <defs>
              <radialGradient id="tabGrad1" cx="30" cy="20" r="30" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FFFFFF" />
                <stop offset="0.7" stopColor="#ECFDF5" />
                <stop offset="1" stopColor="#A7F3D0" />
              </radialGradient>
            </defs>
            <circle cx="30" cy="30" r="28" fill="url(#tabGrad1)" stroke="#10B981" strokeWidth="2" />
            {/* Score line */}
            <line x1="10" y1="30" x2="50" y2="30" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
            {/* Tablet cross emboss */}
            <path d="M30 18 V22 M30 38 V42" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
            <circle cx="22" cy="18" r="4" fill="#FFFFFF" fillOpacity="0.7" />
          </svg>
        </div>
      </div>

      {/* Amber/White Antibiotic Capsule (Bottom Left) */}
      <div className="absolute bottom-[20%] left-[6%] md:left-[14%] animate-float-medium delay-500">
        <div className="relative transform -rotate-[35deg]">
          <svg width="60" height="30" viewBox="0 0 80 40" fill="none" className="drop-shadow-md">
            <defs>
              <linearGradient id="capAmber" x1="0" y1="0" x2="0" y2="40" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FBBF24" />
                <stop offset="0.5" stopColor="#F59E0B" />
                <stop offset="1" stopColor="#B45309" />
              </linearGradient>
            </defs>
            <path d="M40 0 H20 C8.95 0 0 8.95 0 20 C0 31.05 8.95 40 20 40 H40 V0 Z" fill="url(#capAmber)" />
            <path d="M40 0 H60 C71.05 0 80 8.95 80 20 C80 31.05 71.05 40 60 40 H40 V0 Z" fill="#FFFFFF" />
            <line x1="40" y1="0" x2="40" y2="40" stroke="#78350F" strokeWidth="1.5" strokeOpacity="0.3" />
            <ellipse cx="40" cy="7" rx="26" ry="3" fill="#FFFFFF" fillOpacity="0.7" />
          </svg>
        </div>
      </div>

      {/* Glowing Health Cross (Bottom Right) */}
      <div className="absolute bottom-[16%] right-[8%] md:right-[18%] animate-float-slow delay-700">
        <div className="p-3 bg-emerald-500/10 backdrop-blur-sm rounded-2xl border border-emerald-300/40 shadow-soft-md transform rotate-6">
          <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
            <rect x="13" y="4" width="10" height="28" rx="5" fill="#10B981" />
            <rect x="4" y="13" width="28" height="10" rx="5" fill="#10B981" />
            <circle cx="18" cy="18" r="4" fill="#FFFFFF" />
          </svg>
        </div>
      </div>

      {/* Floating Stethoscope mini icon */}
      <div className="absolute top-[48%] left-[2%] md:left-[4%] animate-float-reverse delay-1000 hidden sm:block">
        <div className="w-10 h-10 rounded-xl bg-white/80 backdrop-blur-sm border border-emerald-100 shadow-soft-sm flex items-center justify-center text-emerald-600">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/>
            <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/>
            <circle cx="20" cy="10" r="2"/>
          </svg>
        </div>
      </div>

      {/* Floating Pill Bottle */}
      <div className="absolute top-[52%] right-[3%] md:right-[6%] animate-float-medium delay-200 hidden sm:block">
        <div className="w-11 h-12 rounded-xl bg-white/85 backdrop-blur-sm border border-emerald-200/70 shadow-soft-sm flex flex-col items-center justify-center p-1">
          <div className="w-8 h-2 bg-emerald-600 rounded-t-sm" />
          <div className="w-9 h-7 bg-emerald-50 border border-emerald-200 rounded-b-md flex items-center justify-center">
            <span className="text-[9px] font-bold text-emerald-700">Rx</span>
          </div>
        </div>
      </div>
    </div>
  );
};
