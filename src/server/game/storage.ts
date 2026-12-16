import { redis } from '@devvit/web/server';
import type {
  CommunityStats,
  ExamSubmissionResult,
  PlayerProgress,
  Verdict,
} from '../../shared/exception';
import { evaluateExperiment } from './ruleEngine';
import {
  computeUpdatedStreak,
  formatCommunityStats,
  type StoredStreak,
} from './statsUtils';
import type { DailyChallenge } from './types';

type StoredRun = {
  testedSpecimenIds: string[];
  completedExamAttempts: number;
  finalResult: ExamSubmissionResult | null;
  countedAsPlayer: boolean;
  countedAsSolved: boolean;
};

const runKey = (challengeId: string, userId: string): string =>
  `exception:run:${challengeId}:${userId}`;

const streakKey = (userId: string): string => `exception:streak:${userId}`;

const statsKey = (challengeId: string): string =>
  `exception:stats:${challengeId}`;

const EMPTY_RUN: StoredRun = {
  testedSpecimenIds: [],
  completedExamAttempts: 0,
  finalResult: null,
  countedAsPlayer: false,
  countedAsSolved: false,
};

const EMPTY_STREAK: StoredStreak = {
  current: 0,
  best: 0,
  lastSolvedDate: null,
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const parseStoredRun = (raw: string | undefined): StoredRun => {
  if (!raw) return { ...EMPTY_RUN, testedSpecimenIds: [] };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return { ...EMPTY_RUN, testedSpecimenIds: [] };

    const testedSpecimenIds = Array.isArray(parsed.testedSpecimenIds)
      ? parsed.testedSpecimenIds.filter(
          (item): item is string => typeof item === 'string'
        )
      : [];

    const completedExamAttempts =
      typeof parsed.completedExamAttempts === 'number'
        ? parsed.completedExamAttempts
        : 0;

    const finalResult =
      isRecord(parsed.finalResult) &&
      typeof parsed.finalResult.challengeId === 'string' &&
      typeof parsed.finalResult.passed === 'boolean' &&
      typeof parsed.finalResult.correctCount === 'number' &&
      typeof parsed.finalResult.totalCount === 'number' &&
      Array.isArray(parsed.finalResult.results)
        ? {
            challengeId: parsed.finalResult.challengeId,
            passed: parsed.finalResult.passed,
            correctCount: parsed.finalResult.correctCount,
            totalCount: parsed.finalResult.totalCount,
            results: parsed.finalResult.results.filter(
              (
                item
              ): item is ExamSubmissionResult['results'][number] =>
                isRecord(item) &&
                typeof item.specimenId === 'string' &&
                (item.prediction === 'accepted' ||
                  item.prediction === 'rejected') &&
                (item.actual === 'accepted' || item.actual === 'rejected') &&
                typeof item.correct === 'boolean'
            ),
            ...(typeof parsed.finalResult.ruleTitle === 'string'
              ? { ruleTitle: parsed.finalResult.ruleTitle }
              : {}),
            ...(typeof parsed.finalResult.ruleExplanation === 'string'
              ? { ruleExplanation: parsed.finalResult.ruleExplanation }
              : {}),
          }
        : null;

    return {
      testedSpecimenIds,
      completedExamAttempts,
      finalResult,
      countedAsPlayer: parsed.countedAsPlayer === true,
      countedAsSolved: parsed.countedAsSolved === true,
    };
  } catch {
    return { ...EMPTY_RUN, testedSpecimenIds: [] };
  }
};

const parseStoredStreak = (raw: string | undefined): StoredStreak => {
  if (!raw) return { ...EMPTY_STREAK };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return { ...EMPTY_STREAK };
    return {
      current: typeof parsed.current === 'number' ? parsed.current : 0,
      best: typeof parsed.best === 'number' ? parsed.best : 0,
      lastSolvedDate:
        typeof parsed.lastSolvedDate === 'string'
          ? parsed.lastSolvedDate
          : null,
    };
  } catch {
    return { ...EMPTY_STREAK };
  }
};

const buildVerdictsMap = (
  challenge: DailyChallenge,
  testedIds: readonly string[]
): Record<string, Verdict> => {
  const map: Record<string, Verdict> = {};
  for (const id of testedIds) {
    const outcome = evaluateExperiment(challenge, id);
    if (outcome.ok) {
      map[id] = outcome.result.verdict;
    }
  }
  return map;
};

