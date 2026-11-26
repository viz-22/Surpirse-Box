import { useCallback, useEffect, useRef, useState } from 'react';
import { Heart, RotateCcw } from 'lucide-react';
import { AudioControlsBar } from './components/AudioControlsBar';
import { CelebrationHero } from './components/CelebrationHero';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { FinalSurpriseSection } from './components/FinalSurpriseSection';
import { FloatingHearts } from './components/FloatingHearts';
import { GreetingCard } from './components/GreetingCard';
import { IntroUniverse } from './components/IntroUniverse';
import { LittleThingsGrid } from './components/LittleThingsGrid';
import { LoveMeterSection } from './components/LoveMeterSection';
import { PersonalizeModal } from './components/PersonalizeModal';
import { ProposalStage } from './components/ProposalStage';
import { SecretGiftSection } from './components/SecretGiftSection';
import { StarryUniverse } from './components/StarryUniverse';
import { TearStormOverlay } from './components/TearStormOverlay';
import { loveSongPlayer } from './utils/loveSongPlayer';
import {
  buildShareUrl,
  DEFAULT_PROPOSAL_CONFIG,
  getPleaMessage,
  isCryStormMilestone,
  parseShareParams,
  type ProposalConfig,
} from './utils/proposalLogic';
import { playCelebrationChord, playEnvelopeOpen } from './utils/soundEffects';

type AppStage = 'intro' | 'question' | 'accepted' | 'declined';

function getInitialConfig(): ProposalConfig {
  if (typeof window === 'undefined') return DEFAULT_PROPOSAL_CONFIG;
  const overrides = parseShareParams(window.location.search);
  return {
    ...DEFAULT_PROPOSAL_CONFIG,
    ...overrides,
  };
}

function getInitialStage(): AppStage {
  if (typeof window === 'undefined') return 'intro';
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') return 'accepted';
  if (params.get('stage') === 'question') return 'question';
  return 'intro';
}

function getInitialReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

const STORY_CHAPTERS = [
  { id: 'greeting-card', label: 'Love Letter' },
  { id: 'love-meter', label: 'Love Meter' },
  { id: 'little-things', label: '10 Things' },
  { id: 'our-universe', label: 'Our Universe' },
  { id: 'secret-gift', label: 'Secret Gift' },
  { id: 'final-surprise', label: 'Final Note' },
];

