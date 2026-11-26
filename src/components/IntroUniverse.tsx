import { useState } from 'react';
import { motion } from 'motion/react';
import { Heart, Sparkles } from 'lucide-react';
import SKY_IMAGE_URL from '../assets/images/universe_dream_sky_1795724589201.jpg';

interface IntroUniverseProps {
  recipientName: string;
  paused: boolean;
  onOpenSurprise: () => void;
}

const NIGHT_STARS = Array.from({ length: 28 }, (_, i) => {
  const s = (i * 47 + 19) % 100;
  return {
    id: i,
    left: `${(i * 3.7 + (s % 6)) % 96 + 2}%`,
    top: `${(s * 0.72) + 4}%`,
    size: i % 4 === 0 ? 4 : i % 2 === 0 ? 3 : 2,
    opacity: 0.45 + (s % 5) * 0.1,
  };
});

export function IntroUniverse({
  recipientName,
  paused,
  onOpenSurprise,
}: IntroUniverseProps) {
  const [opening, setOpening] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => {
      onOpenSurprise();
    }, 680);
  };

  return (
    <section
      data-testid="intro-universe"
      aria-labelledby="intro-heading"
      className="relative mx-auto flex min-h-[78vh] w-full max-w-5xl flex-col items-center justify-center overflow-hidden rounded-3xl border border-[#4D2A4E]/40 bg-[#1D1226] px-6 py-12 text-center text-[#FFFBF8] shadow-[0_32px_90px_-30px_rgba(38,16,42,0.65)] sm:px-12"
    >
      {/* Dreamy Sky Backdrop */}
      {!imgError ? (
        <img
          src={SKY_IMAGE_URL}
          alt="Dreamy twilight sky with pastel pink and lavender clouds and twinkling stars"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
        />
      ) : null}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1A0E24]/75 via-[#2B1738]/60 to-[#4E1228]/80"
      />

      {/* Twinkling Stars */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {NIGHT_STARS.map((star) => (
          <span
            key={star.id}
            className="absolute rounded-full bg-[#FFF7E6]"
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              boxShadow: '0 0 8px rgba(255, 240, 200, 0.85)',
            }}
          />
        ))}
      </div>

      {/* Drifting Pastel Clouds */}
      {!paused ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-32 opacity-30">
          <div className="animate-cloud-drift absolute -bottom-10 -left-12 h-36 w-80 rounded-full bg-[#FBE7EF]/35 blur-2xl" />
          <div className="animate-cloud-drift absolute -right-12 -bottom-12 h-40 w-96 rounded-full bg-[#EAE3F8]/35 blur-2xl" />
        </div>
      ) : null}

      {/* Centerpiece Glowing Envelope */}
      <div className="relative z-10 flex max-w-lg flex-col items-center">
        <motion.button
          type="button"
          onClick={handleOpen}
          aria-label="Glowing sealed envelope for Raya"
          animate={opening ? { scale: 1.08, y: -12 } : { y: [0, -6, 0] }}
          transition={
            opening
              ? { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
              : { duration: 3.4, repeat: paused ? 0 : Infinity, ease: 'easeInOut' }
          }
          className="group relative mb-8 flex h-36 w-52 cursor-pointer items-center justify-center rounded-2xl border border-[#F5D6DF]/50 bg-gradient-to-br from-[#FFF9F6] to-[#FBE7EF] shadow-[0_20px_50px_-10px_rgba(244,168,190,0.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FBE7EF] sm:h-40 sm:w-60"
        >
          {/* Envelope Flap */}
          <motion.div
            animate={opening ? { rotateX: 165, opacity: 0.7 } : { rotateX: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: 'top center' }}
            className="absolute inset-x-0 top-0 h-20 rounded-t-2xl border-b border-[#E5B8C6] bg-gradient-to-b from-[#FCEFF3] to-[#F7D7E2]"
          />

          {/* Heart Wax Seal */}
          <span
            className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-[#C81E4A] text-white shadow-[0_8px_22px_rgba(200,30,74,0.65)] transition-transform duration-200 group-hover:scale-110 ${
              opening ? 'scale-125 opacity-0' : ''
            }`}
          >
            <Heart className="h-5 w-5 fill-current" aria-hidden="true" />
          </span>

          {/* Opening Particles Burst */}
          {opening ? (
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <motion.span
                  key={idx}
                  initial={{ scale: 0.5, x: 0, y: 0, opacity: 1 }}
                  animate={{
                    scale: 1.2,
                    x: Math.cos((idx / 6) * Math.PI * 2) * 85,
                    y: Math.sin((idx / 6) * Math.PI * 2) * 70 - 20,
                    opacity: 0,
                  }}
                  transition={{ duration: 0.65, ease: 'easeOut' }}
                  className="absolute text-lg text-[#F4A8BE]"
                >
                  ❤️
                </motion.span>
              ))}
            </span>
          ) : null}
        </motion.button>

        <p className="text-xs font-medium tracking-widest text-[#F5C6D6] uppercase">
          Raya × Vizzy · The Little Universe of Love
        </p>

        <h1
          id="intro-heading"
          className="font-display text-balance mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl"
        >
          Hey {recipientName}... ❤️
        </h1>

        <p className="mt-4 max-w-md text-base leading-relaxed text-[#F3DCE6] sm:text-lg">
          Someone has something special to ask you.
        </p>

        <button
          type="button"
          onClick={handleOpen}
          className="mt-8 inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#C81E4A] to-[#E0426D] px-8 py-3.5 text-sm font-semibold text-white shadow-[0_14px_34px_-8px_rgba(224,66,109,0.7)] transition-transform duration-200 hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#FBE7EF] whitespace-nowrap"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Open your little surprise</span>
        </button>
      </div>
    </section>
  );
}
