import { useState } from 'react';
import { motion } from 'motion/react';
import { Heart, Music, Pause, Play } from 'lucide-react';
import BOUQUET_IMAGE_URL from '../assets/images/keepsake_bouquet_art_1795723330758.jpg';
import { LOVE_SONG_LYRICS } from '../utils/loveSongPlayer';
import type { ProposalConfig } from '../utils/proposalLogic';

interface GreetingCardProps {
  config: ProposalConfig;
  muted: boolean;
  songPlaying: boolean;
  songBar: number;
  onToggleSong: () => void;
}

export function GreetingCard({
  config,
  muted,
  songPlaying,
  songBar,
  onToggleSong,
}: GreetingCardProps) {
  const [imageError, setImageError] = useState(false);
  const currentLyric =
    LOVE_SONG_LYRICS[songBar % LOVE_SONG_LYRICS.length]?.text ?? LOVE_SONG_LYRICS[0].text;

  return (
    <motion.article
      id="greeting-card"
      data-testid="greeting-card"
      aria-labelledby="card-headline"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="relative mx-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-[#E5C5CF] bg-[#FFFBF8] shadow-[0_28px_72px_-28px_rgba(78,18,40,0.18)]"
    >
      {/* Subtle Rose-Gold Top Trim */}
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-[#F4A8BE] via-[#D89A8E] to-[#C81E4A]"
      />

      <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
        {/* Left Keepsake Illustration & Song Player */}
        <div className="flex flex-col justify-between gap-5 border-b border-[#EFE0E5] bg-gradient-to-b from-[#FBE7EF]/60 to-[#FDECE2]/45 p-6 sm:p-8 lg:col-span-5 lg:border-r lg:border-b-0 lg:p-10">
          <div className="overflow-hidden rounded-2xl border border-[#EAD4DC] bg-white shadow-[0_10px_28px_-14px_rgba(78,18,40,0.2)]">
            {!imageError ? (
              <img
                src={BOUQUET_IMAGE_URL}
                alt="Fine-art watercolor bouquet of crimson roses and blush camellias"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="aspect-[4/3] w-full object-cover lg:aspect-[1/1]"
              />
            ) : (
              <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-[#FBE7EF] p-8 text-center lg:aspect-[1/1]">
                <Heart className="mb-3 h-12 w-12 fill-[#C81E4A] text-[#C81E4A]" />
                <p className="font-display text-xl italic text-[#4E1228]">
                  Sealed With Love
                </p>
              </div>
            )}
          </div>

          {/* "I Love You" Song Player Strip */}
          <div
            data-testid="song-player"
            className="rounded-2xl border border-[#EAD4DC] bg-white p-4 shadow-[0_8px_22px_-12px_rgba(78,18,40,0.14)]"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <div
                  aria-hidden="true"
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C81E4A] text-white ${
                    songPlaying && !muted ? 'animate-heartbeat' : ''
                  }`}
                >
                  <Music className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#361322]">
                    I Love You Song · For {config.recipientName}
                  </p>
                  <p className="truncate text-[11px] text-[#7D5A67]">
                    {songPlaying && !muted
                      ? 'Playing romantic melody'
                      : muted
                        ? 'Sound muted'
                        : 'Paused'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onToggleSong}
                aria-label={songPlaying ? 'Pause I Love You song' : 'Play I Love You song'}
                className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[#DEC9D1] bg-[#FFFBF8] px-3 py-1.5 text-xs font-medium text-[#361322] transition-colors hover:bg-[#FBE7EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C81E4A] whitespace-nowrap"
              >
                {songPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5 text-[#C81E4A]" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-[#C81E4A]" aria-hidden="true" />
                    <span>Play</span>
                  </>
                )}
              </button>
            </div>

            <p
              data-testid="song-lyric"
              className="mt-3 font-display text-xs italic text-[#C81E4A]"
            >
              {currentLyric}
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 pt-1">
            <div>
              <p className="font-display text-lg font-semibold text-[#361322]">
                {config.recipientName} + {config.senderName}
              </p>
              <p className="mt-0.5 text-xs text-[#7D5A67]">
                Handwritten from the heart
              </p>
            </div>
            <div
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C81E4A] text-white shadow-[0_8px_18px_-6px_rgba(200,30,74,0.55)]"
            >
              <Heart className="h-4 w-4 fill-current" />
            </div>
          </div>
        </div>

        {/* Right Luxury Love Letter */}
        <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7 lg:p-12">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#8B6B76] uppercase">
              A Keepsake Love Letter
            </p>

            <h2
              id="card-headline"
              className="font-display text-balance mt-2 text-3xl font-semibold tracking-tight text-[#C81E4A] sm:text-4xl"
            >
              {config.messageTitle}
            </h2>

            <div
              data-testid="romantic-message"
              className="mt-6 max-w-prose space-y-3.5 text-[15px] leading-[1.72] text-[#4E2C39]"
            >
              {config.paragraphs.map((para, idx) => (
                <p key={idx} className={idx === 0 ? 'font-display text-lg font-medium text-[#361322]' : ''}>
                  {para}
                </p>
              ))}
            </div>
          </div>

          <div className="mt-8 border-t border-[#EFE0E5] pt-6">
            <p className="text-sm text-[#7D5A67]">With lots of love,</p>
            <p className="font-display mt-1 text-2xl italic font-semibold text-[#361322]">
              Your {config.senderName} ❤️
            </p>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
