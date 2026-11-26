import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Heart } from 'lucide-react';
import {
  computeNextNoPosition,
  getNoButtonLabel,
  getNoScale,
  getPleaMessage,
  getTeddyMoodFromNoCount,
  getYesScale,
  isCryStormMilestone,
  type Position,
  type ProposalConfig,
} from '../utils/proposalLogic';
import { playCryReaction, playDodgeChime } from '../utils/soundEffects';
import { TeddyBear3D } from './TeddyBear3D';

interface ProposalStageProps {
  config: ProposalConfig;
  noCount: number;
  muted: boolean;
  volume: number;
  paused: boolean;
  shaking: boolean;
  onNoAttempt: () => void;
  onYesClick: () => void;
  onConfirmRespectNo: () => void;
}

export function ProposalStage({
  config,
  noCount,
  muted,
  volume,
  paused,
  shaking,
  onNoAttempt,
  onYesClick,
  onConfirmRespectNo,
}: ProposalStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const yesButtonRef = useRef<HTMLButtonElement | null>(null);
  const noButtonRef = useRef<HTMLButtonElement | null>(null);

  const [noPos, setNoPos] = useState<Position | null>(null);

  useEffect(() => {
    if (noCount === 0) {
      setNoPos(null);
    }
  }, [noCount]);

  useEffect(() => {
    if (!noPos) return;
    const handleResize = () => {
      const stage = stageRef.current;
      const noBtn = noButtonRef.current;
      if (!stage || !noBtn) return;
      const maxX = Math.max(12, stage.clientWidth - noBtn.offsetWidth - 12);
      const maxY = Math.max(12, stage.clientHeight - noBtn.offsetHeight - 12);
      setNoPos((prev) =>
        prev
          ? {
              x: Math.min(Math.max(12, prev.x), maxX),
              y: Math.min(Math.max(12, prev.y), maxY),
            }
          : null,
      );
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [noPos]);

  const handleNoClick = useCallback(() => {
    const nextCount = noCount + 1;
    if (isCryStormMilestone(nextCount)) {
      playCryReaction(muted, volume);
    } else {
      playDodgeChime(muted, volume);
    }

    const stage = stageRef.current;
    const yesBtn = yesButtonRef.current;
    const noBtn = noButtonRef.current;

    if (stage && noBtn) {
      const stageRect = stage.getBoundingClientRect();
      const yesRectRaw = yesBtn?.getBoundingClientRect();
      const noRectRaw = noBtn.getBoundingClientRect();

      const yesRect = yesRectRaw
        ? {
            x: yesRectRaw.left - stageRect.left - 14,
            y: yesRectRaw.top - stageRect.top - 12,
            width: yesRectRaw.width + 28,
            height: yesRectRaw.height + 24,
          }
        : null;

      const currentX = noPos ? noPos.x : noRectRaw.left - stageRect.left;
      const currentY = noPos ? noPos.y : noRectRaw.top - stageRect.top;

      const nextPos = computeNextNoPosition({
        stageWidth: stage.clientWidth,
        stageHeight: stage.clientHeight,
        buttonWidth: Math.max(noBtn.offsetWidth || 120, 148),
        buttonHeight: Math.max(noBtn.offsetHeight || 44, 48),
        currentX,
        currentY,
        yesRect,
        padding: 12,
        minDistance: 72,
      });

      setNoPos(nextPos);
    }

    onNoAttempt();
  }, [muted, volume, noCount, noPos, onNoAttempt]);

  const yesScale = getYesScale(noCount);
  const noScale = getNoScale(noCount);
  const pleaMessage = getPleaMessage(noCount, config.recipientName);
  const noLabel = getNoButtonLabel(noCount);
  const teddyMood = getTeddyMoodFromNoCount(noCount);
  const isDramatic = isCryStormMilestone(noCount) || noCount === 5;

  return (
    <section
      aria-labelledby="proposal-heading"
      className={`mx-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-[#EAD4DC] bg-[#FFFBF8] shadow-[0_28px_72px_-28px_rgba(78,18,40,0.18)] ${
        shaking ? 'animate-screen-shake' : ''
      }`}
    >
      <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
        {/* Left 3D Teddy Bear Stage */}
        <div className="relative flex flex-col items-center justify-between bg-gradient-to-b from-[#FBE7EF] via-[#FDECE2] to-[#EAE3F8]/70 p-4 sm:p-8 lg:col-span-5">
          <div className="w-full text-center">
            <span className="text-xs font-medium tracking-wide text-[#7C1D3D]">
              For {config.recipientName} <span aria-hidden="true">·</span> From {config.senderName}
            </span>
          </div>

          <TeddyBear3D
            mood={teddyMood}
            paused={paused}
            caption={
              teddyMood === 'crying'
                ? 'Teddy is sobbing! 😭'
                : teddyMood === 'sad'
                  ? 'Please, sweetheart? 🥺'
                  : 'Holding this heart for you ❤️'
            }
            className="my-1 w-full max-w-[260px] sm:my-2 sm:max-w-[300px]"
          />

          <p className="hidden text-center text-xs text-[#6E4554] sm:block">
            Move your cursor or finger to make Teddy look around
          </p>
        </div>

        {/* Right Proposal Question + No Challenge Arena */}
        <div className="flex flex-col justify-between p-5 sm:p-10 lg:col-span-7 lg:p-12">
          <div>
            <p className="text-xs font-medium text-[#7C1D3D] sm:text-sm">
              {config.recipientName}, my sweetheart...
            </p>

            <h1
              id="proposal-heading"
              className="font-display text-balance mt-1.5 text-3xl font-semibold tracking-tight text-[#361322] sm:mt-2 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]"
            >
              Will you be{' '}
              <span className="italic text-[#C81E4A]">my love? ❤️</span>
            </h1>

            {/* Animated Speech Bubble Reaction */}
            <motion.div
              key={noCount}
              initial={{ opacity: 0.7, y: 4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.2 }}
              className={`mt-3.5 rounded-2xl border px-3.5 py-2.5 sm:mt-5 sm:px-4 sm:py-3.5 ${
                isDramatic
                  ? 'border-[#E6A3B7] bg-[#FBE7EF] text-[#7C1D3D]'
                  : 'border-[#EDE0E5] bg-[#FAF4F6] text-[#4E2C39]'
              }`}
            >
              <p
                aria-live="polite"
                data-testid="plea-message"
                className={`text-sm leading-relaxed sm:text-base ${
                  isDramatic ? 'font-semibold' : 'font-medium'
                }`}
              >
                {pleaMessage}
              </p>
            </motion.div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#7D5A67]">
              <span data-testid="dodge-counter" className="tabular-nums">
                NO clicks: {noCount} {noCount > 0 ? '· Teddy is watching!' : ''}
              </span>
              {noCount >= 6 ? (
                <button
                  type="button"
                  onClick={onConfirmRespectNo}
                  className="cursor-pointer underline decoration-[#C9A6B2] underline-offset-4 transition-colors hover:text-[#7C1D3D]"
                >
                  Truly want to pause &amp; decline?
                </button>
              ) : null}
            </div>
          </div>

          {/* Bounded Interactive Arena */}
          <div
            ref={stageRef}
            data-testid="dodge-stage"
            className="relative mt-4 flex min-h-[160px] w-full items-center justify-center rounded-2xl bg-gradient-to-br from-[#FAF3F6] to-[#F6EFFA] p-4 sm:mt-6 sm:min-h-[235px] sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                ref={yesButtonRef}
                type="button"
                onClick={onYesClick}
                style={{
                  transform: `scale(${yesScale})`,
                }}
                className="relative z-10 inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C81E4A] to-[#DF3D66] px-7 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_-6px_rgba(200,30,74,0.6)] transition-[transform,box-shadow] duration-200 ease-out hover:shadow-[0_16px_36px_-6px_rgba(200,30,74,0.75)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#C81E4A] whitespace-nowrap shrink-0"
              >
                <Heart className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>YES, OF COURSE! ❤️</span>
              </button>

              {noPos === null ? (
                <button
                  ref={noButtonRef}
                  type="button"
                  onClick={handleNoClick}
                  data-testid="no-button"
                  style={{ transform: `scale(${noScale})` }}
                  className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-xl border border-[#DEC9D1] bg-white px-6 py-3 text-sm font-medium text-[#4E2C39] transition-colors duration-150 hover:bg-[#FBF5F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E2C39] whitespace-nowrap shrink-0"
                >
                  {noLabel}
                </button>
              ) : null}
            </div>

            {noPos !== null ? (
              <button
                ref={noButtonRef}
                type="button"
                onClick={handleNoClick}
                data-testid="no-button"
                style={{
                  transform: `translate3d(${noPos.x}px, ${noPos.y}px, 0) scale(${noScale})`,
                  transformOrigin: 'top left',
                }}
                className="absolute top-0 left-0 z-20 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl border border-[#DEC9D1] bg-white px-5 py-2.5 text-sm font-medium text-[#4E2C39] shadow-sm transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[#FBF5F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E2C39] whitespace-nowrap shrink-0"
              >
                {noLabel}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
