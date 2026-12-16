import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  CommunityStats,
  ExamAnswer,
  ExamSubmissionResult,
  PublicChallengeData,
  Specimen,
  SpecimenFamily,
  Verdict,
} from '../../../shared/exception';
import {
  fetchDailyChallenge,
  submitExam,
  submitExperiment,
} from '../../api/exceptionApi';
import {
  playAccepted,
  playMachineWhir,
  playRejected,
  playTileTap,
  playVictory,
} from '../../audio/toySounds';
import { HowItWorksSheet } from '../common/HowItWorksSheet';
import { InteractiveTutorial } from '../common/InteractiveTutorial';
import { FinalExamPanel } from '../hypothesis/FinalExamPanel';
import { GameResultCard } from '../hypothesis/GameResultCard';
import { SpecimenTray } from '../specimen/SpecimenTray';
import { EvidenceLedger } from './EvidenceLedger';
import { MachineHeader } from './MachineHeader';
import { TestingChamber, type ChamberPhase } from './TestingChamber';

const MIN_INSPECTION_MS = 340;
const REDUCED_MOTION_INSPECTION_MS = 50;
const TUTORIAL_STORAGE_KEY = 'quirklab_tutorial_done_v1';

type ScreenMode = 'experiment' | 'clues' | 'exam' | 'result';

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });

