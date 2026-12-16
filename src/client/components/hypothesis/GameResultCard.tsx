import { useState } from 'react';
import { showToast } from '@devvit/web/client';
import type {
  CommunityStats,
  ExamSubmissionResult,
  SpecimenFamily,
} from '../../../shared/exception';
import { FAMILY_META, FAMILY_ROTATION } from '../../data/families';

type GameResultCardProps = {
  challengeId: string;
  activeFamily: SpecimenFamily;
  isBonusMode: boolean;
  examResult: ExamSubmissionResult;
  experimentCount: number;
  streak: number;
  bestStreak: number;
  community: CommunityStats | null;
  onSelectBonusFamily: (family: SpecimenFamily) => void;
  onReturnToDaily: () => void;
};

const getEfficiencyRank = (passed: boolean, tests: number): string => {
  if (!passed) return 'Case Closed';
  if (tests <= 2) return 'Psychic Sleuth';
  if (tests <= 4) return 'Master Detective';
  if (tests <= 6) return 'Sharp Tinkerer';
  return 'Rule Cracker';
};

export const GameResultCard = ({
  challengeId,
  activeFamily,
  isBonusMode,
  examResult,
  experimentCount,
  streak,
  bestStreak,
  community,
  onSelectBonusFamily,
  onReturnToDaily,
}: GameResultCardProps) => {
  const [copied, setCopied] = useState(false);
  const rank = getEfficiencyRank(examResult.passed, experimentCount);

  const shareGrid = examResult.results
    .map((item) => (item.correct ? '🟢' : '🔴'))
    .join('');

  const streakPart = !isBonusMode && streak > 0 ? ` · ${streak}d streak` : '';
  const shareText = [
    `QuirkLab ${challengeId}`,
    `${examResult.passed ? 'Solved' : 'Stumped'} (${rank})${streakPart}`,
    `${experimentCount} ${experimentCount === 1 ? 'test' : 'tests'} · Exam ${examResult.correctCount}/${examResult.totalCount} ${shareGrid}`,
  ].join('\n');

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      try {
        showToast('Copied spoiler-free result!');
      } catch {
        // Ignore toast errors when previewed outside Reddit
      }
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const otherFamilies = FAMILY_ROTATION.filter((f) => f !== activeFamily);

  return (
    <section
      aria-label="Daily puzzle result"
      className="detective-notebook flex flex-col gap-3 rounded-2xl p-4"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted">
            {isBonusMode ? 'Bonus Practice' : challengeId} · {rank}
          </span>
          <h2 className="font-display text-xl font-extrabold text-ink">
            {examResult.passed ? 'You cracked the rule!' : 'Out of exam tries'}
          </h2>
        </div>

        <span
          className={`animate-stamp-pop shrink-0 rounded-xl border-2 border-ink px-3 py-1 font-display text-xs font-extrabold uppercase shadow-[0_2px_0_#1e2430] ${
            examResult.passed ? 'bg-mint text-ink' : 'bg-coral text-paper'
          }`}
        >
          {examResult.passed ? '✓ Solved' : '✕ Missed'}
        </span>
      </div>

      {/* Revealed hidden rule */}
      {examResult.ruleTitle && (
        <div className="rounded-2xl border-2 border-ink bg-butter px-3.5 py-2.5 shadow-[0_3px_0_#1e2430]">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink/70">
            The Secret Rule
          </span>
          <p className="mt-0.5 font-display text-base font-extrabold text-ink">
            {examResult.ruleTitle}
          </p>
          {examResult.ruleExplanation && (
            <p className="mt-1 text-xs font-medium leading-relaxed text-ink/85">
              {examResult.ruleExplanation}
            </p>
          )}
        </div>
      )}

      {/* Compact run + streak stats */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl border-2 border-ink/20 bg-cream px-2 py-1.5">
          <div className="font-display text-lg font-extrabold tabular-nums text-ink">
            {experimentCount}
          </div>
          <div className="font-mono text-[10px] font-bold uppercase text-ink-muted">
            Tests
          </div>
        </div>

        <div className="rounded-xl border-2 border-ink/20 bg-cream px-2 py-1.5">
          <div className="font-display text-lg font-extrabold tabular-nums text-ink">
            {!isBonusMode && streak > 0
              ? `${streak}d`
              : `${examResult.correctCount}/${examResult.totalCount}`}
          </div>
          <div className="font-mono text-[10px] font-bold uppercase text-ink-muted">
            {!isBonusMode && streak > 0 ? `Best ${bestStreak}d` : 'Score'}
          </div>
        </div>

        <div className="rounded-xl border-2 border-ink/20 bg-cream px-2 py-1.5">
          <div className="text-base leading-7 tracking-wider">{shareGrid}</div>
          <div className="font-mono text-[10px] font-bold uppercase text-ink-muted">
            Exam
          </div>
        </div>
      </div>

      {/* Community benchmark bar (daily mode only) */}
      {!isBonusMode && community && community.totalPlayers > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 rounded-xl bg-paper-warm/80 px-3 py-1.5 font-mono text-[11px] font-semibold text-ink-muted">
          <span>
            {community.totalPlayers}{' '}
            {community.totalPlayers === 1 ? 'player' : 'players'} today
          </span>
          <span aria-hidden="true">·</span>
          <span>{community.solveRate}% solved</span>
          {community.avgTestsToSolve !== null && (
            <>
              <span aria-hidden="true">·</span>
              <span>avg {community.avgTestsToSolve} tests</span>
            </>
          )}
        </div>
      )}

      <div className="flex flex-col gap-1">
        <button
          type="button"
          onClick={() => void handleCopyShare()}
          className="toy-button w-full cursor-pointer rounded-xl bg-sky px-4 py-2.5 font-display text-sm font-extrabold text-ink transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-deep"
        >
          {copied ? '✓ Copied! Paste in Comments' : 'Copy Score for Comments'}
        </button>
        <p className="text-center text-[10px] font-medium text-ink-muted">
          Paste in the comments without spoiling today’s rule.
        </p>
      </div>

      {/* Try Another Family bonus explorer */}
      <div className="border-t-2 border-dashed border-paper-rule pt-2.5">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted">
            Try Another Family
          </span>
          {isBonusMode && (
            <button
              type="button"
              onClick={onReturnToDaily}
              className="cursor-pointer font-mono text-[10px] font-bold text-ink underline underline-offset-2 hover:text-sky-deep"
            >
              ← Today’s Daily
            </button>
          )}
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {otherFamilies.map((family) => {
            const meta = FAMILY_META[family];
            return (
              <button
                key={family}
                type="button"
                onClick={() => onSelectBonusFamily(family)}
                className="flex cursor-pointer flex-col items-center gap-0.5 rounded-xl border-2 border-ink/25 bg-cream px-1.5 py-1.5 text-ink transition-colors hover:border-ink hover:bg-butter/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-deep"
              >
                <span aria-hidden="true" className="text-xs font-extrabold">
                  {meta.icon}
                </span>
                <span className="font-display text-[10px] font-bold">
                  {meta.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
