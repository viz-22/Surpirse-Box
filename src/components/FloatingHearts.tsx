import { useMemo } from 'react';

interface FloatingHeartsProps {
  intensity?: 'ambient' | 'celebration';
  paused?: boolean;
}

const HEART_PALETTE = ['#C81E4A', '#F4A8BE', '#D89A8E', '#C4B3E8', '#FDECE2'];

export function FloatingHearts({
  intensity = 'ambient',
  paused = false,
}: FloatingHeartsProps) {
  const hearts = useMemo(() => {
    const count = intensity === 'celebration' ? 22 : 12;
    return Array.from({ length: count }, (_, i) => {
      const seed = (i * 37 + 13) % 100;
      return {
        id: i,
        leftPercent: ((i * 100) / count + (seed % 9) - 4 + 100) % 95 + 2,
        sizePx: intensity === 'celebration' ? 14 + (seed % 16) : 11 + (seed % 13),
        durationSec: intensity === 'celebration' ? 7 + (seed % 6) : 11 + (seed % 6),
        delaySec: -((i * 1.42) % 10),
        driftPx: (seed % 2 === 0 ? 1 : -1) * (18 + (seed % 28)),
        rotStartDeg: -16 + (seed % 18),
        rotEndDeg: (seed % 2 === 0 ? 22 : -22),
        maxOpacity: intensity === 'celebration' ? 0.34 + (seed % 26) / 100 : 0.18 + (seed % 14) / 100,
        color: HEART_PALETTE[i % HEART_PALETTE.length],
      };
    });
  }, [intensity]);

  const petals = useMemo(() => {
    const count = intensity === 'celebration' ? 10 : 5;
    return Array.from({ length: count }, (_, i) => {
      const seed = (i * 53 + 7) % 100;
      return {
        id: i,
        leftPercent: ((i * 92) / count + (seed % 10)) % 94 + 3,
        durationSec: 12 + (seed % 6),
        delaySec: -(i * 1.9),
        driftPx: (seed % 2 === 0 ? 1 : -1) * (32 + (seed % 24)),
        rotEnd: `${140 + (seed % 120)}deg`,
      };
    });
  }, [intensity]);

  if (paused) {
    return null;
  }

  return (
    <div
      data-testid="floating-hearts"
      data-intensity={intensity}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {hearts.map((heart) => (
        <span
          key={`h-${intensity}-${heart.id}`}
          className="animate-float-heart absolute -bottom-12 select-none"
          style={
            {
              left: `${heart.leftPercent}%`,
              color: heart.color,
              '--duration': `${heart.durationSec}s`,
              '--delay': `${heart.delaySec}s`,
              '--drift-x': `${heart.driftPx}px`,
              '--rot-start': `${heart.rotStartDeg}deg`,
              '--rot-end': `${heart.rotEndDeg}deg`,
              '--max-opacity': heart.maxOpacity,
              '--end-scale': intensity === 'celebration' ? '1.18' : '1.0',
            } as React.CSSProperties
          }
        >
          <svg width={heart.sizePx} height={heart.sizePx} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </span>
      ))}

      {petals.map((petal) => (
        <span
          key={`p-${intensity}-${petal.id}`}
          className="animate-float-petal absolute -top-8 select-none"
          style={
            {
              left: `${petal.leftPercent}%`,
              '--duration': `${petal.durationSec}s`,
              '--delay': `${petal.delaySec}s`,
              '--drift-x': `${petal.driftPx}px`,
              '--rot-end': petal.rotEnd,
            } as React.CSSProperties
          }
        >
          <span className="block h-3 w-4 rounded-tl-full rounded-br-full bg-gradient-to-br from-[#F9C6D7] to-[#E996B2] opacity-65" />
        </span>
      ))}
    </div>
  );
}
