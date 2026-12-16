import type { Specimen, Verdict } from '../../../shared/exception';
import { SpecimenGlyph } from './SpecimenGlyph';

type EvidenceChipProps = {
  specimen: Specimen;
  verdict: Verdict;
  isSeed?: boolean;
  animate?: boolean;
};

export const EvidenceChip = ({
  specimen,
  verdict,
  isSeed = false,
  animate = false,
}: EvidenceChipProps) => {
  const isAccepted = verdict === 'accepted';

  const surfaceClass = isSeed
    ? 'border-dashed border-ink/40 bg-cream text-ink'
    : isAccepted
      ? 'border-ink bg-mint-soft text-ink shadow-[0_2px_0_rgba(30,36,48,0.18)]'
      : 'border-ink bg-coral-soft text-ink shadow-[0_2px_0_rgba(30,36,48,0.18)]';

  return (
    <div
      title={
        isSeed ? `${specimen.label} (initial clue)` : `${specimen.label} (tested)`
      }
      className={`inline-flex items-center gap-1.5 rounded-xl border-[1.5px] px-2.5 py-1 ${surfaceClass} ${
        animate ? 'animate-chip-bounce' : ''
      }`}
    >
      <SpecimenGlyph specimen={specimen} size="sm" />
      {specimen.family === 'objects' && (
        <span className="text-xs font-semibold text-ink">{specimen.label}</span>
      )}
    </div>
  );
};