export const getCommunityStats = async (
  challengeId: string
): Promise<CommunityStats> => {
  try {
    const raw = await redis.hGetAll(statsKey(challengeId));
    const totalPlayers = Number(raw.players ?? '0') || 0;
    const solvedCount = Number(raw.solved ?? '0') || 0;
    const totalSolvedTests = Number(raw.totalSolvedTests ?? '0') || 0;
    return formatCommunityStats(totalPlayers, solvedCount, totalSolvedTests);
  } catch {
    return formatCommunityStats(0, 0, 0);
  }
};

export const getPlayerProgress = async (
  challenge: DailyChallenge,
  userId: string | undefined
): Promise<PlayerProgress> => {
  if (!userId) {
    return {
      testedSpecimenIds: [],
      verdictsById: {},
      completedExamAttempts: 0,
      finalResult: null,
      streak: 0,
      bestStreak: 0,
    };
  }

  try {
    const [rawRun, rawStreak] = await Promise.all([
      redis.get(runKey(challenge.id, userId)),
      redis.get(streakKey(userId)),
    ]);

    const run = parseStoredRun(rawRun);
    const streak = parseStoredStreak(rawStreak);

    return {
      testedSpecimenIds: run.testedSpecimenIds,
      verdictsById: buildVerdictsMap(challenge, run.testedSpecimenIds),
      completedExamAttempts: run.completedExamAttempts,
      finalResult: run.finalResult,
      streak: streak.current,
      bestStreak: streak.best,
    };
  } catch {
    return {
      testedSpecimenIds: [],
      verdictsById: {},
      completedExamAttempts: 0,
      finalResult: null,
      streak: 0,
      bestStreak: 0,
    };
  }
};

export const recordExperiment = async (
  challengeId: string,
  userId: string | undefined,
  specimenId: string
): Promise<void> => {
  if (!userId) return;

  try {
    const key = runKey(challengeId, userId);
    const run = parseStoredRun(await redis.get(key));

    if (!run.testedSpecimenIds.includes(specimenId)) {
      run.testedSpecimenIds.push(specimenId);
    }

    if (!run.countedAsPlayer) {
      run.countedAsPlayer = true;
      await redis.hIncrBy(statsKey(challengeId), 'players', 1);
    }

    await redis.set(key, JSON.stringify(run));
  } catch {
    // Do not fail experiment gameplay if persistence is unavailable
  }
};

export const recordExamSubmission = async (
  challenge: DailyChallenge,
  userId: string | undefined,
  attemptNumber: number,
  result: ExamSubmissionResult
): Promise<{
  streak: number;
  bestStreak: number;
  community: CommunityStats;
}> => {
  if (!userId) {
    const community = await getCommunityStats(challenge.id);
    return { streak: 0, bestStreak: 0, community };
  }

  try {
    const rKey = runKey(challenge.id, userId);
    const sKey = streakKey(userId);
    const cKey = statsKey(challenge.id);

    const [rawRun, rawStreak] = await Promise.all([
      redis.get(rKey),
      redis.get(sKey),
    ]);

    const run = parseStoredRun(rawRun);
    let streak = parseStoredStreak(rawStreak);

    if (!run.countedAsPlayer) {
      run.countedAsPlayer = true;
      await redis.hIncrBy(cKey, 'players', 1);
    }

    run.completedExamAttempts = Math.max(
      run.completedExamAttempts,
      attemptNumber
    );

    const isTerminal =
      result.passed || attemptNumber >= challenge.maxExamAttempts;

    if (isTerminal && run.finalResult === null) {
      run.finalResult = result;
      streak = computeUpdatedStreak(streak, challenge.date, result.passed);
      await redis.set(sKey, JSON.stringify(streak));

      if (result.passed && !run.countedAsSolved) {
        run.countedAsSolved = true;
        await Promise.all([
          redis.hIncrBy(cKey, 'solved', 1),
          redis.hIncrBy(cKey, 'totalSolvedTests', run.testedSpecimenIds.length),
        ]);
      }
    }

    await redis.set(rKey, JSON.stringify(run));
    const community = await getCommunityStats(challenge.id);

    return {
      streak: streak.current,
      bestStreak: streak.best,
      community,
    };
  } catch {
    const community = await getCommunityStats(challenge.id);
    return { streak: 0, bestStreak: 0, community };
  }
};
