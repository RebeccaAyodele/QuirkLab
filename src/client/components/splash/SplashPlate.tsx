import type { SpecimenFamily } from '../../../shared/exception';
import { FAMILY_META } from '../../data/families';

type SplashPlateProps = {
  challengeId: string;
  family: SpecimenFamily;
};

export const SplashPlate = ({ challengeId, family }: SplashPlateProps) => {
  const familyMeta = FAMILY_META[family];

  return (
    <header className="flex items-start justify-between gap-3">
      <div className="flex flex-col gap-0.5">
        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
          Daily Puzzle · {familyMeta.shortLabel}
        </span>
        <h1 className="font-display text-[28px] font-extrabold leading-none tracking-tight text-ink">
          QuirkLab
        </h1>
      </div>

      <span className="rounded-xl border-2 border-ink bg-sky px-2.5 py-1 font-mono text-xs font-bold text-ink shadow-[0_2px_0_#1e2430]">
        {challengeId}
      </span>
    </header>
  );
};
