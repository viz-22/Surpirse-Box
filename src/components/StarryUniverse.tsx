import { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Star } from 'lucide-react';
import { STAR_UNIVERSE_MESSAGES, type StarMessage } from '../utils/proposalLogic';
import { playStarChime } from '../utils/soundEffects';

interface StarryUniverseProps {
  muted: boolean;
  volume: number;
  paused: boolean;
}

export function StarryUniverse({
  muted,
  volume,
  paused,
}: StarryUniverseProps) {
  const [selectedStar, setSelectedStar] = useState<StarMessage>(STAR_UNIVERSE_MESSAGES[0]);
  const [visitedIds, setVisitedIds] = useState<Record<string, boolean>>({
    [STAR_UNIVERSE_MESSAGES[0].id]: true,
  });
  const [tilt, setTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleSelectStar = (star: StarMessage) => {
    playStarChime(muted, volume);
    setSelectedStar(star);
    setVisitedIds((prev) => ({ ...prev, [star.id]: true }));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (paused) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
    setTilt({ x: nx, y: ny });
  };

  const discoveredCount = Object.keys(visitedIds).length;

  return (
    <section
      id="our-universe"
      data-testid="starry-universe"
      aria-labelledby="universe-heading"
      className="mx-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-[#4D2A4E]/45 bg-gradient-to-br from-[#1C1126] via-[#2C1838] to-[#4E1228] p-6 text-[#FFFBF8] shadow-[0_28px_72px_-28px_rgba(38,16,42,0.5)] sm:p-10"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wider text-[#F5B8CC] uppercase">
            Our Little Universe · Tap A Star
          </p>
          <h2
            id="universe-heading"
            className="font-display text-balance mt-1 text-2xl font-semibold text-white sm:text-3xl"
          >
            Nine Stars Shining Just For You
          </h2>
        </div>

        <p className="text-xs font-medium text-[#E7C8D2] tabular-nums">
          Discovered {discoveredCount} / {STAR_UNIVERSE_MESSAGES.length} stars
        </p>
      </div>

      {/* Interactive Constellation Sky */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
        className="relative mt-6 h-72 w-full overflow-hidden rounded-2xl border border-white/15 bg-[#160D1E]/80 sm:h-80"
      >
        {/* Parallax Constellation SVG Lines */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{
            transform: `translate3d(${tilt.x * 0.4}px, ${tilt.y * 0.4}px, 0)`,
          }}
          className="pointer-events-none absolute inset-0 h-full w-full transition-transform duration-300 ease-out"
        >
          <polyline
            fill="none"
            stroke="rgba(244, 168, 190, 0.25)"
            strokeWidth="0.35"
            strokeDasharray="1.2 1.2"
            points={STAR_UNIVERSE_MESSAGES.map((s) => `${s.xPercent},${s.yPercent}`).join(' ')}
          />
        </svg>

        {/* Ambient Star Dust */}
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(${tilt.x * 0.25}px, ${tilt.y * 0.25}px, 0)`,
          }}
          className="pointer-events-none absolute inset-0 transition-transform duration-300 ease-out"
        >
          {[10, 22, 38, 49, 61, 77, 89, 14, 58, 92].map((x, idx) => (
            <span
              key={idx}
              className="absolute h-1 w-1 rounded-full bg-[#FFF7E6]/55"
              style={{
                left: `${x}%`,
                top: `${(idx * 17 + 12) % 86 + 6}%`,
              }}
            />
          ))}
        </div>

        {/* Clickable Glowing Stars */}
        {STAR_UNIVERSE_MESSAGES.map((star, idx) => {
          const isSelected = selectedStar.id === star.id;
          const isVisited = Boolean(visitedIds[star.id]);
          return (
            <button
              key={star.id}
              type="button"
              onClick={() => handleSelectStar(star)}
              data-testid={`universe-star-${idx + 1}`}
              aria-label={`Star ${idx + 1}: ${star.name}`}
              aria-pressed={isSelected}
              style={{
                left: `${star.xPercent}%`,
                top: `${star.yPercent}%`,
                transform: `translate(-50%, -50%) translate3d(${tilt.x * 0.7}px, ${tilt.y * 0.7}px, 0)`,
              }}
              className={`group absolute flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBE7EF] ${
                isSelected
                  ? 'scale-125 bg-[#F4A8BE]/25 shadow-[0_0_24px_rgba(244,168,190,0.85)]'
                  : 'hover:scale-115'
              }`}
            >
              <Star
                className={`transition-colors duration-200 ${
                  isSelected
                    ? 'fill-[#FDE68A] text-[#FDE68A]'
                    : isVisited
                      ? 'fill-[#F4A8BE] text-[#F4A8BE]'
                      : 'fill-[#FFF7E6]/75 text-[#FFF7E6]'
                }`}
                style={{ width: star.size, height: star.size }}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      {/* Selected Star Message */}
      <motion.div
        key={selectedStar.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        aria-live="polite"
        data-testid="star-message-box"
        className="mt-5 flex items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-5"
      >
        <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#FDE68A]" aria-hidden="true" />
        <div>
          <p className="text-xs font-medium text-[#F5C6D6]">{selectedStar.name}</p>
          <p className="font-display mt-1 text-lg leading-snug text-white sm:text-xl">
            “{selectedStar.message}”
          </p>
        </div>
      </motion.div>
    </section>
  );
}
