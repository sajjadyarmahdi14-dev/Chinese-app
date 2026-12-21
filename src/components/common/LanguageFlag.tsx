import React from 'react';
import type { ActiveLanguageId } from '../../types/app';

export interface LanguageFlagProps {
  code: ActiveLanguageId | string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  title?: string;
}

const SIZE_CLASS: Record<NonNullable<LanguageFlagProps['size']>, string> = {
  xs: 'h-3.5 w-5 rounded-[3px]',
  sm: 'h-4 w-6 rounded-[4px]',
  md: 'h-5 w-[30px] rounded-[5px]',
  lg: 'h-7 w-[42px] rounded-[6px]',
};

/**
 * Crisp inline SVG language flags (identical aspect ratio across all OS/Android devices).
 * Uses the traditional green–white–red tricolor with a golden Lion & Sun (شیر و خورشید)
 * emblem for Persian (`fa`), avoiding the default system emoji.
 */
export const LanguageFlag: React.FC<LanguageFlagProps> = ({
  code,
  size = 'sm',
  className = '',
  title,
}) => {
  const norm = (code || '').toLowerCase().split(/[-_]/)[0];
  const baseCls = `inline-block shrink-0 align-middle overflow-hidden border border-black/15 dark:border-white/20 shadow-[0_1px_2px_rgba(0,0,0,0.18)] ${SIZE_CLASS[size]} ${className}`;

  if (norm === 'fa' || norm === 'ir' || norm === 'prs') {
    return (
      <svg
        viewBox="0 0 36 24"
        className={baseCls}
        role="img"
        aria-label={title ?? 'Persian flag (Lion & Sun)'}
      >
        {/* Green–White–Red tricolor */}
        <rect x="0" y="0" width="36" height="8" fill="#239f40" />
        <rect x="0" y="8" width="36" height="8" fill="#ffffff" />
        <rect x="0" y="16" width="36" height="8" fill="#da0000" />
        {/* Golden Lion & Sun (شیر و خورشید) emblem */}
        <g transform="translate(18 12)">
          {/* Sun rays */}
          <g stroke="#d49b1a" strokeWidth="0.65" strokeLinecap="round">
            <line x1="0" y1="-3.6" x2="0" y2="-1.1" />
            <line x1="-1.9" y1="-3.0" x2="-0.9" y2="-1.1" />
            <line x1="1.9" y1="-3.0" x2="0.9" y2="-1.1" />
            <line x1="-3.1" y1="-1.7" x2="-1.4" y2="-0.8" />
            <line x1="3.1" y1="-1.7" x2="1.4" y2="-0.8" />
          </g>
          {/* Sun disc */}
          <circle cx="0" cy="-0.9" r="1.75" fill="#eab308" stroke="#b47b09" strokeWidth="0.35" />
          {/* Lion body & legs (stylized standing lion) */}
          <path
            d="M-3.5 1.8 C-3.2 0.3 -1.8 -0.1 -0.2 0.0 L2.2 0.0 C3.0 -0.2 3.3 0.5 3.1 1.2 C2.9 1.7 2.5 1.9 2.3 2.7 L1.7 2.7 L1.6 1.5 L0.7 1.5 L0.5 2.7 L-0.1 2.7 L-0.2 1.6 L-1.6 1.6 L-1.9 2.7 L-2.5 2.7 L-2.5 1.5 L-3.1 2.7 L-3.6 2.7 Z"
            fill="#c98e12"
            stroke="#8a5a04"
            strokeWidth="0.28"
            strokeLinejoin="round"
          />
          {/* Raised tail */}
          <path
            d="M-3.3 0.9 C-4.3 0.5 -4.4 -0.9 -3.6 -1.8 C-3.3 -2.1 -2.8 -2.0 -2.9 -1.5"
            fill="none"
            stroke="#b47b09"
            strokeWidth="0.55"
            strokeLinecap="round"
          />
          {/* Raised shamshir sword */}
          <path
            d="M1.8 0.3 C2.2 -1.2 1.2 -2.6 0.2 -3.3"
            fill="none"
            stroke="#b47b09"
            strokeWidth="0.48"
            strokeLinecap="round"
          />
        </g>
      </svg>
    );
  }

  if (norm === 'zh' || norm === 'cn' || norm === 'cmn') {
    return (
      <svg
        viewBox="0 0 36 24"
        className={baseCls}
        role="img"
        aria-label={title ?? 'Chinese flag'}
      >
        <rect x="0" y="0" width="36" height="24" fill="#de2910" />
        <polygon
          points="7,3.2 8.1,6.5 11.6,6.5 8.8,8.5 9.8,11.8 7,9.8 4.2,11.8 5.2,8.5 2.4,6.5 5.9,6.5"
          fill="#ffde00"
        />
        <circle cx="13.8" cy="3.6" r="1.15" fill="#ffde00" />
        <circle cx="16.2" cy="6.2" r="1.15" fill="#ffde00" />
        <circle cx="16.0" cy="9.7" r="1.15" fill="#ffde00" />
        <circle cx="13.5" cy="12.2" r="1.15" fill="#ffde00" />
      </svg>
    );
  }

  if (norm === 'de') {
    return (
      <svg
        viewBox="0 0 36 24"
        className={baseCls}
        role="img"
        aria-label={title ?? 'German flag'}
      >
        <rect x="0" y="0" width="36" height="8" fill="#111111" />
        <rect x="0" y="8" width="36" height="8" fill="#dd0000" />
        <rect x="0" y="16" width="36" height="8" fill="#ffce00" />
      </svg>
    );
  }

  if (norm === 'fr') {
    return (
      <svg
        viewBox="0 0 36 24"
        className={baseCls}
        role="img"
        aria-label={title ?? 'French flag'}
      >
        <rect x="0" y="0" width="12" height="24" fill="#0055a4" />
        <rect x="12" y="0" width="12" height="24" fill="#ffffff" />
        <rect x="24" y="0" width="12" height="24" fill="#ef4135" />
      </svg>
    );
  }

  // Default: English ('en' / 'gb' / 'us') — crisp Union Jack
  return (
    <svg
      viewBox="0 0 36 24"
      className={baseCls}
      role="img"
      aria-label={title ?? 'English flag'}
    >
      <rect x="0" y="0" width="36" height="24" fill="#012169" />
      <path d="M0,0 L36,24 M36,0 L0,24" stroke="#ffffff" strokeWidth="4.6" />
      <path d="M0,0 L36,24 M36,0 L0,24" stroke="#c8102e" strokeWidth="2.4" />
      <path d="M18,0 L18,24 M0,12 L36,12" stroke="#ffffff" strokeWidth="7.2" />
      <path d="M18,0 L18,24 M0,12 L36,12" stroke="#c8102e" strokeWidth="4.2" />
    </svg>
  );
};
