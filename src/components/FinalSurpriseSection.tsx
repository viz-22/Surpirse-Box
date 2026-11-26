import { useState } from 'react';
import { Heart, RotateCcw } from 'lucide-react';
import { playCelebrationChord } from '../utils/soundEffects';
import { TeddyBear3D } from './TeddyBear3D';

interface FinalSurpriseSectionProps {
  recipientName: string;
  senderName: string;
  muted: boolean;
  volume: number;
  paused: boolean;
  onHugBurst: () => void;
  onReplay: () => void;
}

export function FinalSurpriseSection({
  recipientName,
  senderName,
  muted,
  volume,
  paused,
  onHugBurst,
  onReplay,
}: FinalSurpriseSectionProps) {
  const [hugCount, setHugCount] = useState(0);

  const handleSendHug = () => {
    playCelebrationChord(muted, volume);
    setHugCount((prev) => prev + 1);
    onHugBurst();
  };

  return (
    <section
      id="final-surprise"
      data-testid="final-surprise-section"
      aria-labelledby="final-surprise-heading"
      className="mx-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-[#EAD4DC] bg-gradient-to-br from-[#FBE7EF]/75 via-[#FFFBF8] to-[#EAE3F8]/70 p-6 shadow-[0_28px_72px_-28px_rgba(78,18,40,0.18)] sm:p-10"
    >
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <TeddyBear3D
            mood={hugCount > 0 ? 'celebrating' : 'hugging'}
            paused={paused}
            caption={
              hugCount > 0
                ? `${hugCount} ${hugCount === 1 ? 'hug' : 'hugs'} sent! 🤗`
                : 'Teddy hugs you tight ❤️'
            }
            className="mx-auto max-w-[290px]"
          />
        </div>

        <div className="text-center lg:col-span-7 lg:text-left">
          <p className="text-xs font-medium tracking-wider text-[#8B6B76] uppercase">
            The Final Surprise
          </p>

          <h2
            id="final-surprise-heading"
            className="font-display text-balance mt-2 text-3xl font-semibold text-[#361322] sm:text-4xl"
          >
            One last thing, {recipientName}...
          </h2>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#4E2C39] sm:text-lg">
            Thank you for being you. Thank you for making little moments feel special. And thank
            you for being someone my heart is genuinely happy to know.
          </p>

          <p className="mt-5 text-sm text-[#7D5A67]">With love, always...</p>
          <p className="font-display mt-1 text-2xl italic font-semibold text-[#C81E4A]">
            — {senderName} ❤️
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <button
              type="button"
              onClick={handleSendHug}
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl bg-[#C81E4A] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(200,30,74,0.55)] transition-colors hover:bg-[#A6163B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C81E4A] whitespace-nowrap"
            >
              <Heart className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Send {senderName} a Hug 🤗</span>
            </button>

            <button
              type="button"
              onClick={onReplay}
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl border border-[#DEC9D1] bg-white px-5 py-3 text-sm font-medium text-[#4E2C39] transition-colors hover:bg-[#FAF1F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C1D3D] whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Replay From Beginning</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
