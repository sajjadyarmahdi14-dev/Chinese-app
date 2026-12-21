import React from 'react';

export type JellyMood = 'idle' | 'happy' | 'cheering' | 'thinking' | 'sad' | 'wink';

interface JellyMascotProps {
  mood?: JellyMood;
  size?: number;
  className?: string;
  speechBubble?: string;
  dir?: 'ltr' | 'rtl';
}

/**
 * Cute expressive animated Jellybean mascot for jellyling.
 * Zero Chinese characters — works playfully across all 5 languages!
 */
export const JellyMascot: React.FC<JellyMascotProps> = ({
  mood = 'idle',
  size = 84,
  className = '',
  speechBubble,
  dir = 'ltr',
}) => {
  const animClass =
    mood === 'cheering'
      ? 'animate-jelly-cheer'
      : mood === 'happy'
        ? 'animate-jelly-bounce'
        : mood === 'sad'
          ? 'animate-jelly-wobble'
          : 'animate-jelly-float';

  const bodyFill =
    mood === 'sad'
      ? 'url(#jelly-sad-grad)'
      : mood === 'cheering'
        ? 'url(#jelly-cheer-grad)'
        : 'url(#jelly-pink-grad)';

  const uid = React.useId().replace(/:/g, '');

  const mascotSvg = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={`shrink-0 select-none ${animClass} ${className}`}
      role="img"
      aria-label={`jellyling mascot (${mood})`}
    >
      <defs>
        <linearGradient id={`jelly-pink-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff8ec0" />
          <stop offset="100%" stopColor="#eb3d80" />
        </linearGradient>
        <linearGradient id={`jelly-cheer-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff9bd0" />
          <stop offset="100%" stopColor="#ff4f93" />
        </linearGradient>
        <linearGradient id={`jelly-sad-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a79cff" />
          <stop offset="100%" stopColor="#6c5ce7" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="60" cy="105" rx="31" ry="6" fill="#000000" opacity="0.24" />

      {/* Sparkles when cheering/happy */}
      {(mood === 'cheering' || mood === 'happy') && (
        <g className="animate-jelly-sparkle">
          <path d="M18 32 L21 38 L27 41 L21 44 L18 50 L15 44 L9 41 L15 38 Z" fill="#ffc800" />
          <path d="M102 24 L104.5 29.5 L110 32 L104.5 34.5 L102 40 L99.5 34.5 L94 32 L99.5 29.5 Z" fill="#58cc02" />
          {mood === 'cheering' && (
            <circle cx="94" cy="14" r="4" fill="#1cb0f6" />
          )}
        </g>
      )}

      {/* Cute sprout on top */}
      <path d="M60 36 Q60 22 60 17" stroke="#58cc02" strokeWidth="5.5" strokeLinecap="round" fill="none" />
      <ellipse cx="48" cy="21" rx="11" ry="6" transform="rotate(-24 48 21)" fill="#78e02a" />
      <ellipse cx="72" cy="20" rx="11" ry="6" transform="rotate(22 72 20)" fill="#46a302" />

      {/* White sticker outline */}
      <rect x="17" y="34" width="86" height="68" rx="34" fill="#ffffff" />

      {/* Glossy jellybean body */}
      <rect
        x="21"
        y="38"
        width="78"
        height="60"
        rx="30"
        fill={
          mood === 'sad'
            ? `url(#jelly-sad-${uid})`
            : mood === 'cheering'
              ? `url(#jelly-cheer-${uid})`
              : `url(#jelly-pink-${uid})`
        }
        data-fill={bodyFill}
      />

      {/* Glossy highlights */}
      <ellipse cx="44" cy="50" rx="14" ry="6" transform="rotate(-14 44 50)" fill="#ffffff" opacity="0.58" />
      <circle cx="62" cy="48" r="3" fill="#ffffff" opacity="0.45" />

      {/* Rosy cheeks */}
      <ellipse cx="35" cy="74" rx="7.5" ry="4" fill="#ffd2e2" opacity="0.8" />
      <ellipse cx="85" cy="74" rx="7.5" ry="4" fill="#ffd2e2" opacity="0.8" />

      {/* Tiny waving arms when cheering */}
      {mood === 'cheering' && (
        <>
          <path d="M22 66 Q9 56 13 44" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" fill="none" />
          <path d="M22 66 Q9 56 13 44" stroke="#ff6aa8" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M98 66 Q111 56 107 44" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" fill="none" />
          <path d="M98 66 Q111 56 107 44" stroke="#ff6aa8" strokeWidth="7" strokeLinecap="round" fill="none" />
        </>
      )}

      {/* Eyes by mood */}
      {mood === 'cheering' ? (
        <>
          <path d="M39 67 Q46 58 53 67" stroke="#20182a" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <path d="M67 67 Q74 58 81 67" stroke="#20182a" strokeWidth="4.5" strokeLinecap="round" fill="none" />
        </>
      ) : mood === 'wink' ? (
        <>
          <circle cx="46" cy="65" r="7.5" fill="#20182a" />
          <circle cx="43.5" cy="62" r="2.7" fill="#ffffff" />
          <path d="M68 66 Q75 60 82 66" stroke="#20182a" strokeWidth="4.2" strokeLinecap="round" fill="none" />
        </>
      ) : mood === 'sad' ? (
        <>
          <circle cx="46" cy="67" r="6.8" fill="#20182a" />
          <circle cx="44" cy="65" r="2.3" fill="#ffffff" />
          <circle cx="74" cy="67" r="6.8" fill="#20182a" />
          <circle cx="72" cy="65" r="2.3" fill="#ffffff" />
          <path d="M38 56 L51 59" stroke="#20182a" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M82 56 L69 59" stroke="#20182a" strokeWidth="3.2" strokeLinecap="round" />
        </>
      ) : mood === 'thinking' ? (
        <>
          <circle cx="46" cy="64" r="7" fill="#20182a" />
          <circle cx="48" cy="61" r="2.5" fill="#ffffff" />
          <circle cx="74" cy="64" r="7" fill="#20182a" />
          <circle cx="76" cy="61" r="2.5" fill="#ffffff" />
          <circle cx="101" cy="40" r="3" fill="#1cb0f6" />
          <circle cx="109" cy="30" r="5" fill="#1cb0f6" />
        </>
      ) : (
        <>
          <circle cx="46" cy="65" r="7.5" fill="#20182a" />
          <circle cx="43.5" cy="62" r="2.7" fill="#ffffff" />
          <circle cx="48.5" cy="67.5" r="1.2" fill="#ffffff" opacity="0.85" />
          <circle cx="74" cy="65" r="7.5" fill="#20182a" />
          <circle cx="71.5" cy="62" r="2.7" fill="#ffffff" />
          <circle cx="76.5" cy="67.5" r="1.2" fill="#ffffff" opacity="0.85" />
        </>
      )}

      {/* Mouth by mood */}
      {mood === 'cheering' ? (
        <path d="M49 75 Q60 90 71 75 Z" fill="#20182a" />
      ) : mood === 'sad' ? (
        <path d="M51 82 Q60 74 69 82" stroke="#20182a" strokeWidth="4" strokeLinecap="round" fill="none" />
      ) : mood === 'thinking' ? (
        <ellipse cx="62" cy="79" rx="5.5" ry="3.5" fill="#20182a" />
      ) : (
        <path d="M51 76 Q60 85 69 76" stroke="#20182a" strokeWidth="4" strokeLinecap="round" fill="none" />
      )}
    </svg>
  );

  if (!speechBubble) return mascotSvg;

  return (
    <div dir={dir} className="flex items-center gap-3">
      {mascotSvg}
      <div className="relative rounded-2xl border-2 border-[#37464f] bg-white dark:bg-[#202f36] px-4 py-2.5 text-sm font-bold text-slate-800 dark:text-slate-100 shadow-sm">
        {speechBubble}
      </div>
    </div>
  );
};
