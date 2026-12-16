import { useState } from 'react';
import type { ShapeSpecimen } from '../../../shared/exception';
import {
  playAccepted,
  playMachineWhir,
  playRejected,
  playTileTap,
  playVictory,
} from '../../audio/toySounds';
import { ContraptionFace } from '../machine/ContraptionFace';
import { VerdictStamp } from '../machine/VerdictStamp';
import { SpecimenGlyph } from '../specimen/SpecimenGlyph';

type InteractiveTutorialProps = {
  muted: boolean;
  onComplete: () => void;
};

type TutorialStep = 'tap_piece' | 'testing' | 'guess_next' | 'done';

const SEED_SQUARE: ShapeSpecimen = {
  id: 'tut-sq',
  family: 'shapes',
  sides: 4,
  pattern: 'solid',
  label: 'Square',
};

const SEED_TRIANGLE: ShapeSpecimen = {
  id: 'tut-tri',
  family: 'shapes',
  sides: 3,
  pattern: 'solid',
  label: 'Triangle',
};

const TEST_HEXAGON: ShapeSpecimen = {
  id: 'tut-hex',
  family: 'shapes',
  sides: 6,
  pattern: 'striped',
  label: 'Hexagon',
};

const GUESS_PENTAGON: ShapeSpecimen = {
  id: 'tut-pent',
  family: 'shapes',
  sides: 5,
  pattern: 'dotted',
  label: 'Pentagon',
};

