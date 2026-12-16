/**
 * Public domain and API types for The Exception.
 *
 * Shared between client and server. Never includes hidden rule logic,
 * private solution descriptions, or verdicts for untested specimens.
 */

export type SpecimenFamily =
  | 'shapes'
  | 'numbers'
  | 'words'
  | 'objects'
  | 'symbols';

export type Verdict = 'accepted' | 'rejected';

export type ShapePattern = 'solid' | 'striped' | 'dotted' | 'outline';

type SpecimenBase = {
  /** Stable identifier, unique within a challenge. */
  id: string;
  /** Human-readable name, used for accessibility and readouts. */
  label: string;
};

export type ShapeSpecimen = SpecimenBase & {
  family: 'shapes';
  /** Number of sides of a regular polygon (3 or more). */
  sides: number;
  pattern: ShapePattern;
};

export type NumberSpecimen = SpecimenBase & {
  family: 'numbers';
  value: string;
};

export type WordSpecimen = SpecimenBase & {
  family: 'words';
  text: string;
};

export type ObjectSpecimen = SpecimenBase & {
  family: 'objects';
  emoji: string;
};

export type SymbolSpecimen = SpecimenBase & {
  family: 'symbols';
  glyph: string;
};

export type Specimen =
  | ShapeSpecimen
  | NumberSpecimen
  | WordSpecimen
  | ObjectSpecimen
  | SymbolSpecimen;

/** Public challenge payload returned to the client (no hidden rule or verdicts). */
export type PublicChallengeData = {
  /** Display identifier, e.g. "EXC-001". */
  id: string;
  /** Sequential case number. */
  number: number;
  /** ISO date (UTC day) the challenge belongs to, e.g. "2026-12-07". */
  date: string;
  /** The single specimen family featured in this challenge. */
  family: SpecimenFamily;
  /** Short playful prompt introducing the puzzle. */
  briefing: string;
  /** Gentle non-spoiler nudge unlocked after a few tests. */
  hint: string;
  /** Initial accepted and rejected clues shown to all players. */
  seeds: {
    accepted: Specimen[];
    rejected: Specimen[];
  };
  /** Untested specimens the player may feed into the contraption. */
  specimens: Specimen[];
  /** Unseen mystery specimens used in the "Prove It!" Final Exam. */
  examSpecimens: Specimen[];
  /** Maximum Final Exam attempts allowed for the daily challenge. */
  maxExamAttempts: number;
};

export type CommunityStats = {
  totalPlayers: number;
  solvedCount: number;
  /** Integer 0–100 percentage of players who cracked the rule. */
  solveRate: number;
  /** Average tests used by solvers, rounded to 1 decimal (null if 0 solves). */
  avgTestsToSolve: number | null;
};

export type ExperimentRequest = {
  challengeId: string;
  specimenId: string;
};

export type ExperimentResult = {
  challengeId: string;
  specimenId: string;
  verdict: Verdict;
};

export type ExamAnswer = {
  specimenId: string;
  prediction: Verdict;
};

export type ExamSubmissionRequest = {
  challengeId: string;
  answers: ExamAnswer[];
  attemptNumber: number;
};

export type ExamItemFeedback = {
  specimenId: string;
  prediction: Verdict;
  actual: Verdict;
  correct: boolean;
};

export type ExamSubmissionResult = {
  challengeId: string;
  passed: boolean;
  correctCount: number;
  totalCount: number;
  results: ExamItemFeedback[];
  /** Revealed only when the player passes or exhausts attempts. */
  ruleTitle?: string;
  ruleExplanation?: string;
  /** Updated player streak and community snapshot on completion. */
  streak?: number;
  bestStreak?: number;
  community?: CommunityStats;
};

export type PlayerProgress = {
  testedSpecimenIds: string[];
  verdictsById: Record<string, Verdict>;
  completedExamAttempts: number;
  finalResult: ExamSubmissionResult | null;
  streak: number;
  bestStreak: number;
};

export type ChallengeSessionResponse = {
  challenge: PublicChallengeData;
  progress: PlayerProgress;
  community: CommunityStats;
};

export type ApiErrorResponse = {
  status: 'error';
  message: string;
};
