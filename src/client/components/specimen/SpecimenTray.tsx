import type {
  Specimen,
  SpecimenFamily,
  Verdict,
} from '../../../shared/exception';
import { FAMILY_META } from '../../data/families';
import { SpecimenToken } from './SpecimenToken';

type SpecimenTrayProps = {
  family: SpecimenFamily;
  specimens: readonly Specimen[];
  verdictsById: Readonly<Record<string, Verdict>>;
  activeSpecimenId: string | null;
  isBusy: boolean;
  onSelectSpecimen: (specimen: Specimen) => void;
};

export const SpecimenTray = ({
  family,
  specimens,
  verdictsById,
  activeSpecimenId,
  isBusy,
  onSelectSpecimen,
}: SpecimenTrayProps) => {
  const meta = FAMILY_META[family];
  const testedCount = specimens.filter(
    (s) => verdictsById[s.id] !== undefined
  ).length;
  const remaining = specimens.length - testedCount;
  const isFirstTap = testedCount === 0 && !isBusy;

  return (
    <section
      aria-label={`${meta.label} specimen tray`}
      className="flex flex-col gap-2"
    >
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="flex h-5 w-5 items-center justify-center rounded-md border-[1.5px] border-ink bg-sky text-[11px] font-extrabold text-ink"
          >
            {meta.icon}
          </span>
          <span className="font-display text-xs font-bold text-ink">
            {isFirstTap ? 'Tap any piece to test it' : meta.label}
          </span>
        </div>
        <span className="font-mono text-[11px] font-semibold tabular-nums text-ink-muted">
          {remaining} of {specimens.length} left
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2 pb-1">
        {specimens.map((specimen, index) => (
          <SpecimenToken
            key={specimen.id}
            specimen={specimen}
            verdict={verdictsById[specimen.id]}
            isActive={activeSpecimenId === specimen.id}
            highlightHint={isFirstTap && index === 0}
            disabled={isBusy}
            onSelect={onSelectSpecimen}
          />
        ))}
      </div>
    </section>
  );
};