export const InteractiveTutorial = ({
  muted,
  onComplete,
}: InteractiveTutorialProps) => {
  const [step, setStep] = useState<TutorialStep>('tap_piece');
  const [guessedCorrectly, setGuessedCorrectly] = useState<boolean | null>(
    null
  );

  const handleTapHexagon = () => {
    if (step !== 'tap_piece') return;
    playTileTap(muted);
    playMachineWhir(muted);
    setStep('testing');

    window.setTimeout(() => {
      playAccepted(muted);
      setStep('guess_next');
    }, 420);
  };

  const handleGuess = (prediction: 'accepted' | 'rejected') => {
    if (step !== 'guess_next') return;
    const isCorrect = prediction === 'rejected';
    setGuessedCorrectly(isCorrect);
    if (isCorrect) {
      playVictory(muted);
    } else {
      playRejected(muted);
    }
    setStep('done');
  };

  const chamberPhase =
    step === 'testing'
      ? 'testing'
      : step === 'guess_next'
        ? 'verdict'
        : step === 'done'
          ? 'verdict'
          : 'idle';

  const chamberVerdict =
    step === 'guess_next' ? 'accepted' : step === 'done' ? 'rejected' : null;

  return (
    <div className="tabletop-bg flex min-h-screen w-full items-center justify-center px-3.5 py-4">
      <main className="flex w-full max-w-[410px] flex-col gap-3">
        {/* Compact tutorial header */}
        <header className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-full border-2 border-ink bg-butter px-2.5 py-0.5 font-display text-xs font-extrabold text-ink">
              Quick Practice
            </span>
            <span className="font-mono text-[11px] font-semibold text-ink-muted">
              Doesn’t count toward score
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              playTileTap(muted);
              onComplete();
            }}
            className="cursor-pointer font-mono text-xs font-bold text-ink-muted underline underline-offset-2 hover:text-ink"
          >
            Skip
          </button>
        </header>

        {/* Mini contraption */}
        <div className="relative px-1 pt-3.5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center"
          >
            <span
              className={`animate-antenna-bob h-3.5 w-3.5 rounded-full border-2 border-ink ${
                chamberVerdict === 'accepted'
                  ? 'bg-mint'
                  : chamberVerdict === 'rejected'
                    ? 'bg-coral'
                    : 'bg-sky'
              }`}
            />
            <span className="h-1.5 w-1 bg-ink" />
          </div>

          <div
            className={`toy-machine rounded-[26px] px-3.5 pt-2 pb-3 ${
              step === 'testing' ? 'animate-toy-wiggle' : ''
            }`}
          >
            <div className="mb-1.5">
              <ContraptionFace phase={chamberPhase} verdict={chamberVerdict} />
            </div>

            <div
              className={`toy-window flex min-h-[84px] flex-col items-center justify-center rounded-2xl px-3 py-2 text-center ${
                step === 'guess_next'
                  ? '!bg-mint-soft'
                  : step === 'done'
                    ? '!bg-coral-soft'
                    : ''
              }`}
            >
              {step === 'tap_piece' && (
                <p className="text-xs font-semibold leading-snug text-ink">
                  This contraption has a <strong className="font-extrabold">secret rule</strong>.
                  Look at the 2 clues below, then test the highlighted piece!
                </p>
              )}

              {step === 'testing' && (
                <div className="animate-piece-pop flex flex-col items-center gap-1">
                  <SpecimenGlyph specimen={TEST_HEXAGON} size="md" />
                  <span className="rounded-full bg-sky-soft px-2.5 py-0.5 font-mono text-[10px] font-bold text-ink">
                    Checking…
                  </span>
                </div>
              )}

              {step === 'guess_next' && (
                <div className="animate-piece-pop flex flex-col items-center gap-1">
                  <SpecimenGlyph specimen={TEST_HEXAGON} size="md" />
                  <VerdictStamp verdict="accepted" />
                </div>
              )}

              {step === 'done' && (
                <div className="animate-piece-pop flex flex-col items-center gap-1">
                  <SpecimenGlyph specimen={GUESS_PENTAGON} size="md" />
                  <VerdictStamp verdict="rejected" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Starting clues strip */}
        <div className="detective-notebook flex items-center justify-around gap-2 rounded-2xl px-3 py-2.5">
          <div className="flex items-center gap-2">
            <SpecimenGlyph specimen={SEED_SQUARE} size="sm" />
            <div className="flex flex-col leading-tight">
              <span className="font-display text-xs font-extrabold text-mint-ink">
                ✓ Accepted
              </span>
              <span className="text-[11px] font-semibold text-ink-muted">
                Square (4)
              </span>
            </div>
          </div>

          <span aria-hidden="true" className="h-7 w-px bg-paper-rule" />

          <div className="flex items-center gap-2">
            <SpecimenGlyph specimen={SEED_TRIANGLE} size="sm" />
            <div className="flex flex-col leading-tight">
              <span className="font-display text-xs font-extrabold text-coral-ink">
                ✕ Rejected
              </span>
              <span className="text-[11px] font-semibold text-ink-muted">
                Triangle (3)
              </span>
            </div>
          </div>
        </div>

        {/* Step-specific action card */}
        {step === 'tap_piece' && (
          <div className="detective-notebook flex flex-col items-center gap-3 rounded-2xl p-4 text-center">
            <p className="text-sm font-bold text-ink">
              Step 1: Tap the <span className="text-sky-deep">Hexagon</span> to
              test it!
            </p>
            <button
              type="button"
              onClick={handleTapHexagon}
              className="puzzle-piece flex cursor-pointer flex-col items-center gap-1 rounded-2xl px-6 py-3 ring-4 ring-butter/90 transition-transform"
            >
              <SpecimenGlyph specimen={TEST_HEXAGON} size="md" />
              <span className="font-display text-xs font-extrabold text-ink">
                Hexagon (6 sides)
              </span>
            </button>
          </div>
        )}

        {step === 'guess_next' && (
          <div className="detective-notebook flex flex-col items-center gap-3 rounded-2xl p-4 text-center">
            <p className="text-xs font-semibold leading-relaxed text-ink">
              <strong className="font-extrabold text-mint-ink">Accepted:</strong>{' '}
              Square (4) &amp; Hexagon (6).{' '}
              <strong className="font-extrabold text-coral-ink">Rejected:</strong>{' '}
              Triangle (3).
            </p>
            <p className="font-display text-sm font-extrabold text-ink">
              Step 2: Can you guess what happens to Pentagon (5 sides)?
            </p>

            <div className="flex items-center gap-2 rounded-2xl border-2 border-ink bg-cream px-4 py-2">
              <SpecimenGlyph specimen={GUESS_PENTAGON} size="md" />
              <span className="font-display text-sm font-bold text-ink">
                Pentagon (5 sides)
              </span>
            </div>

            <div className="grid w-full grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleGuess('accepted')}
                className="toy-button cursor-pointer rounded-xl bg-mint px-4 py-2.5 font-display text-sm font-extrabold uppercase text-ink"
              >
                ✓ Accept
              </button>
              <button
                type="button"
                onClick={() => handleGuess('rejected')}
                className="toy-button cursor-pointer rounded-xl bg-coral px-4 py-2.5 font-display text-sm font-extrabold uppercase text-paper"
              >
                ✕ Reject
              </button>
            </div>
          </div>
        )}

        {step === 'done' && (
          <div className="detective-notebook flex flex-col items-center gap-3 rounded-2xl p-4 text-center">
            <span
              className={`animate-stamp-pop rounded-xl border-2 border-ink px-3 py-1 font-display text-xs font-extrabold uppercase ${
                guessedCorrectly ? 'bg-mint text-ink' : 'bg-butter text-ink'
              }`}
            >
              {guessedCorrectly ? 'Good Job!' : 'Now You See It'}
            </span>
            <p className="text-xs font-semibold leading-relaxed text-ink">
              {guessedCorrectly
                ? 'Spot on! A Pentagon has 5 (odd) sides, so it was rejected. The practice rule was Even Number of Sides.'
                : 'A Pentagon has 5 (odd) sides, so it was rejected. The practice rule was Even Number of Sides.'}
            </p>
            <button
              type="button"
              onClick={() => {
                playTileTap(muted);
                onComplete();
              }}
              className="toy-button w-full cursor-pointer rounded-xl bg-sky px-4 py-3 font-display text-sm font-extrabold text-ink"
            >
              Start Today’s Puzzle →
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
