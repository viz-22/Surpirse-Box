import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Heart } from 'lucide-react';
import { getLoveMeterState } from '../utils/proposalLogic';
import { playMeterBreak } from '../utils/soundEffects';

interface LoveMeterSectionProps {
  muted: boolean;
  volume: number;
  onExplodeHearts: () => void;
}

export function LoveMeterSection({
  muted,
  volume,
  onExplodeHearts,
}: LoveMeterSectionProps) {
  const [value, setValue] = useState(50);
  const explodedRef = useRef(false);

  const meter = getLoveMeterState(value);

  useEffect(() => {
    if (meter.brokenScale && !explodedRef.current) {
      explodedRef.current = true;
      playMeterBreak(muted, volume);
      onExplodeHearts();
    } else if (!meter.brokenScale) {
      explodedRef.current = false;
    }
  }, [meter.brokenScale, muted, volume, onExplodeHearts]);

  return (
    <section
      id="love-meter"
      data-testid="love-meter-section"
      aria-labelledby="love-meter-heading"
      className="mx-auto w-full max-w-5xl rounded-3xl border border-[#EAD4DC] bg-[#FFFBF8] p-6 shadow-[0_24px_60px_-28px_rgba(78,18,40,0.14)] sm:p-10"
    >
      <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
        {/* 3D-Shaded Animated Heart Vessel */}
        <div className="flex flex-col items-center justify-center md:col-span-5">
          <motion.div
            animate={
              meter.brokenScale
                ? { scale: [1, 1.16, 1.08], rotate: [0, -4, 4, 0] }
                : { scale: 0.92 + (value / 100) * 0.18 }
            }
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex h-44 w-44 items-center justify-center"
          >
            <svg viewBox="0 0 120 110" className="h-full w-full drop-shadow-[0_14px_26px_rgba(200,30,74,0.3)]">
              <defs>
                <clipPath id="heart-vessel-clip">
                  <path d="M60 98 C22 72 6 50 6 31 C6 15 19 4 34 4 C45 4 54 11 60 20 C66 11 75 4 86 4 C101 4 114 15 114 31 C114 50 98 72 60 98 Z" />
                </clipPath>
                <linearGradient id="heart-liquid" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0%" stopColor="#8E1535" />
                  <stop offset="50%" stopColor="#C81E4A" />
                  <stop offset="100%" stopColor="#F27D9D" />
                </linearGradient>
              </defs>

              <path
                d="M60 98 C22 72 6 50 6 31 C6 15 19 4 34 4 C45 4 54 11 60 20 C66 11 75 4 86 4 C101 4 114 15 114 31 C114 50 98 72 60 98 Z"
                fill="#FBE7EF"
                stroke="#D89A8E"
                strokeWidth="2.5"
              />

              <g clipPath="url(#heart-vessel-clip)">
                <rect
                  x="0"
                  y={104 - (value / 100) * 100}
                  width="120"
                  height="110"
                  fill="url(#heart-liquid)"
                  className="transition-all duration-200"
                />
              </g>

              {/* Specular 3D Highlight */}
              <ellipse
                cx="34"
                cy="25"
                rx="9"
                ry="5"
                transform="rotate(-28 34 25)"
                fill="rgba(255,255,255,0.45)"
              />
            </svg>

            <span
              data-testid="love-meter-percent"
              className="font-display absolute text-2xl font-semibold text-[#361322] tabular-nums drop-shadow-[0_1px_4px_rgba(255,255,255,0.9)]"
            >
              {meter.brokenScale ? '∞%' : `${value}%`}
            </span>
          </motion.div>
        </div>

        {/* Slider & Dynamic Scale-Breaking Readout */}
        <div className="md:col-span-7">
          <p className="text-xs font-medium tracking-wider text-[#8B6B76] uppercase">
            The Infinite Love Meter
          </p>
          <h2
            id="love-meter-heading"
            className="font-display text-balance mt-2 text-2xl font-semibold text-[#361322] sm:text-3xl"
          >
            How much do you think Vizzy loves you?
          </h2>

          <div className="mt-6">
            <label htmlFor="love-meter-slider" className="sr-only">
              Love meter percentage
            </label>
            <input
              id="love-meter-slider"
              data-testid="love-meter-slider"
              type="range"
              min={0}
              max={100}
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
              className="h-3 w-full cursor-pointer appearance-none rounded-full bg-gradient-to-r from-[#FBE7EF] via-[#F29CB8] to-[#C81E4A] accent-[#C81E4A]"
            />
            <div className="mt-2 flex justify-between text-xs text-[#7D5A67] tabular-nums">
              <span>0%</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>
            </div>
          </div>

          <div
            aria-live="polite"
            className={`mt-5 rounded-2xl border p-4 transition-colors ${
              meter.brokenScale
                ? 'border-[#C81E4A] bg-[#FBE7EF]'
                : 'border-[#EDE0E5] bg-[#FAF4F6]'
            }`}
          >
            <p
              data-testid="love-meter-message"
              className="font-display text-lg font-semibold text-[#7C1D3D]"
            >
              {meter.message}
            </p>
            {meter.brokenScale ? (
              <div className="mt-2 space-y-1">
                <p
                  data-testid="love-meter-error"
                  className="text-xs font-bold tracking-wider text-[#C81E4A] uppercase"
                >
                  {meter.errorTitle}
                </p>
                <p className="text-sm text-[#4E1228]">{meter.errorSubtitle}</p>
              </div>
            ) : null}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {[0, 25, 50, 75, 100].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setValue(preset)}
                className={`min-h-[36px] cursor-pointer rounded-lg border px-3 py-1 text-xs font-medium tabular-nums transition-colors ${
                  value === preset
                    ? 'border-[#C81E4A] bg-[#C81E4A] text-white'
                    : 'border-[#E2D0D6] bg-white text-[#4E2C39] hover:bg-[#FAF1F5]'
                }`}
              >
                {preset === 100 ? (
                  <span className="inline-flex items-center gap-1">
                    <Heart className="h-3 w-3 fill-current" aria-hidden="true" />
                    100%
                  </span>
                ) : (
                  `${preset}%`
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
