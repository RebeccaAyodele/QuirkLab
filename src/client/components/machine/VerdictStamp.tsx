import type { Verdict } from '../../../shared/exception';

type VerdictStampProps = {
  verdict: Verdict;
};

export const VerdictStamp = ({ verdict }: VerdictStampProps) => {
  const isAccepted = verdict === 'accepted';

  return (
    <span
      className={`animate-stamp-pop inline-flex items-center gap-1.5 rounded-xl border-2 border-ink px-3.5 py-1 font-display text-xs font-extrabold uppercase tracking-[0.14em] shadow-[0_3px_0_#1e2430] ${
        isAccepted ? 'bg-mint text-ink' : 'bg-coral text-paper'
      }`}
    >
      <span aria-hidden="true">{isAccepted ? '✓' : '✕'}</span>
      <span>{isAccepted ? 'Accepted' : 'Rejected'}</span>
    </span>
  );
};
