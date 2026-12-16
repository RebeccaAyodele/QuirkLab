import type { Specimen, Verdict } from '../../../shared/exception';
import { SpecimenGlyph } from './SpecimenGlyph';

type SpecimenTokenProps = {
  specimen: Specimen;
  verdict?: Verdict | undefined;
  isActive?: boolean;
  highlightHint?: boolean;
  disabled?: boolean;
  onSelect: (specimen: Specimen) => void;
};

export const SpecimenToken = ({
  specimen,
  verdict,
  isActive = false,
  highlightHint = false,
  disabled = false,
  onSelect,
}: SpecimenTokenProps) => {
  const isTested = verdict !== undefined;
  const isAccepted = verdict === 'accepted';

  const statusLabel = isTested
    ? isAccepted
      ? 'accepted'
      : 'rejected'
    : 'untested';

  const showCaption =
    specimen.family === 'shapes' ||
    specimen.family === 'objects' ||
    specimen.family === 'symbols';

  const caption =
    specimen.family === 'shapes'
      ? specimen.label.split(',')[0] ?? specimen.label
      : specimen.family === 'objects' || specimen.family === 'symbols'
        ? specimen.label
        : null;

  return (
    <button
      type="button"
      onClick={() => onSelect(specimen)}
      disabled={disabled || isTested}
      aria-label={`${specimen.label} (${statusLabel})`}
      className={`group relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1.5 py-2 transition-[transform,box-shadow,opacity,background-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-deep ${
        isTested
          ? 'puzzle-piece-tested cursor-default'
          : 'puzzle-piece cursor-pointer'
      } ${isActive ? '!bg-sky-soft -translate-y-1 ring-2 ring-sky-deep' : ''} ${
        highlightHint && !isTested && !isActive
          ? 'ring-2 ring-butter-deep ring-offset-2 ring-offset-cream'
          : ''
      } ${disabled && !isTested ? 'cursor-wait opacity-75' : ''}`}
    >
      {/* Subtle engraved wooden-tile corner dot on untested pieces */}
      {!isTested && (
        <span
          aria-hidden="true"
          className="absolute top-1.5 left-2 h-1.5 w-1.5 rounded-full bg-paper-rule transition-colors group-hover:bg-sky-deep"
        />
      )}

      {/* Mini rubber-stamp sticker once tested */}
      {isTested && (
        <span
          aria-hidden="true"
          className={`absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-ink font-mono text-[10px] font-extrabold leading-none ${
            isAccepted ? 'bg-mint text-ink' : 'bg-coral text-paper'
          }`}
        >
          {isAccepted ? '✓' : '✕'}
        </span>
      )}

      <div className={isTested ? 'opacity-45' : ''}>
        <SpecimenGlyph specimen={specimen} size="md" />
      </div>

      {showCaption && caption && (
        <span className="max-w-full truncate text-[10px] font-semibold text-ink-muted">
          {caption}
        </span>
      )}
    </button>
  );
};
