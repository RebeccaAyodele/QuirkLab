import type { SpecimenFamily } from '../../../shared/exception';
import { FAMILY_META } from '../../data/families';

type MachineHeaderProps = {
  challengeId: string;
  family: SpecimenFamily;
  clueCount: number;
  showCluesButton: boolean;
  muted: boolean;
  onOpenClues: () => void;
  onToggleMute: () => void;
  onOpenHelp: () => void;
};

export const MachineHeader = ({
  challengeId,
  family,
  clueCount,
  showCluesButton,
  muted,
  onOpenClues,
  onToggleMute,
  onOpenHelp,
}: MachineHeaderProps) => {
  const familyMeta = FAMILY_META[family];

  return (
    <header className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <h1 className="truncate font-display text-[23px] font-extrabold leading-none tracking-tight text-ink">
          QuirkLab
        </h1>
        <span
          title={`${familyMeta.label} · ${challengeId}`}
          className="shrink-0 rounded-lg border-2 border-ink bg-sky px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink"
        >
          {challengeId}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {showCluesButton && (
          <button
            type="button"
            onClick={onOpenClues}
            aria-label={`Open Clue Notebook (${clueCount} clues)`}
            className="toy-button flex cursor-pointer items-center gap-1.5 rounded-full bg-paper px-2.5 py-1 font-display text-xs font-extrabold text-ink transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-deep"
          >
            <svg
              aria-hidden="true"
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
            </svg>
            <span>Clues</span>
            <span className="rounded-full bg-butter px-1.5 font-mono text-[10px] font-extrabold tabular-nums text-ink">
              {clueCount}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          aria-pressed={muted}
          className="toy-button flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-paper text-ink transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-deep"
        >
          {muted ? (
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <line x1="23" y1="9" x2="17" y2="15" />
              <line x1="17" y1="9" x2="23" y2="15" />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenHelp}
          aria-label="How it works"
          className="toy-button flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-paper font-display text-xs font-extrabold text-ink transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-deep"
        >
          ?
        </button>
      </div>
    </header>
  );
};
