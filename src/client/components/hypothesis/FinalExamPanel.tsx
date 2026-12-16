import { useState } from 'react';
import type {
  ExamAnswer,
  ExamSubmissionResult,
  Specimen,
  Verdict,
} from '../../../shared/exception';
import { SpecimenGlyph } from '../specimen/SpecimenGlyph';

type FinalExamPanelProps = {
  examSpecimens: readonly Specimen[];
  attemptNumber: number;
  maxAttempts: number;
  submitting: boolean;
  lastMissedResult: ExamSubmissionResult | null;
  error: string | null;
  onSubmitAnswers: (answers: ExamAnswer[]) => void;
  onRetryExam: () => void;
  onReturnToTest: () => void;
};

export const FinalExamPanel = ({
  examSpecimens,
  attemptNumber,
  maxAttempts,
  submitting,
  lastMissedResult,
  error,
  onSubmitAnswers,
  onRetryExam,
  onReturnToTest,
}: FinalExamPanelProps) => {
  const [answers, setAnswers] = useState<ExamAnswer[]>([]);

  const currentIndex = answers.length;
  const currentSpecimen = examSpecimens[currentIndex];
  const remainingAttempts = Math.max(0, maxAttempts - attemptNumber);

  const handlePredict = (prediction: Verdict) => {
    if (!currentSpecimen || submitting) return;

    const nextAnswers: ExamAnswer[] = [
      ...answers,
      { specimenId: currentSpecimen.id, prediction },
    ];

    if (nextAnswers.length === examSpecimens.length) {
      setAnswers([]);
      onSubmitAnswers(nextAnswers);
    } else {
      setAnswers(nextAnswers);
    }
  };

  if (lastMissedResult && !lastMissedResult.passed) {
    const firstMiss = lastMissedResult.results.find((item) => !item.correct);
    const missedSpecimen = firstMiss
      ? examSpecimens.find((s) => s.id === firstMiss.specimenId)
      : undefined;

    return (
      <section
        aria-label="Final Exam feedback"
        className="detective-notebook flex flex-col gap-3 rounded-2xl p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-coral-ink">
              Not quite · {lastMissedResult.correctCount}/
              {lastMissedResult.totalCount} right
            </span>
            <h2 className="font-display text-lg font-extrabold text-ink">
              Not quite!
            </h2>
          </div>
          <span className="rounded-full border-2 border-ink bg-butter px-2.5 py-0.5 font-mono text-[10px] font-bold text-ink">
            {remainingAttempts} {remainingAttempts === 1 ? 'try' : 'tries'} left
          </span>
        </div>

        {firstMiss && missedSpecimen && (
          <div className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-cream px-3.5 py-2.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-paper">
              <SpecimenGlyph specimen={missedSpecimen} size="md" />
            </div>
            <p className="text-xs font-semibold leading-snug text-ink">
              You guessed{' '}
              <span className="uppercase">{firstMiss.prediction}</span>, but it
              was{' '}
              <span
                className={
                  firstMiss.actual === 'accepted'
                    ? 'font-extrabold uppercase text-mint-ink'
                    : 'font-extrabold uppercase text-coral-ink'
                }
              >
                {firstMiss.actual}
              </span>
              .
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 pt-0.5">
          <button
            type="button"
            onClick={onReturnToTest}
            className="toy-button cursor-pointer rounded-xl bg-sky px-3 py-2.5 font-display text-xs font-extrabold text-ink transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-deep"
          >
            Test More Pieces
          </button>
          <button
            type="button"
            onClick={() => {
              setAnswers([]);
              onRetryExam();
            }}
            className="toy-button cursor-pointer rounded-xl bg-butter px-3 py-2.5 font-display text-xs font-extrabold text-ink transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-deep"
          >
            Try Final Exam Again
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Prove It Final Exam"
      className="detective-notebook flex flex-col gap-3 rounded-2xl p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted">
            Final Exam · Attempt {attemptNumber} of {maxAttempts}
          </span>
          <h2 className="font-display text-lg font-extrabold text-ink">
            Predict all {examSpecimens.length} to win
          </h2>
        </div>

        <div
          aria-label={`Question ${Math.min(currentIndex + 1, examSpecimens.length)} of ${examSpecimens.length}`}
          className="flex items-center gap-1.5"
        >
          {examSpecimens.map((specimen, idx) => (
            <span
              key={specimen.id}
              className={`h-2.5 w-2.5 rounded-full border-[1.5px] border-ink transition-colors ${
                idx < currentIndex
                  ? 'bg-sky'
                  : idx === currentIndex
                    ? 'bg-butter'
                    : 'bg-paper-warm'
              }`}
            />
          ))}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border-2 border-ink bg-coral-soft px-3 py-2 text-xs font-semibold text-coral-ink"
        >
          {error}
        </div>
      )}

      {submitting || !currentSpecimen ? (
        <div className="flex min-h-[116px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-ink bg-cream p-4 text-center">
          <span className="animate-antenna-bob h-3.5 w-3.5 rounded-full border-2 border-ink bg-sky" />
          <span className="font-display text-sm font-bold text-ink">
            Checking your predictions…
          </span>
        </div>
      ) : (
        <>
          <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-ink bg-cream px-4 py-4 text-center">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted">
              Mystery Piece {currentIndex + 1} of {examSpecimens.length}
            </span>
            <div
              key={currentSpecimen.id}
              className="animate-piece-pop flex h-14 items-center justify-center"
            >
              <SpecimenGlyph specimen={currentSpecimen} size="lg" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handlePredict('accepted')}
              className="toy-button cursor-pointer rounded-xl bg-mint px-4 py-2.5 font-display text-sm font-extrabold uppercase tracking-wide text-ink transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-deep"
            >
              ✓ Accept
            </button>
            <button
              type="button"
              onClick={() => handlePredict('rejected')}
              className="toy-button cursor-pointer rounded-xl bg-coral px-4 py-2.5 font-display text-sm font-extrabold uppercase tracking-wide text-paper transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-deep"
            >
              ✕ Reject
            </button>
          </div>
        </>
      )}
    </section>
  );
};
