import { Pause, PenLine, Play, Sparkles, Volume2, VolumeX } from 'lucide-react';

interface AudioControlsBarProps {
  recipientName: string;
  senderName: string;
  songPlaying: boolean;
  muted: boolean;
  volume: number;
  pausedAnimations: boolean;
  showSongToggle: boolean;
  onToggleSong: () => void;
  onToggleMute: () => void;
  onVolumeChange: (next: number) => void;
  onToggleAnimations: () => void;
  onOpenPersonalize: () => void;
}

export function AudioControlsBar({
  recipientName,
  senderName,
  songPlaying,
  muted,
  volume,
  pausedAnimations,
  showSongToggle,
  onToggleSong,
  onToggleMute,
  onVolumeChange,
  onToggleAnimations,
  onOpenPersonalize,
}: AudioControlsBarProps) {
  return (
    <header className="relative z-20 mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2.5 px-4 pt-4 sm:gap-3 sm:px-8 sm:pt-5">
      <span className="font-display text-sm font-semibold tracking-tight text-[#4E1228] whitespace-nowrap shrink-0">
        {recipientName} × {senderName}
      </span>

      <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
        {showSongToggle ? (
          <button
            type="button"
            onClick={onToggleSong}
            aria-label={songPlaying ? 'Pause music' : 'Play music'}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-[#E5C5CF] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#361322] transition-colors hover:bg-[#FBE7EF] sm:min-h-[38px] sm:gap-1.5 sm:px-3 sm:text-xs whitespace-nowrap"
          >
            {songPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5 text-[#C81E4A]" aria-hidden="true" />
                <span>Pause</span>
                <span className="hidden sm:inline">Song</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 text-[#C81E4A]" aria-hidden="true" />
                <span>Play</span>
                <span className="hidden sm:inline">Song</span>
              </>
            )}
          </button>
        ) : null}

        <div className="flex items-center gap-1.5 rounded-lg border border-[#E5C5CF] bg-white px-2 py-1 sm:gap-2 sm:px-2.5">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="inline-flex min-h-[26px] cursor-pointer items-center gap-1 text-[11px] font-medium text-[#4E2C39] hover:text-[#C81E4A] sm:min-h-[28px] sm:text-xs whitespace-nowrap"
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5 text-[#C81E4A]" aria-hidden="true" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-[#7C1D3D]" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{muted ? 'Muted' : 'Sound'}</span>
          </button>

          <label htmlFor="music-volume" className="sr-only">
            Music volume
          </label>
          <input
            id="music-volume"
            type="range"
            min={0}
            max={100}
            value={Math.round(volume * 100)}
            onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
            aria-label="Volume"
            className="h-1.5 w-12 cursor-pointer accent-[#C81E4A] sm:w-20"
          />
        </div>

        <button
          type="button"
          onClick={onToggleAnimations}
          aria-pressed={pausedAnimations}
          aria-label={pausedAnimations ? 'Resume Motion' : 'Pause Motion'}
          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-[#E5C5CF] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#4E2C39] transition-colors hover:bg-[#FBE7EF] sm:min-h-[38px] sm:gap-1.5 sm:px-3 sm:text-xs whitespace-nowrap"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#7C1D3D]" aria-hidden="true" />
          <span className="sm:hidden">{pausedAnimations ? 'Resume' : 'Calm'}</span>
          <span className="hidden sm:inline">{pausedAnimations ? 'Resume Motion' : 'Pause Motion'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenPersonalize}
          aria-label="Personalize"
          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5C5CF] bg-white px-2.5 py-1.5 text-xs font-medium text-[#4E2C39] transition-colors hover:bg-[#FBE7EF] sm:min-h-[38px] sm:px-3 whitespace-nowrap"
        >
          <PenLine className="h-3.5 w-3.5 text-[#7C1D3D]" aria-hidden="true" />
          <span className="hidden sm:inline">Personalize</span>
        </button>
      </div>
    </header>
  );
}
