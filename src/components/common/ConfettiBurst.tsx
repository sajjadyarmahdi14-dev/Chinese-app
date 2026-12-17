import React from 'react';

const PIECES = [
  { left: '8%', delay: '0s', duration: '2.1s', color: 'bg-emerald-400', size: 'h-2.5 w-2.5' },
  { left: '16%', delay: '0.15s', duration: '2.4s', color: 'bg-amber-400', size: 'h-3 w-2' },
  { left: '24%', delay: '0.05s', duration: '2.2s', color: 'bg-rose-400', size: 'h-2 w-2' },
  { left: '34%', delay: '0.25s', duration: '2.5s', color: 'bg-sky-400', size: 'h-2.5 w-2.5' },
  { left: '44%', delay: '0.1s', duration: '2.0s', color: 'bg-lime-400', size: 'h-2 w-3' },
  { left: '54%', delay: '0.2s', duration: '2.3s', color: 'bg-violet-400', size: 'h-2.5 w-2.5' },
  { left: '64%', delay: '0.08s', duration: '2.4s', color: 'bg-amber-300', size: 'h-2 w-2' },
  { left: '72%', delay: '0.18s', duration: '2.1s', color: 'bg-emerald-500', size: 'h-3 w-2' },
  { left: '82%', delay: '0.12s', duration: '2.3s', color: 'bg-rose-500', size: 'h-2.5 w-2.5' },
  { left: '90%', delay: '0.28s', duration: '2.2s', color: 'bg-sky-300', size: 'h-2 w-3' },
];

export const ConfettiBurst: React.FC<{ active?: boolean }> = ({ active = true }) => {
  if (!active) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-44 overflow-hidden"
    >
      {PIECES.map((p, i) => (
        <span
          key={i}
          style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
          className={`animate-confetti-fall absolute -top-3 rounded-sm opacity-0 ${p.color} ${p.size}`}
        />
      ))}
    </div>
  );
};
