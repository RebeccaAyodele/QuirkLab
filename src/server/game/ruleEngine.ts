import type {
  ExamAnswer,
  ExamItemFeedback,
  ExamSubmissionResult,
  ExperimentResult,
  Specimen,
  Verdict,
} from '../../shared/exception';
import type { DailyChallenge } from './types';

export type EvaluationOutcome =
  | {
      ok: true;
      result: ExperimentResult;
    }
  | {
      ok: false;
      error: string;
    };

export type ExamOutcome =
  | {
      ok: true;
      result: ExamSubmissionResult;
    }
  | {
      ok: false;
      error: string;
    };

const findTestableSpecimen = (
  challenge: DailyChallenge,
  specimenId: string
): Specimen | undefined =>
  challenge.specimens.find((specimen) => specimen.id === specimenId);

export const evaluateSpecimen = (
  challenge: DailyChallenge,
  specimen: Specimen
): Verdict => (challenge.evaluate(specimen) ? 'accepted' : 'rejected');

/**
 * Deterministically evaluates a player's experiment against a challenge's
 * server-side rule. Rejects unknown or non-testable specimen IDs.
 */
export const evaluateExperiment = (
  challenge: DailyChallenge,
  specimenId: string
): EvaluationOutcome => {
  const trimmedId = specimenId.trim();
  if (!trimmedId) {
    return {
      ok: false,
      error: 'A valid specimenId is required.',
    };
  }

  const specimen = findTestableSpecimen(challenge, trimmedId);
  if (!specimen) {
    return {
      ok: false,
      error: `Unknown specimen "${trimmedId}" for challenge ${challenge.id}.`,
    };
  }

  return {
    ok: true,
    result: {
      challengeId: challenge.id,
      specimenId: specimen.id,
      verdict: evaluateSpecimen(challenge, specimen),
    },
  };
};

/**
 * Evaluates a player's "Prove It!" Final Exam predictions against the unseen
 * exam specimens. Reveals the hidden rule only when passed or out of attempts.
 */
export const evaluateExam = (
  challenge: DailyChallenge,
  answers: readonly ExamAnswer[],
  attemptNumber: number
): ExamOutcome => {
  if (!Number.isInteger(attemptNumber) || attemptNumber < 1) {
    return {
      ok: false,
      error: 'attemptNumber must be a positive integer.',
    };
  }

  if (answers.length !== challenge.examSpecimens.length) {
    return {
      ok: false,
      error: `Expected ${challenge.examSpecimens.length} exam answers, received ${answers.length}.`,
    };
  }

  const examMap = new Map<string, Specimen>(
    challenge.examSpecimens.map((specimen) => [specimen.id, specimen])
  );
  const seenIds = new Set<string>();
  const results: ExamItemFeedback[] = [];
  let correctCount = 0;

  for (const answer of answers) {
    const specimenId = answer.specimenId.trim();
    if (seenIds.has(specimenId)) {
      return {
        ok: false,
        error: `Duplicate exam specimen "${specimenId}".`,
      };
    }

    const specimen = examMap.get(specimenId);
    if (!specimen) {
      return {
        ok: false,
        error: `Unknown exam specimen "${specimenId}" for challenge ${challenge.id}.`,
      };
    }

    seenIds.add(specimenId);
    const actual = evaluateSpecimen(challenge, specimen);
    const correct = answer.prediction === actual;
    if (correct) {
      correctCount += 1;
    }

    results.push({
      specimenId: specimen.id,
      prediction: answer.prediction,
      actual,
      correct,
    });
  }

  const totalCount = challenge.examSpecimens.length;
  const passed = correctCount === totalCount;
  const shouldRevealRule = passed || attemptNumber >= challenge.maxExamAttempts;

  return {
    ok: true,
    result: {
      challengeId: challenge.id,
      passed,
      correctCount,
      totalCount,
      results,
      ...(shouldRevealRule
        ? {
            ruleTitle: challenge.ruleTitle,
            ruleExplanation: challenge.ruleExplanation,
          }
        : {}),
    },
  };
};
