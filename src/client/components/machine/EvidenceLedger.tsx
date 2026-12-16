import type { Specimen } from '../../../shared/exception';
import { EvidenceChip } from '../specimen/EvidenceChip';

type EvidenceLedgerProps = {
  seedAccepted: readonly Specimen[];
  seedRejected: readonly Specimen[];
  testedAccepted: readonly Specimen[];
  testedRejected: readonly Specimen[];
  latestTestedId: string | null;
  hint?: string;
  canShowHint?: boolean;
  hintRevealed?: boolean;
  onRevealHint?: () => void;
};

export const EvidenceLedger = ({
  seedAccepted,
  seedRejected,
  testedAccepted,
  testedRejected,
  latestTestedId,
  hint,
  canShowHint = false,
  hintRevealed = false,
  onRevealHint,
}: EvidenceLedgerProps) => {
  const hasPlayerTests =
    testedAccepted.length > 0 || testedRejected.length > 0;

  return (
    <section
      aria-label="Detective investigation notebook"
      className="detective-notebook relative overflow-hidden rounded-3xl"
    >
      {/* Notebook header */}
      <div className="flex items-center justify-between gap-2 border-b-2 border-paper-rule bg-paper-warm/70 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <svg
            aria-hidden="true"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0 text-ink"
          >
            <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
          </svg>
          <h2 className="font-display text-base font-extrabold text-ink">
            Clue Notebook
          </h2>
        </div>

        <div className="flex items-center gap-2.5 text-[11px] font-semibold text-ink-muted">
          {canShowHint && !hintRevealed && onRevealHint ? (
            <button
              type="button"
              onClick={onRevealHint}
              className="cursor-pointer rounded-full border-2 border-ink bg-butter px-2.5 py-0.5 font-display text-xs font-extrabold text-ink transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-deep"
            >
              Show Hint
            </button>
          ) : (
            <>
              <span className="inline-flex items-center gap-1">
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 rounded border border-dashed border-ink/50 bg-cream"
                />
                Starting Clues
              </span>
              {hasPlayerTests && (
                <span className="inline-flex items-center gap-1">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-2.5 rounded border border-ink bg-mint-soft"
                  />
                  Your Tests
                </span>
              )}
            </>
          )}
        </div>
      </div>

      {hintRevealed && hint && (
        <div className="border-b-2 border-paper-rule bg-butter/45 px-4 py-2.5 text-xs font-semibold text-ink">
          <span className="font-display font-extrabold">Hint:</span> {hint}
        </div>
      )}

      {/* Two spacious full-width horizontal shelves */}
      <div className="divide-y-2 divide-paper-rule">
        {/* Accepted shelf */}
        <div className="flex flex-col gap-2.5 px-4 py-3.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-soft px-3 py-0.5 font-display text-xs font-extrabold text-mint-ink">
              <span aria-hidden="true">✓</span>
              Accepted
            </span>
            <span className="font-mono text-xs font-bold tabular-nums text-ink-muted">
              {seedAccepted.length + testedAccepted.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {seedAccepted.map((specimen) => (
              <EvidenceChip
                key={specimen.id}
                specimen={specimen}
                verdict="accepted"
                isSeed
              />
            ))}

            {testedAccepted.length > 0 && (
              <span
                aria-hidden="true"
                className="mx-0.5 h-6 w-[1.5px] rounded-full bg-paper-rule"
              />
            )}

            {testedAccepted.map((specimen) => (
              <EvidenceChip
                key={specimen.id}
                specimen={specimen}
                verdict="accepted"
                animate={specimen.id === latestTestedId}
              />
            ))}
          </div>
        </div>

        {/* Rejected shelf */}
        <div className="flex flex-col gap-2.5 px-4 py-3.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-coral-soft px-3 py-0.5 font-display text-xs font-extrabold text-coral-ink">
              <span aria-hidden="true">✕</span>
              Rejected
            </span>
            <span className="font-mono text-xs font-bold tabular-nums text-ink-muted">
              {seedRejected.length + testedRejected.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {seedRejected.map((specimen) => (
              <EvidenceChip
                key={specimen.id}
                specimen={specimen}
                verdict="rejected"
                isSeed
              />
            ))}

            {testedRejected.length > 0 && (
              <span
                aria-hidden="true"
                className="mx-0.5 h-6 w-[1.5px] rounded-full bg-paper-rule"
              />
            )}

            {testedRejected.map((specimen) => (
              <EvidenceChip
                key={specimen.id}
                specimen={specimen}
                verdict="rejected"
                animate={specimen.id === latestTestedId}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