export default function App() {
  const [config, setConfig] = useState<ProposalConfig>(getInitialConfig);
  const [stage, setStage] = useState<AppStage>(getInitialStage);
  const [noCount, setNoCount] = useState(0);
  const [stormKey, setStormKey] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [dramaticPause, setDramaticPause] = useState(false);
  const [burstKey, setBurstKey] = useState(() => (getInitialStage() === 'accepted' ? 1 : 0));
  const [fireworks, setFireworks] = useState(() => getInitialStage() === 'accepted');
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [pausedAnimations, setPausedAnimations] = useState(getInitialReducedMotion);
  const [songPlaying, setSongPlaying] = useState(false);
  const [songBar, setSongBar] = useState(0);
  const [personalizeOpen, setPersonalizeOpen] = useState(false);

  const burstTimersRef = useRef<number[]>([]);
  const stormTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const yesTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.body.dataset.state = stage;
  }, [stage]);

  useEffect(() => {
    loveSongPlayer.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    loveSongPlayer.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    const unsubscribe = loveSongPlayer.onBarChange((bar) => {
      setSongBar(bar);
    });
    return () => {
      unsubscribe();
      loveSongPlayer.stop();
      burstTimersRef.current.forEach((id) => window.clearTimeout(id));
      if (stormTimerRef.current !== null) window.clearTimeout(stormTimerRef.current);
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
      if (yesTimerRef.current !== null) window.clearTimeout(yesTimerRef.current);
    };
  }, []);

  const triggerFireworks = useCallback((withFireworks = true) => {
    burstTimersRef.current.forEach((id) => window.clearTimeout(id));
    burstTimersRef.current = [];
    setFireworks(withFireworks);
    setBurstKey((prev) => prev + 1);
    if (withFireworks) {
      const t1 = window.setTimeout(() => setBurstKey((prev) => prev + 1), 520);
      const t2 = window.setTimeout(() => setBurstKey((prev) => prev + 1), 1100);
      burstTimersRef.current = [t1, t2];
    }
  }, []);

  const handleOpenSurprise = useCallback(() => {
    playEnvelopeOpen(muted, volume);
    loveSongPlayer.setMode('ambient');
    loveSongPlayer.start('ambient');
    setSongPlaying(true);
    setStage('question');
    triggerFireworks(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [muted, volume, triggerFireworks]);

  const handleNoAttempt = useCallback(() => {
    const nextCount = noCount + 1;
    setNoCount(nextCount);

    if (isCryStormMilestone(nextCount)) {
      if (stormTimerRef.current !== null) window.clearTimeout(stormTimerRef.current);
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);

      setStormKey((prev) => prev + 1);
      setShaking(true);

      shakeTimerRef.current = window.setTimeout(() => {
        setShaking(false);
      }, 550);

      stormTimerRef.current = window.setTimeout(() => {
        setStormKey(0);
      }, 2500);
    }
  }, [noCount]);

  const handleYesClick = useCallback(() => {
    if (dramaticPause) return;
    if (stormTimerRef.current !== null) window.clearTimeout(stormTimerRef.current);
    setStormKey(0);
    setShaking(false);
    setDramaticPause(true);

    if (yesTimerRef.current !== null) window.clearTimeout(yesTimerRef.current);
    yesTimerRef.current = window.setTimeout(() => {
      setDramaticPause(false);
      playCelebrationChord(muted, volume);
      loveSongPlayer.setMode('song');
      loveSongPlayer.start('song');
      setSongPlaying(true);
      setStage('accepted');
      triggerFireworks(true);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 240);
  }, [dramaticPause, muted, volume, triggerFireworks]);

  const handleConfirmRespectNo = useCallback(() => {
    if (stormTimerRef.current !== null) window.clearTimeout(stormTimerRef.current);
    setStormKey(0);
    setShaking(false);
    loveSongPlayer.stop();
    setSongPlaying(false);
    setStage('declined');
  }, []);

  const handleToggleSong = useCallback(() => {
    if (songPlaying) {
      loveSongPlayer.stop();
      setSongPlaying(false);
    } else {
      const targetMode = stage === 'accepted' ? 'song' : 'ambient';
      loveSongPlayer.setMode(targetMode);
      loveSongPlayer.start(targetMode);
      setSongPlaying(true);
    }
  }, [songPlaying, stage]);

  const handleReplay = useCallback(() => {
    burstTimersRef.current.forEach((id) => window.clearTimeout(id));
    burstTimersRef.current = [];
    if (stormTimerRef.current !== null) window.clearTimeout(stormTimerRef.current);
    if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    if (yesTimerRef.current !== null) window.clearTimeout(yesTimerRef.current);

    loveSongPlayer.stop();
    setSongPlaying(false);
    setNoCount(0);
    setStormKey(0);
    setShaking(false);
    setDramaticPause(false);
    setFireworks(false);
    setStage('intro');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleSaveConfig = useCallback((next: ProposalConfig) => {
    setConfig(next);
    if (typeof window !== 'undefined') {
      const nextUrl = buildShareUrl(window.location.origin, window.location.pathname, next);
      window.history.replaceState(null, '', nextUrl);
    }
  }, []);

  const handleScrollToLetter = useCallback(() => {
    const el = document.getElementById('greeting-card');
    el?.scrollIntoView({ behavior: pausedAnimations ? 'auto' : 'smooth', block: 'start' });
  }, [pausedAnimations]);

  const effectivePaused = pausedAnimations || dramaticPause;

  return (
    <div
      className={`relative flex min-h-screen flex-col justify-between overflow-x-hidden bg-gradient-to-b from-[#FFFBF8] via-[#FBE7EF]/45 to-[#EAE3F8]/45 text-[#361322] ${
        effectivePaused ? 'animations-paused' : ''
      }`}
    >
      <FloatingHearts
        intensity={stage === 'accepted' ? 'celebration' : 'ambient'}
        paused={effectivePaused}
      />
      <ConfettiCanvas burstKey={burstKey} fireworks={fireworks} paused={pausedAnimations} />
      <TearStormOverlay
        stormKey={stormKey}
        noCount={noCount}
        message={getPleaMessage(noCount, config.recipientName)}
      />

      <AudioControlsBar
        recipientName={config.recipientName}
        senderName={config.senderName}
        songPlaying={songPlaying}
        muted={muted}
        volume={volume}
        pausedAnimations={pausedAnimations}
        showSongToggle={stage !== 'declined'}
        onToggleSong={handleToggleSong}
        onToggleMute={() => setMuted((prev) => !prev)}
        onVolumeChange={(next) => setVolume(next)}
        onToggleAnimations={() => setPausedAnimations((prev) => !prev)}
        onOpenPersonalize={() => setPersonalizeOpen(true)}
      />

      <main
        data-state={stage}
        className="relative z-10 flex flex-1 flex-col justify-center px-4 py-6 sm:px-8 sm:py-10"
      >
        {stage === 'intro' ? (
          <IntroUniverse
            recipientName={config.recipientName}
            paused={effectivePaused}
            onOpenSurprise={handleOpenSurprise}
          />
        ) : null}

        {stage === 'question' ? (
          <ProposalStage
            config={config}
            noCount={noCount}
            muted={muted}
            volume={volume}
            paused={effectivePaused}
            shaking={shaking}
            onNoAttempt={handleNoAttempt}
            onYesClick={handleYesClick}
            onConfirmRespectNo={handleConfirmRespectNo}
          />
        ) : null}

        {stage === 'accepted' ? (
          <div className="mx-auto w-full max-w-5xl space-y-10 sm:space-y-14">
            <CelebrationHero
              recipientName={config.recipientName}
              senderName={config.senderName}
              paused={effectivePaused}
              onMoreFireworks={() => {
                playCelebrationChord(muted, volume);
                triggerFireworks(true);
              }}
              onScrollToLetter={handleScrollToLetter}
            />

            {/* Clean Chapter Quick-Jump Bar */}
            <nav
              aria-label="Love story chapters"
              className="flex flex-wrap items-center justify-center gap-2 border-y border-[#EAD4DC] py-3 sm:gap-5"
            >
              {STORY_CHAPTERS.map((chapter) => (
                <a
                  key={chapter.id}
                  href={`#${chapter.id}`}
                  className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#5C3646] transition-colors hover:bg-[#FBE7EF] hover:text-[#C81E4A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C81E4A] whitespace-nowrap"
                >
                  {chapter.label}
                </a>
              ))}
            </nav>

            <GreetingCard
              config={config}
              muted={muted}
              songPlaying={songPlaying}
              songBar={songBar}
              onToggleSong={handleToggleSong}
            />

            <LoveMeterSection
              muted={muted}
              volume={volume}
              onExplodeHearts={() => triggerFireworks(true)}
            />

            <LittleThingsGrid
              qualities={config.reasons}
              muted={muted}
              volume={volume}
            />

            <StarryUniverse
              muted={muted}
              volume={volume}
              paused={effectivePaused}
            />

            <SecretGiftSection
              muted={muted}
              volume={volume}
              paused={effectivePaused}
              onGiftSparkleBurst={() => triggerFireworks(true)}
            />

            <FinalSurpriseSection
              recipientName={config.recipientName}
              senderName={config.senderName}
              muted={muted}
              volume={volume}
              paused={effectivePaused}
              onHugBurst={() => triggerFireworks(true)}
              onReplay={handleReplay}
            />
          </div>
        ) : null}

        {stage === 'declined' ? (
          <section
            data-testid="declined-view"
            className="mx-auto max-w-lg rounded-3xl border border-[#EAD4DC] bg-[#FFFBF8] p-8 text-center shadow-[0_24px_60px_-28px_rgba(78,18,40,0.16)] sm:p-10"
          >
            <Heart className="mx-auto h-10 w-10 text-[#C81E4A]" aria-hidden="true" />
            <h1 className="font-display mt-4 text-3xl font-semibold text-[#361322]">
              Always with respect, {config.recipientName}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#5C3646]">
              Your comfort, choices, and happiness matter most to {config.senderName}. Whenever you
              want to smile or revisit this little universe, it’s right here for you.
            </p>
            <button
              type="button"
              onClick={() => {
                setNoCount(0);
                setStage('question');
              }}
              className="mt-7 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#C81E4A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#A6163B] whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Go Back to the Question</span>
            </button>
          </section>
        ) : null}
      </main>

      <footer className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 pb-6 text-xs text-[#7D5A67] sm:px-8">
        <span className="min-w-0 truncate">
          The Little Universe of Love <span aria-hidden="true">·</span> {config.recipientName} ×{' '}
          {config.senderName}
        </span>
        <span className="shrink-0 whitespace-nowrap">Made with genuine heart</span>
      </footer>

      <PersonalizeModal
        open={personalizeOpen}
        config={config}
        onClose={() => setPersonalizeOpen(false)}
        onSave={handleSaveConfig}
      />
    </div>
  );
}
