import React from 'react';

export type MascotMood =
  | 'idle'
  | 'happy'
  | 'celebrating'
  | 'encouraging'
  | 'thinking'
  | 'speaking';

interface MascotProps {
  mood?: MascotMood;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  speechBubble?: string;
  speechSubtext?: string;
  bubblePosition?: 'right' | 'top';
  className?: string;
  onClick?: () => void;
}

const SIZE_MAP: Record<NonNullable<MascotProps['size']>, string> = {
  xs: 'h-10 w-10',
  sm: 'h-14 w-14',
  md: 'h-20 w-20',
  lg: 'h-28 w-28',
};

/**
 * "Bao" (包包) — jellyling's friendly red panda & dumpling-cat companion mascot.
 */
export const Mascot: React.FC<MascotProps> = ({
  mood = 'idle',
  size = 'md',
  speechBubble,
  speechSubtext,
  bubblePosition = 'right',
  className = '',
  onClick,
}) => {
  const animClass =
    mood === 'celebrating' || mood === 'happy' || mood === 'speaking'
      ? 'animate-bao-bounce'
      : mood === 'encouraging'
        ? 'animate-bao-nudge'
        : 'animate-bao-float';

  const svgNode = (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      aria-label="Bao the jellyling mascot"
      className={`relative shrink-0 select-none ${SIZE_MAP[size]} ${animClass} ${
        onClick ? 'cursor-pointer active:scale-95 transition-transform' : ''
      }`}
    >
      <svg viewBox="0 0 120 120" className="h-full w-full drop-shadow-sm overflow-visible">
        <defs>
          <linearGradient id="baoFur" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FB7185" />
            <stop offset="55%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
          <linearGradient id="baoBelly" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="100%" stopColor="#FEF3C7" />
          </linearGradient>
        </defs>

        {/* Celebration confetti sparkles */}
        {mood === 'celebrating' && (
          <g>
            <circle cx="14" cy="22" r="4" fill="#FBBF24" />
            <circle cx="106" cy="20" r="3.5" fill="#34D399" />
            <path d="M22 8 L25 14 L31 15 L26 19 L27 25 L22 21 L17 25 L18 19 L13 15 L19 14 Z" fill="#FBBF24" />
            <path d="M98 6 L100 10 L105 11 L101 14 L102 19 L98 16 L94 19 L95 14 L91 11 L96 10 Z" fill="#38BDF8" />
          </g>
        )}

        {/* Thinking bubble dots */}
        {mood === 'thinking' && (
          <g fill="#38BDF8">
            <circle cx="96" cy="26" r="3" opacity="0.85" />
            <circle cx="105" cy="17" r="4.5" opacity="0.95" />
          </g>
        )}

        {/* Audio waves when speaking */}
        {mood === 'speaking' && (
          <g stroke="#10B981" strokeWidth="3" fill="none" strokeLinecap="round" className="animate-bao-wave">
            <path d="M102 48 Q109 58 102 68" />
            <path d="M109 42 Q119 58 109 74" opacity="0.7" />
          </g>
        )}

        {/* Fluff red-panda striped tail */}
        <path
          d="M84 88 C108 86 114 66 100 58 C92 53 84 62 82 76 Z"
          fill="url(#baoFur)"
          stroke="#9A3412"
          strokeWidth="2.5"
        />
        <path d="M97 65 Q104 68 101 75" stroke="#FFFBEB" strokeWidth="3" strokeLinecap="round" fill="none" />

        {/* Ears (Red panda / dumpling cat rounded triangles) */}
        <path d="M26 42 L20 14 C20 11 24 9 27 11 L47 26 Z" fill="url(#baoFur)" stroke="#9A3412" strokeWidth="2.5" />
        <path d="M94 42 L100 14 C100 11 96 9 93 11 L73 26 Z" fill="url(#baoFur)" stroke="#9A3412" strokeWidth="2.5" />
        <path d="M29 36 L25 19 L40 28 Z" fill="#FEF3C7" />
        <path d="M91 36 L95 19 L80 28 Z" fill="#FEF3C7" />

        {/* Little green bamboo sprout leaf on top */}
        <path d="M60 22 C58 12 49 8 44 12 C48 18 55 21 60 22 Z" fill="#10B981" stroke="#047857" strokeWidth="1.5" />
        <path d="M60 22 C63 11 73 9 76 14 C72 20 65 21 60 22 Z" fill="#34D399" stroke="#047857" strokeWidth="1.5" />

        {/* Soft body / chubby dumpling silhouette */}
        <ellipse cx="60" cy="88" rx="28" ry="22" fill="url(#baoFur)" stroke="#9A3412" strokeWidth="2.5" />
        <ellipse cx="60" cy="91" rx="18" ry="15" fill="url(#baoBelly)" />

        {/* Paws (raised on happy/celebrating) */}
        {mood === 'celebrating' || mood === 'happy' ? (
          <>
            <ellipse cx="29" cy="74" rx="8" ry="6" transform="rotate(-25 29 74)" fill="#F97316" stroke="#9A3412" strokeWidth="2.2" />
            <ellipse cx="91" cy="74" rx="8" ry="6" transform="rotate(25 91 74)" fill="#F97316" stroke="#9A3412" strokeWidth="2.2" />
          </>
        ) : (
          <>
            <ellipse cx="38" cy="94" rx="7" ry="5.5" fill="#F97316" stroke="#9A3412" strokeWidth="2.2" />
            <ellipse cx="82" cy="94" rx="7" ry="5.5" fill="#F97316" stroke="#9A3412" strokeWidth="2.2" />
          </>
        )}

        {/* Chubby steamed-bun / red panda head */}
        <ellipse cx="60" cy="54" rx="36" ry="30" fill="url(#baoFur)" stroke="#9A3412" strokeWidth="2.5" />

        {/* Cream cheek & muzzle mask */}
        <path
          d="M27 56 C27 42 41 37 52 45 C57 49 63 49 68 45 C79 37 93 42 93 56 C93 74 79 81 60 81 C41 81 27 74 27 56 Z"
          fill="url(#baoBelly)"
        />

        {/* Cute eyebrow cream spots */}
        <ellipse cx="44" cy="41" rx="4.5" ry="2.5" fill="#FEF3C7" />
        <ellipse cx="76" cy="41" rx="4.5" ry="2.5" fill="#FEF3C7" />

        {/* Rosy cheeks */}
        <ellipse cx="35" cy="60" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.85" />
        <ellipse cx="85" cy="60" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.85" />

        {/* Expressions: Eyes */}
        {mood === 'happy' || mood === 'celebrating' ? (
          <g stroke="#1E293B" strokeWidth="3.2" fill="none" strokeLinecap="round">
            <path d="M39 54 Q45 47 51 54" />
            <path d="M69 54 Q75 47 81 54" />
          </g>
        ) : mood === 'encouraging' ? (
          <g>
            <circle cx="45" cy="53" r="4.5" fill="#1E293B" />
            <circle cx="75" cy="53" r="4.5" fill="#1E293B" />
            <circle cx="46.5" cy="51.3" r="1.6" fill="#FFFFFF" />
            <circle cx="76.5" cy="51.3" r="1.6" fill="#FFFFFF" />
            <path d="M38 45 L50 47" stroke="#9A3412" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M82 45 L70 47" stroke="#9A3412" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        ) : mood === 'thinking' ? (
          <g>
            <circle cx="46" cy="51" r="4.5" fill="#1E293B" />
            <circle cx="76" cy="51" r="4.5" fill="#1E293B" />
            <circle cx="47.5" cy="49.5" r="1.5" fill="#FFFFFF" />
            <circle cx="77.5" cy="49.5" r="1.5" fill="#FFFFFF" />
          </g>
        ) : (
          <g>
            <circle cx="45" cy="53" r="4.8" fill="#1E293B" />
            <circle cx="75" cy="53" r="4.8" fill="#1E293B" />
            <circle cx="46.7" cy="51.2" r="1.8" fill="#FFFFFF" />
            <circle cx="76.7" cy="51.2" r="1.8" fill="#FFFFFF" />
          </g>
        )}

        {/* Cute button nose */}
        <ellipse cx="60" cy="59" rx="3.4" ry="2.4" fill="#1E293B" />

        {/* Expressions: Mouth */}
        {mood === 'celebrating' || mood === 'speaking' ? (
          <path d="M54 63 Q60 72 66 63 Z" fill="#E11D48" stroke="#1E293B" strokeWidth="1.8" />
        ) : mood === 'encouraging' ? (
          <path d="M55 66 Q60 63 65 66" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
        ) : (
          <path d="M53 63 Q56.5 67 60 63 Q63.5 67 67 63" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
        )}

        {/* Tiny whiskers */}
        <g stroke="#B45309" strokeWidth="1.3" strokeLinecap="round" opacity="0.65">
          <line x1="25" y1="57" x2="32" y2="58" />
          <line x1="24" y1="62" x2="32" y2="62" />
          <line x1="88" y1="58" x2="95" y2="57" />
          <line x1="88" y1="62" x2="96" y2="62" />
        </g>
      </svg>
    </div>
  );

  if (!speechBubble) {
    return <div className={`inline-flex items-center justify-center ${className}`}>{svgNode}</div>;
  }

  return (
    <div
      className={`flex ${
        bubblePosition === 'top' ? 'flex-col-reverse items-center gap-2' : 'items-center gap-3'
      } ${className}`}
    >
      {svgNode}
      <div className="relative rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 shadow-sm max-w-full">
        {bubblePosition === 'right' && (
          <span
            aria-hidden="true"
            className="absolute -left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 rotate-45 border-l-2 border-b-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
        )}
        <div className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 leading-snug">
          {speechBubble}
        </div>
        {speechSubtext && (
          <div className="mt-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            {speechSubtext}
          </div>
        )}
      </div>
    </div>
  );
};
