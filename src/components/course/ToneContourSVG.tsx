import React from 'react';

interface ToneContourSVGProps {
  tone: 1 | 2 | 3 | 4 | 5;
  className?: string;
}

const TONE_COLOR: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: '#ef4444', // rose-red
  2: '#f59e0b', // amber
  3: '#10b981', // emerald
  4: '#3b82f6', // blue
  5: '#94a3b8', // slate
};

export const ToneContourSVG: React.FC<ToneContourSVGProps> = ({ tone, className = 'h-10 w-16' }) => {
  const stroke = TONE_COLOR[tone];

  return (
    <svg viewBox="0 0 80 48" className={className} fill="none" aria-hidden="true">
      {/* subtle reference lines */}
      <line x1="8" y1="12" x2="72" y2="12" stroke="currentColor" strokeOpacity="0.12" strokeDasharray="3 3" />
      <line x1="8" y1="24" x2="72" y2="24" stroke="currentColor" strokeOpacity="0.12" strokeDasharray="3 3" />
      <line x1="8" y1="36" x2="72" y2="36" stroke="currentColor" strokeOpacity="0.12" strokeDasharray="3 3" />

      {tone === 1 && (
        <path d="M12 12 L68 12" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
      )}
      {tone === 2 && (
        <path d="M14 34 Q42 26 66 12" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
      )}
      {tone === 3 && (
        <path d="M12 24 Q34 44 68 16" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
      )}
      {tone === 4 && (
        <path d="M14 12 Q42 24 66 36" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
      )}
      {tone === 5 && (
        <circle cx="40" cy="24" r="6" fill={stroke} />
      )}
    </svg>
  );
};
