import React from 'react';

export const EcgWave: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-full h-8',
  color = '#10B981',
}) => {
  return (
    <div className={`overflow-hidden ${className}`}>
      <svg
        viewBox="0 0 400 50"
        className="w-full h-full"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0 25 L80 25 L95 25 L105 10 L115 42 L125 5 L135 35 L145 25 L240 25 L255 25 L265 10 L275 42 L285 5 L295 35 L305 25 L400 25"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="400"
          strokeDashoffset="0"
          className="animate-[shimmer_3s_linear_infinite]"
        />
      </svg>
    </div>
  );
};
