import { motion } from 'motion/react';
import { ArrowDown, Heart, Sparkles } from 'lucide-react';
import { TeddyBear3D } from './TeddyBear3D';

interface CelebrationHeroProps {
  recipientName: string;
  senderName: string;
  paused: boolean;
  onMoreFireworks: () => void;
  onScrollToLetter: () => void;
}

export function CelebrationHero({
  recipientName,
  senderName,
  paused,
  onMoreFireworks,
  onScrollToLetter,
}: CelebrationHeroProps) {
  return (
    <motion.section
      data-testid="celebration-hero"
      aria-labelledby="celebration-heading"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="relative mx-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-[#E7C8D2] bg-gradient-to-br from-[#FFFBF8] via-[#FBE7EF]/65 to-[#EAE3F8]/65 p-6 shadow-[0_30px_80px_-28px_rgba(200,30,74,0.22)] sm:p-10"
    >
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <TeddyBear3D
            mood="celebrating"
            paused={paused}
            caption={`${recipientName} + ${senderName} ❤️`}
            className="mx-auto max-w-[300px]"
          />
        </div>

        <div className="text-center lg:col-span-7 lg:text-left">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#C81E4A] uppercase">
            <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>The Grand Celebration</span>
          </div>

          <h1
            id="celebration-heading"
            className="font-display text-balance mt-3 text-4xl font-semibold tracking-tight text-[#361322] sm:text-5xl"
          >
            I KNEW IT, <span className="italic text-[#C81E4A]">BABE!!! ❤️</span>
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#5C3646] sm:text-lg">
            You just made my little universe a whole lot brighter.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <button
              type="button"
              onClick={onScrollToLetter}
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl bg-[#C81E4A] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(200,30,74,0.55)] transition-colors hover:bg-[#A6163B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C81E4A] whitespace-nowrap"
            >
              <span>Open Your Love Story</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onMoreFireworks}
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl border border-[#DEC9D1] bg-white px-5 py-3 text-sm font-medium text-[#4E1228] transition-colors hover:bg-[#FAF1F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D3D] whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4 text-[#C81E4A]" aria-hidden="true" />
              <span>More Fireworks</span>
            </button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
