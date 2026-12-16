import type { Verdict } from '../../../shared/exception';

type VerdictLampProps = {
  kind: Verdict;
  lit: boolean;
  pulsing?: boolean;
};

export const VerdictLamp = ({
  kind,
  lit,
  pulsing = false,
}: VerdictLampProps) => {
  const isAccept = kind === 'accepted';
  const label = isAccept ? 'Yes' : 'No';

  const domeClass = lit
    ? isAccept
      ? 'bg-mint'
      : 'bg-coral'
    : pulsing
      ? 'bg-sky'
      : 'bg-paper-warm';

  return (
    <div className="flex flex-col items-center gap-1" aria-hidden="true">
      <div
        className={`relative flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink transition-colors duration-150 ${domeClass} ${
          lit ? 'shadow-[0_3px_0_#1e2430]' : 'shadow-[inset_0_3px_0_rgba(30,36,48,0.12)]'
        }`}
      >
        {/* Toy specular gloss dot */}
        <span className="absolute top-1.5 left-2 h-2 w-2 rounded-full bg-white/75" />
        {lit && (
          <span
            className={`font-mono text-xs font-extrabold leading-none ${
              isAccept ? 'text-ink' : 'text-paper'
            }`}
          >
            {isAccept ? '✓' : '✕'}
          </span>
        )}
      </div>
      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink">
        {label}
      </span>
    </div>
  );
};
