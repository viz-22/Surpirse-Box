import { useState } from 'react';
import { motion } from 'motion/react';
import { Heart } from 'lucide-react';
import { playGiftOpen } from '../utils/soundEffects';
import { SecretGift3D } from './SecretGift3D';

interface SecretGiftSectionProps {
  muted: boolean;
  volume: number;
  paused: boolean;
  onGiftSparkleBurst: () => void;
}

export function SecretGiftSection({
  muted,
  volume,
  paused,
  onGiftSparkleBurst,
}: SecretGiftSectionProps) {
  const [shaking, setShaking] = useState(false);
  const [opened, setOpened] = useState(false);

  const handleOpenGift = () => {
    if (shaking) return;
    if (opened) {
      playGiftOpen(muted, volume);
      onGiftSparkleBurst();
      return;
    }

    setShaking(true);
    playGiftOpen(muted, volume);
    window.setTimeout(() => {
      setShaking(false);
      setOpened(true);
      onGiftSparkleBurst();
    }, 520);
  };

  return (
    <section
      id="secret-gift"
      data-testid="secret-gift-section"
      aria-labelledby="secret-gift-heading"
      className="mx-auto w-full max-w-5xl rounded-3xl border border-[#EAD4DC] bg-gradient-to-br from-[#FFFBF8] via-[#FDECE2]/55 to-[#FBE7EF]/60 p-6 shadow-[0_24px_60px_-28px_rgba(78,18,40,0.16)] sm:p-10"
    >
      <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
        <div className="md:col-span-5">
          <SecretGift3D
            opened={opened}
            shaking={shaking}
            paused={paused}
            onTriggerOpen={handleOpenGift}
          />
        </div>

        <div className="md:col-span-7">
          <p className="text-xs font-medium tracking-wider text-[#8B6B76] uppercase">
            The Secret Gift
          </p>
          <h2
            id="secret-gift-heading"
            className="font-display text-balance mt-2 text-2xl font-semibold text-[#361322] sm:text-3xl"
          >
            {opened ? 'A little reminder from Vizzy...' : 'There is one more little gift waiting inside'}
          </h2>

          {opened ? (
            <motion.div
              data-testid="secret-gift-message"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 rounded-2xl border border-[#E5C5CF] bg-white p-6 shadow-[0_12px_30px_-16px_rgba(78,18,40,0.18)]"
            >
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#C81E4A]">
                <Heart className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Keep This Close</span>
              </div>
              <p className="font-display text-lg leading-relaxed text-[#361322] sm:text-xl">
                “Whenever you have a difficult day, remember that you matter, you deserve kindness,
                and you never need to pretend to be someone else.”
              </p>
            </motion.div>
          ) : (
            <p className="mt-4 max-w-md text-base leading-relaxed text-[#5C3646]">
              Tap the 3D gift box or press the button below to untie the ribbon and see what Vizzy
              tucked inside for you.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
