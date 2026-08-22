import React from 'react';

export const SyringeSvg: React.FC<{ className?: string; animated?: boolean }> = ({ 
  className = 'w-10 h-10',
  animated = true 
}) => {
  return (
    <div className={`relative inline-block ${className} ${animated ? 'animate-float-slow' : ''}`}>
      <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-sm">
        {/* Needle */}
        <line x1="20" y1="80" x2="36" y2="64" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
        
        {/* Syringe Barrel */}
        <rect x="30" y="32" width="38" height="18" rx="3" fill="#FFFFFF" stroke="#059669" strokeWidth="3" transform="rotate(-45 30 32)" />
        
        {/* Liquid level */}
        <path d="M42 58 L54 46 L62 54 L50 66 Z" fill="#10B981" fillOpacity="0.75" />
        
        {/* Graduations / Measurement marks */}
        <line x1="48" y1="46" x2="52" y2="42" stroke="#064E3B" strokeWidth="1.5" />
        <line x1="54" y1="52" x2="58" y2="48" stroke="#064E3B" strokeWidth="1.5" />
        <line x1="60" y1="58" x2="64" y2="54" stroke="#064E3B" strokeWidth="1.5" />

        {/* Plunger */}
        <line x1="60" y1="36" x2="78" y2="18" stroke="#047857" strokeWidth="4" strokeLinecap="round" />
        <rect x="73" y="13" width="14" height="6" rx="2" fill="#047857" transform="rotate(-45 73 13)" />
      </svg>
    </div>
  );
};
