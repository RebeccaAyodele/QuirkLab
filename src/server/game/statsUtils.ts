import type { CommunityStats } from '../../shared/exception';

export type StoredStreak = {
  current: number;
  best: number;
  lastSolvedDate: string | null;
};

const DAY_MS = 24 * 60 * 60 * 1000;

const parseUtcDateMs = (isoDate: string): number | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return Date.UTC(year, month - 1, day);
};

export const computeUpdatedStreak = (
  previous: StoredStreak,
  challengeDate: string,
  passed: boolean
): StoredStreak => {
  if (!passed) {
    return {
      current: 0,
      best: previous.best,
      lastSolvedDate: previous.lastSolvedDate,
    };
  }

  if (previous.lastSolvedDate === challengeDate) {
    return previous;
  }

  const prevMs = previous.lastSolvedDate
    ? parseUtcDateMs(previous.lastSolvedDate)
    : null;
  const currMs = parseUtcDateMs(challengeDate);

  const isConsecutiveDay =
    prevMs !== null && currMs !== null && currMs - prevMs === DAY_MS;

  const nextCurrent = isConsecutiveDay ? previous.current + 1 : 1;
  return {
    current: nextCurrent,
    best: Math.max(previous.best, nextCurrent),
    lastSolvedDate: challengeDate,
  };
};

export const formatCommunityStats = (
  totalPlayers: number,
  solvedCount: number,
  totalSolvedTests: number
): CommunityStats => {
  const safePlayers = Math.max(0, totalPlayers);
  const safeSolved = Math.max(0, Math.min(solvedCount, safePlayers));
  const solveRate =
    safePlayers > 0 ? Math.round((safeSolved / safePlayers) * 100) : 0;
  const avgTestsToSolve =
    safeSolved > 0
      ? Math.round((totalSolvedTests / safeSolved) * 10) / 10
      : null;

  return {
    totalPlayers: safePlayers,
    solvedCount: safeSolved,
    solveRate,
    avgTestsToSolve,
  };
};