const hasCompletedTutorial = (): boolean => {
  try {
    return window.localStorage.getItem(TUTORIAL_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
};

const markTutorialCompleted = (): void => {
  try {
    window.localStorage.setItem(TUTORIAL_STORAGE_KEY, '1');
  } catch {
    // Ignore storage errors in restricted iframes
  }
};

export const Apparatus = () => {
  const [challenge, setChallenge] = useState<PublicChallengeData | null>(null);
  const [community, setCommunity] = useState<CommunityStats | null>(null);
  const [bonusFamily, setBonusFamily] = useState<SpecimenFamily | null>(null);
  const [loadingChallenge, setLoadingChallenge] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [experimentError, setExperimentError] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);

  const [showTutorial, setShowTutorial] = useState(false);
  const [screenMode, setScreenMode] = useState<ScreenMode>('experiment');

  const [chamberPhase, setChamberPhase] = useState<ChamberPhase>('idle');
  const [activeSpecimen, setActiveSpecimen] = useState<Specimen | null>(null);
  const [activeVerdict, setActiveVerdict] = useState<Verdict | null>(null);
  const [verdictsById, setVerdictsById] = useState<Record<string, Verdict>>({});
  const [testedOrder, setTestedOrder] = useState<Specimen[]>([]);
  const [latestTestedId, setLatestTestedId] = useState<string | null>(null);

  // Final Exam + streak state
  const [completedExamAttempts, setCompletedExamAttempts] = useState(0);
  const [submittingExam, setSubmittingExam] = useState(false);
  const [examError, setExamError] = useState<string | null>(null);
  const [lastMissedExam, setLastMissedExam] =
    useState<ExamSubmissionResult | null>(null);
  const [finalResult, setFinalResult] = useState<ExamSubmissionResult | null>(
    null
  );
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [hintRevealed, setHintRevealed] = useState(false);

  const [isHelpOpen, setIsHelpOpen] = useState(false);

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const fetchSession = async () => {
      try {
        const session = await fetchDailyChallenge(
          controller.signal,
          bonusFamily ?? undefined
        );
        if (!mountedRef.current) return;

        setChallenge(session.challenge);
        setCommunity(session.community);
        setVerdictsById(session.progress.verdictsById);

        const specimenById = new Map(
          session.challenge.specimens.map((s) => [s.id, s])
        );
        const restoredTested: Specimen[] = [];
        for (const id of session.progress.testedSpecimenIds) {
          const item = specimenById.get(id);
          if (item) restoredTested.push(item);
        }
        setTestedOrder(restoredTested);
        setCompletedExamAttempts(session.progress.completedExamAttempts);
        setFinalResult(session.progress.finalResult);
        setStreak(session.progress.streak);
        setBestStreak(session.progress.bestStreak);
        setChamberPhase('idle');
        setActiveSpecimen(null);
        setActiveVerdict(null);
        setLatestTestedId(null);
        setLastMissedExam(null);
        setExamError(null);
        setExperimentError(null);
        setHintRevealed(false);

        if (session.progress.finalResult !== null) {
          setScreenMode('result');
        } else {
          setScreenMode('experiment');
          const isBrandNewPlayer =
            bonusFamily === null &&
            restoredTested.length === 0 &&
            session.progress.streak === 0 &&
            !hasCompletedTutorial();
          if (isBrandNewPlayer) {
            setShowTutorial(true);
          }
        }

        setLoadError(null);
      } catch (error) {
        if (controller.signal.aborted || !mountedRef.current) return;
        const message =
          error instanceof Error
            ? error.message
            : 'Could not reach the server.';
        setLoadError(message);
      } finally {
        if (!controller.signal.aborted && mountedRef.current) {
          setLoadingChallenge(false);
        }
      }
    };

    void fetchSession();
    return () => controller.abort();
  }, [bonusFamily, reloadToken]);

  const handleCompleteTutorial = useCallback(() => {
    markTutorialCompleted();
    setShowTutorial(false);
  }, []);

  const handleSelectBonusFamily = useCallback(
    (family: SpecimenFamily) => {
      playTileTap(muted);
      setLoadingChallenge(true);
      setLoadError(null);
      setBonusFamily(family);
    },
    [muted]
  );

  const handleReturnToDaily = useCallback(() => {
    playTileTap(muted);
    setLoadingChallenge(true);
    setLoadError(null);
    setBonusFamily(null);
  }, [muted]);

  const handleRetryLoad = useCallback(() => {
    setLoadingChallenge(true);
    setLoadError(null);
    setReloadToken((count) => count + 1);
  }, []);

  const handleSelectSpecimen = useCallback(
    async (specimen: Specimen) => {
      if (
        !challenge ||
        chamberPhase === 'testing' ||
        verdictsById[specimen.id] !== undefined
      ) {
        return;
      }

      playTileTap(muted);
      playMachineWhir(muted);

      setExperimentError(null);
      setActiveSpecimen(specimen);
      setActiveVerdict(null);
      setChamberPhase('testing');

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const minDelay = prefersReducedMotion
        ? REDUCED_MOTION_INSPECTION_MS
        : MIN_INSPECTION_MS;

      try {
        const [result] = await Promise.all([
          submitExperiment({
            challengeId: challenge.id,
            specimenId: specimen.id,
          }),
          wait(minDelay),
        ]);

        if (!mountedRef.current) return;

        if (result.verdict === 'accepted') {
          playAccepted(muted);
        } else {
          playRejected(muted);
        }

        setActiveVerdict(result.verdict);
        setChamberPhase('verdict');
        setVerdictsById((prev) => ({
          ...prev,
          [result.specimenId]: result.verdict,
        }));
        setTestedOrder((prev) => [...prev, specimen]);
        setLatestTestedId(result.specimenId);
      } catch (error) {
        if (!mountedRef.current) return;
        const message =
          error instanceof Error
            ? error.message
            : 'Could not test that piece. Please try again.';
        setExperimentError(message);
        setChamberPhase('idle');
        setActiveSpecimen(null);
        setActiveVerdict(null);
      }
    },
    [challenge, chamberPhase, muted, verdictsById]
  );

  const handleSubmitExamAnswers = useCallback(
    async (answers: ExamAnswer[]) => {
      if (!challenge || submittingExam || finalResult !== null) return;

      playTileTap(muted);
      const attemptNumber = completedExamAttempts + 1;
      setSubmittingExam(true);
      setExamError(null);

      try {
        const result = await submitExam({
          challengeId: challenge.id,
          answers,
          attemptNumber,
        });

        if (!mountedRef.current) return;

        if (result.streak !== undefined) setStreak(result.streak);
        if (result.bestStreak !== undefined) setBestStreak(result.bestStreak);
        if (result.community !== undefined) setCommunity(result.community);

        setCompletedExamAttempts(attemptNumber);
        if (result.passed) {
          playVictory(muted);
          setFinalResult(result);
          setLastMissedExam(null);
          setScreenMode('result');
        } else if (attemptNumber >= challenge.maxExamAttempts) {
          playRejected(muted);
          setFinalResult(result);
          setLastMissedExam(null);
          setScreenMode('result');
        } else {
          playRejected(muted);
          setLastMissedExam(result);
        }
      } catch (error) {
        if (!mountedRef.current) return;
        setExamError(
          error instanceof Error
            ? error.message
            : 'Could not grade your Final Exam. Please try again.'
        );
      } finally {
        if (mountedRef.current) {
          setSubmittingExam(false);
        }
      }
    },
    [challenge, completedExamAttempts, finalResult, muted, submittingExam]
  );

  const testedAccepted = useMemo(
    () => testedOrder.filter((s) => verdictsById[s.id] === 'accepted'),
    [testedOrder, verdictsById]
  );

  const testedRejected = useMemo(
    () => testedOrder.filter((s) => verdictsById[s.id] === 'rejected'),
    [testedOrder, verdictsById]
  );

  if (loadingChallenge) {
    return (
      <div className="tabletop-bg flex min-h-screen w-full items-center justify-center px-4">
        <div className="toy-machine flex w-full max-w-[360px] flex-col items-center gap-3 rounded-[28px] p-6 text-center">
          <span className="animate-antenna-bob h-4 w-4 rounded-full border-2 border-ink bg-sky" />
          <h1 className="font-display text-xl font-extrabold text-ink">
            Loading QuirkLab…
          </h1>
          <p className="text-xs font-medium text-ink/75">
            Getting today’s puzzle ready.
          </p>
        </div>
      </div>
    );
  }

  if (loadError || !challenge) {
    return (
      <div className="tabletop-bg flex min-h-screen w-full items-center justify-center px-4">
        <div className="detective-notebook flex w-full max-w-[380px] flex-col items-center gap-3 rounded-3xl p-6 text-center">
          <span className="rounded-full border-2 border-ink bg-coral px-3 py-0.5 font-display text-xs font-extrabold uppercase text-paper">
            Offline
          </span>
          <h1 className="font-display text-xl font-extrabold text-ink">
            Couldn’t load today’s puzzle
          </h1>
          <p className="text-xs font-medium leading-relaxed text-ink-muted">
            {loadError ?? 'The server did not respond.'}
          </p>
          <button
            type="button"
            onClick={handleRetryLoad}
            className="toy-button mt-1 cursor-pointer rounded-xl bg-butter px-5 py-2.5 font-display text-sm font-extrabold text-ink"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (showTutorial) {
    return (
      <InteractiveTutorial muted={muted} onComplete={handleCompleteTutorial} />
    );
  }

  const gameEnded = finalResult !== null;
  const totalCluesCount =
    challenge.seeds.accepted.length +
    challenge.seeds.rejected.length +
    testedOrder.length;

  return (
    <div className="tabletop-bg flex min-h-screen w-full justify-center px-3.5 py-3.5 sm:py-5">
      <main className="flex w-full max-w-[430px] flex-col gap-3.5">
        <MachineHeader
          challengeId={challenge.id}
          family={challenge.family}
          clueCount={totalCluesCount}
          showCluesButton={screenMode === 'experiment'}
          muted={muted}
          onOpenClues={() => {
            playTileTap(muted);
            setScreenMode('clues');
          }}
          onToggleMute={() => setMuted((prev) => !prev)}
          onOpenHelp={() => setIsHelpOpen(true)}
        />

        {bonusFamily !== null && (
          <div className="flex items-center justify-between rounded-xl border-2 border-ink/25 bg-sky-soft px-3 py-1.5 text-xs font-semibold text-ink">
            <span>Bonus Practice Mode</span>
            <button
              type="button"
              onClick={handleReturnToDaily}
              className="cursor-pointer font-mono text-[11px] font-bold underline underline-offset-2 hover:text-sky-deep"
            >
              ← Today’s Daily
            </button>
          </div>
        )}

        {/* SCREEN 1: Play / Contraption + Pieces ONLY */}
        {screenMode === 'experiment' && (
          <>
            <TestingChamber
              phase={chamberPhase}
              specimen={activeSpecimen}
              verdict={activeVerdict}
              briefing={challenge.briefing}
            />

            {experimentError && (
              <div
                role="alert"
                className="flex items-center justify-between gap-2 rounded-xl border-2 border-ink bg-coral-soft px-3 py-2 text-xs font-semibold text-coral-ink"
              >
                <span>{experimentError}</span>
                <button
                  type="button"
                  onClick={() => setExperimentError(null)}
                  aria-label="Dismiss error"
                  className="cursor-pointer font-mono text-xs font-extrabold text-ink"
                >
                  ✕
                </button>
              </div>
            )}

            <SpecimenTray
              family={challenge.family}
              specimens={challenge.specimens}
              verdictsById={verdictsById}
              activeSpecimenId={
                chamberPhase === 'testing' ? (activeSpecimen?.id ?? null) : null
              }
              isBusy={chamberPhase === 'testing'}
              onSelectSpecimen={(specimen) => {
                void handleSelectSpecimen(specimen);
              }}
            />

            <button
              type="button"
              onClick={() => {
                playTileTap(muted);
                setScreenMode(gameEnded ? 'result' : 'exam');
              }}
              className="toy-button w-full cursor-pointer rounded-2xl bg-butter px-4 py-3 font-display text-sm font-extrabold text-ink transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-deep"
            >
              {gameEnded
                ? 'View My Result →'
                : 'Ready? Prove You Know the Rule →'}
            </button>
          </>
        )}

        {/* SCREEN 2: Dedicated Clue Notebook Screen */}
        {screenMode === 'clues' && (
          <>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  playTileTap(muted);
                  setScreenMode('experiment');
                }}
                className="toy-button cursor-pointer rounded-xl bg-paper px-3 py-1.5 font-display text-xs font-extrabold text-ink"
              >
                ← Back to Machine
              </button>

              <span className="font-mono text-xs font-bold text-ink-muted">
                {testedOrder.length}{' '}
                {testedOrder.length === 1 ? 'test' : 'tests'} run
              </span>
            </div>

            <EvidenceLedger
              seedAccepted={challenge.seeds.accepted}
              seedRejected={challenge.seeds.rejected}
              testedAccepted={testedAccepted}
              testedRejected={testedRejected}
              latestTestedId={latestTestedId}
              hint={challenge.hint}
              canShowHint={!gameEnded && testedOrder.length >= 3}
              hintRevealed={hintRevealed}
              onRevealHint={() => {
                playTileTap(muted);
                setHintRevealed(true);
              }}
            />

            <button
              type="button"
              onClick={() => {
                playTileTap(muted);
                setScreenMode(gameEnded ? 'result' : 'exam');
              }}
              className="toy-button w-full cursor-pointer rounded-2xl bg-butter px-4 py-3 font-display text-sm font-extrabold text-ink transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-deep"
            >
              {gameEnded ? 'View My Result →' : 'Prove It! Take Final Exam →'}
            </button>
          </>
        )}

        {/* SCREEN 3A: Dedicated Final Exam Screen */}
        {screenMode === 'exam' && (
          <>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  playTileTap(muted);
                  setLastMissedExam(null);
                  setScreenMode('experiment');
                }}
                className="toy-button cursor-pointer rounded-xl bg-paper px-3 py-1.5 font-display text-xs font-extrabold text-ink"
              >
                ← Back to Machine
              </button>

              <button
                type="button"
                onClick={() => {
                  playTileTap(muted);
                  setScreenMode('clues');
                }}
                className="toy-button flex cursor-pointer items-center gap-1.5 rounded-xl bg-paper px-3 py-1.5 font-display text-xs font-extrabold text-ink"
              >
                <svg
                  aria-hidden="true"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                </svg>
                <span>Clues ({totalCluesCount})</span>
              </button>
            </div>

            <FinalExamPanel
              examSpecimens={challenge.examSpecimens}
              attemptNumber={Math.min(
                completedExamAttempts + 1,
                challenge.maxExamAttempts
              )}
              maxAttempts={challenge.maxExamAttempts}
              submitting={submittingExam}
              lastMissedResult={lastMissedExam}
              error={examError}
              onSubmitAnswers={(answers) => {
                void handleSubmitExamAnswers(answers);
              }}
              onRetryExam={() => {
                setLastMissedExam(null);
                setExamError(null);
              }}
              onReturnToTest={() => {
                setLastMissedExam(null);
                setScreenMode('experiment');
              }}
            />
          </>
        )}

        {/* SCREEN 3B: Clean Dedicated Result Screen */}
        {screenMode === 'result' && finalResult !== null && (
          <GameResultCard
            challengeId={challenge.id}
            activeFamily={challenge.family}
            isBonusMode={bonusFamily !== null}
            examResult={finalResult}
            experimentCount={testedOrder.length}
            streak={streak}
            bestStreak={bestStreak}
            community={community}
            onSelectBonusFamily={handleSelectBonusFamily}
            onReturnToDaily={handleReturnToDaily}
          />
        )}
      </main>

      <HowItWorksSheet
        open={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        onReplayTutorial={() => {
          setIsHelpOpen(false);
          setShowTutorial(true);
        }}
      />
    </div>
  );
};
