import { Hono } from 'hono';
import { context } from '@devvit/web/server';
import type {
  ApiErrorResponse,
  ChallengeSessionResponse,
  ExamAnswer,
  ExamSubmissionResult,
  ExperimentResult,
  SpecimenFamily,
  Verdict,
} from '../../shared/exception';
import {
  getActiveChallenge,
  getBonusChallengeForFamily,
  getChallengeById,
  toPublicChallengeData,
} from '../game/challenges';
import { evaluateExam, evaluateExperiment } from '../game/ruleEngine';
import {
  getCommunityStats,
  getPlayerProgress,
  recordExamSubmission,
  recordExperiment,
} from '../game/storage';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isSpecimenFamily = (value: unknown): value is SpecimenFamily =>
  value === 'shapes' ||
  value === 'numbers' ||
  value === 'words' ||
  value === 'objects' ||
  value === 'symbols';

const isBonusChallengeId = (challengeId: string): boolean =>
  challengeId.startsWith('BONUS-');

const isVerdict = (value: unknown): value is Verdict =>
  value === 'accepted' || value === 'rejected';

const isExamAnswer = (value: unknown): value is ExamAnswer =>
  isRecord(value) &&
  typeof value.specimenId === 'string' &&
  isVerdict(value.prediction);

export const api = new Hono();

api.get('/challenge', async (c) => {
  const requestedFamily = c.req.query('family');
  if (requestedFamily !== undefined) {
    if (!isSpecimenFamily(requestedFamily)) {
      return c.json<ApiErrorResponse>(
        {
          status: 'error',
          message: `Unknown specimen family "${requestedFamily}".`,
        },
        400
      );
    }
    const bonusChallenge = getBonusChallengeForFamily(requestedFamily);
    if (!bonusChallenge) {
      return c.json<ApiErrorResponse>(
        {
          status: 'error',
          message: `No bonus challenge available for "${requestedFamily}".`,
        },
        404
      );
    }

    return c.json<ChallengeSessionResponse>(
      {
        challenge: toPublicChallengeData(bonusChallenge),
        progress: {
          testedSpecimenIds: [],
          verdictsById: {},
          completedExamAttempts: 0,
          finalResult: null,
          streak: 0,
          bestStreak: 0,
        },
        community: {
          totalPlayers: 0,
          solvedCount: 0,
          solveRate: 0,
          avgTestsToSolve: null,
        },
      },
      200
    );
  }

  const challenge = getActiveChallenge();
  const userId = context.userId;

  const [progress, community] = await Promise.all([
    getPlayerProgress(challenge, userId),
    getCommunityStats(challenge.id),
  ]);

  return c.json<ChallengeSessionResponse>(
    {
      challenge: toPublicChallengeData(challenge),
      progress,
      community,
    },
    200
  );
});

api.post('/experiment', async (c) => {
  let rawBody: unknown;
  try {
    rawBody = await c.req.json();
  } catch {
    return c.json<ApiErrorResponse>(
      {
        status: 'error',
        message: 'Invalid JSON request body.',
      },
      400
    );
  }

  if (
    !isRecord(rawBody) ||
    typeof rawBody.challengeId !== 'string' ||
    typeof rawBody.specimenId !== 'string'
  ) {
    return c.json<ApiErrorResponse>(
      {
        status: 'error',
        message: 'Both challengeId and specimenId strings are required.',
      },
      400
    );
  }

  const challenge = getChallengeById(rawBody.challengeId.trim());
  if (!challenge) {
    return c.json<ApiErrorResponse>(
      {
        status: 'error',
        message: `Challenge "${rawBody.challengeId}" was not found.`,
      },
      404
    );
  }

  const outcome = evaluateExperiment(challenge, rawBody.specimenId);
  if (!outcome.ok) {
    return c.json<ApiErrorResponse>(
      {
        status: 'error',
        message: outcome.error,
      },
      400
    );
  }

  if (!isBonusChallengeId(challenge.id)) {
    await recordExperiment(
      challenge.id,
      context.userId,
      outcome.result.specimenId
    );
  }
  return c.json<ExperimentResult>(outcome.result, 200);
});

api.post('/exam', async (c) => {
  let rawBody: unknown;
  try {
    rawBody = await c.req.json();
  } catch {
    return c.json<ApiErrorResponse>(
      {
        status: 'error',
        message: 'Invalid JSON request body.',
      },
      400
    );
  }

  if (
    !isRecord(rawBody) ||
    typeof rawBody.challengeId !== 'string' ||
    typeof rawBody.attemptNumber !== 'number' ||
    !Array.isArray(rawBody.answers) ||
    !rawBody.answers.every(isExamAnswer)
  ) {
    return c.json<ApiErrorResponse>(
      {
        status: 'error',
        message:
          'challengeId, attemptNumber, and valid answers array are required.',
      },
      400
    );
  }

  const challenge = getChallengeById(rawBody.challengeId.trim());
  if (!challenge) {
    return c.json<ApiErrorResponse>(
      {
        status: 'error',
        message: `Challenge "${rawBody.challengeId}" was not found.`,
      },
      404
    );
  }

  const outcome = evaluateExam(challenge, rawBody.answers, rawBody.attemptNumber);
  if (!outcome.ok) {
    return c.json<ApiErrorResponse>(
      {
        status: 'error',
        message: outcome.error,
      },
      400
    );
  }

  if (isBonusChallengeId(challenge.id)) {
    return c.json<ExamSubmissionResult>(outcome.result, 200);
  }

  const persisted = await recordExamSubmission(
    challenge,
    context.userId,
    rawBody.attemptNumber,
    outcome.result
  );

  return c.json<ExamSubmissionResult>(
    {
      ...outcome.result,
      streak: persisted.streak,
      bestStreak: persisted.bestStreak,
      community: persisted.community,
    },
    200
  );
});
