import React from 'react';

const COLORS = ['#ECB22E', '#FFFFFF', '#FFD86B', '#8E3B90'];

export const CelebrationBurst: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-20" aria-hidden="true">
      {Array.from({ length: 24 }).map((_, idx) => {
        const left = `${(idx * 17 + 7) % 94}%`;
        const delay = `${(idx % 6) * 0.07}s`;
        const color = COLORS[idx % COLORS.length];
        return (
          <span
            key={idx}
            className="confetti-piece"
            style={{
              left,
              top: '8%',
              backgroundColor: color,
              animationDelay: delay,
            }}
          />
        );
      })}
    </div>
  );
};
