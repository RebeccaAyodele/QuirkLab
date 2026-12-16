import type { Specimen, Verdict } from '../../../shared/exception';
import { SpecimenGlyph } from '../specimen/SpecimenGlyph';
import { ContraptionFace } from './ContraptionFace';
import { VerdictLamp } from './VerdictLamp';
import { VerdictStamp } from './VerdictStamp';

export type ChamberPhase = 'idle' | 'testing' | 'verdict';

type TestingChamberProps = {
  phase: ChamberPhase;
  specimen: Specimen | null;
  verdict: Verdict | null;
  briefing: string;
};

export const TestingChamber = ({
  phase,
  specimen,
  verdict,
  briefing,
}: TestingChamberProps) => {
  const isTesting = phase === 'testing';
  const showVerdict = phase === 'verdict' && verdict !== null;

  const windowTintClass = showVerdict
    ? verdict === 'accepted'
      ? '!bg-mint-soft'
      : '!bg-coral-soft'
    : '';

  return (
    <section
      aria-label="Puzzle contraption testing chamber"
      aria-live="polite"
      className="relative px-1.5 pt-3.5"
    >
      {/* Quirky bobbing antenna knob */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center"
      >
        <span
          className={`animate-antenna-bob h-3.5 w-3.5 rounded-full border-2 border-ink ${
            showVerdict
              ? verdict === 'accepted'
                ? 'bg-mint'
                : 'bg-coral'
              : 'bg-sky'
          }`}
        />
        <span className="h-1.5 w-1 bg-ink" />
      </div>

      {/* Playful mechanical side knobs / ears */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-14 left-0 h-7 w-2.5 rounded-l-lg border-2 border-r-0 border-ink bg-sky"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-14 right-0 h-7 w-2.5 rounded-r-lg border-2 border-l-0 border-ink bg-sky"
      />

      {/* Rounded butter-yellow contraption body */}
      <div
        className={`toy-machine relative rounded-[26px] px-3 pt-2 pb-3 ${
          isTesting ? 'animate-toy-wiggle' : ''
        }`}
      >
        {/* Expressive contraption face */}
        <div className="mb-1.5">
          <ContraptionFace phase={phase} verdict={verdict} />
        </div>

        {/* Main faceplate row: Accept dome — Specimen window — Reject dome */}
        <div className="flex items-center gap-2.5">
          <VerdictLamp
            kind="accepted"
            lit={showVerdict && verdict === 'accepted'}
            pulsing={isTesting}
          />

          <div
            className={`toy-window relative flex min-h-[86px] flex-1 flex-col items-center justify-center overflow-hidden rounded-2xl px-2.5 py-2 text-center transition-colors duration-200 ${windowTintClass}`}
          >
            {phase === 'idle' || specimen === null ? (
              <div className="flex flex-col items-center gap-0.5">
                <span className="font-display text-sm font-extrabold text-ink">
                  Find the secret rule
                </span>
                <p className="max-w-[215px] text-[11px] font-medium leading-snug text-ink-muted">
                  See what Accepted pieces share. Test below, then tap{' '}
                  <strong className="text-ink">Prove It</strong>.
                </p>
                <span className="sr-only">{briefing}</span>
              </div>
            ) : (
              <div
                key={`${specimen.id}-${phase}`}
                className="animate-piece-pop flex flex-col items-center gap-1.5"
              >
                <SpecimenGlyph specimen={specimen} size="lg" />

                {isTesting ? (
                  <span className="rounded-full bg-sky-soft px-2.5 py-0.5 font-mono text-[10px] font-bold text-ink">
                    Checking…
                  </span>
                ) : (
                  verdict !== null && <VerdictStamp verdict={verdict} />
                )}
              </div>
            )}
          </div>

          <VerdictLamp
            kind="rejected"
            lit={showVerdict && verdict === 'rejected'}
            pulsing={isTesting}
          />
        </div>
      </div>
    </section>
  );
};
