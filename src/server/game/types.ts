import type { PublicChallengeData, Specimen } from '../../shared/exception';

export type RuleEvaluator = (specimen: Specimen) => boolean;

/**
 * Full server-side challenge definition.
 *
 * Extends PublicChallengeData with private solution/evaluation data that must
 * never be serialized or sent to the client until the run concludes.
 */
export type DailyChallenge = PublicChallengeData & {
  /** Internal identifier for the hidden rule. */
  ruleId: string;
  /** Human-readable name of the hidden rule (revealed only on win/game over). */
  ruleTitle: string;
  /** Concise explanation of the rule (revealed only on win/game over). */
  ruleExplanation: string;
  /** Deterministic server-side predicate: true => accepted, false => rejected. */
  evaluate: RuleEvaluator;
};
