import { AnimatePresence, motion } from 'motion/react';

interface TearStormOverlayProps {
  stormKey: number;
  noCount: number;
  message: string;
}

const TEAR_DROPS = Array.from({ length: 24 }, (_, idx) => {
  const seed = (idx * 41 + 17) % 100;
  return {
    id: idx,
    left: `${(idx * 4.2 + (seed % 5)) % 94 + 3}%`,
    top: `${idx % 2 === 0 ? (seed % 32) : -6}%`,
    delay: `${((idx % 5) * 0.08).toFixed(2)}s`,
    duration: `${(1.8 + (seed % 10) * 0.12).toFixed(2)}s`,
    drift: `${seed % 2 === 0 ? 18 : -18}px`,
    glyph: idx % 3 === 0 ? '😭' : idx % 3 === 1 ? '💧' : '🥺',
    size: idx % 2 === 0 ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl',
  };
});

export function TearStormOverlay({ stormKey, noCount, message }: TearStormOverlayProps) {
  const show = stormKey > 0;

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          key={stormKey}
          data-testid="tear-storm-overlay"
          aria-live="assertive"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
        >
          {/* Floating Tears & Crying Faces */}
          {TEAR_DROPS.slice(0, Math.min(24, 14 + noCount)).map((drop) => (
            <span
              key={`${stormKey}-${drop.id}`}
              className={`animate-tear-fall absolute select-none ${drop.size}`}
              style={
                {
                  left: drop.left,
                  top: drop.top,
                  '--tear-delay': drop.delay,
                  '--tear-duration': drop.duration,
                  '--tear-drift': drop.drift,
                } as React.CSSProperties
              }
            >
              {drop.glyph}
            </span>
          ))}

          {/* Dramatic Cry Banner */}
          <div className="flex h-full w-full items-start justify-center px-4 pt-20 sm:pt-24">
            <motion.div
              initial={{ scale: 0.88, y: -12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl border border-[#E7B6C6] bg-[#4E1228]/95 px-6 py-4 text-center text-white shadow-2xl"
            >
              <p className="font-display text-lg font-semibold sm:text-2xl">{message}</p>
            </motion.div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
