import { useState } from 'react';
import { Heart } from 'lucide-react';
import type { LoveReason } from '../utils/proposalLogic';
import { playCardFlip } from '../utils/soundEffects';

interface LittleThingsGridProps {
  qualities: LoveReason[];
  muted: boolean;
  volume: number;
}

export function LittleThingsGrid({
  qualities,
  muted,
  volume,
}: LittleThingsGridProps) {
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});

  const toggleCard = (id: string) => {
    playCardFlip(muted, volume);
    setFlippedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const flippedCount = Object.values(flippedIds).filter(Boolean).length;

  return (
    <section
      id="little-things"
      data-testid="little-things-grid"
      aria-labelledby="little-things-heading"
      className="mx-auto w-full max-w-5xl"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wider text-[#8B6B76] uppercase">
            Polaroid Keepsakes · Tap Any Card To Flip
          </p>
          <h2
            id="little-things-heading"
            className="font-display text-balance mt-1 text-2xl font-semibold text-[#361322] sm:text-3xl"
          >
            The Little Things I Adore About You
          </h2>
        </div>

        <p className="text-xs font-medium text-[#7D5A67] tabular-nums">
          Opened {flippedCount} / {qualities.length} cards
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {qualities.map((item, idx) => {
          const isFlipped = Boolean(flippedIds[item.id]);
          const tiltClass = idx % 2 === 0 ? 'hover:-rotate-1' : 'hover:rotate-1';

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleCard(item.id)}
              aria-pressed={isFlipped}
              aria-label={`${item.title}${isFlipped ? ' (revealed)' : ' (tap to flip)'}`}
              data-testid={`polaroid-card-${idx + 1}`}
              className={`perspective-1000 group h-56 w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#C81E4A] ${tiltClass} transition-transform duration-200`}
            >
              <div
                className={`preserve-3d relative h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* Polaroid Front */}
                <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#EAD4DC] bg-white p-3.5 shadow-[0_14px_30px_-16px_rgba(78,18,40,0.2)]">
                  <div
                    className="flex flex-1 flex-col items-center justify-center rounded-xl p-3 text-center"
                    style={{ backgroundColor: item.accent }}
                  >
                    <Heart
                      className="mb-2 h-6 w-6 text-[#C81E4A] transition-transform duration-200 group-hover:scale-110"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <p className="font-display text-sm leading-snug font-semibold text-[#361322]">
                      {item.title}
                    </p>
                  </div>
                  <p className="mt-2.5 text-center text-[11px] font-medium text-[#7D5A67] tabular-nums">
                    {String(idx + 1).padStart(2, '0')} · Tap to reveal
                  </p>
                </div>

                {/* Polaroid Back (Message) */}
                <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#D89A8E] bg-gradient-to-br from-[#4E1228] to-[#7C1D3D] p-4 text-white shadow-[0_16px_34px_-14px_rgba(78,18,40,0.4)]">
                  <div>
                    <p className="text-[11px] font-medium text-[#F5B8CC]">
                      {item.title}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#FFFBF8]">
                      {item.note}
                    </p>
                  </div>
                  <p className="text-[11px] text-[#F5D6DF]">Tap to flip back</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
