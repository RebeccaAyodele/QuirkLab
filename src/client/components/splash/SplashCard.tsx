import type {
  CommunityStats,
  PublicChallengeData,
} from '../../../shared/exception';
import { ClueTeaser } from './ClueTeaser';
import { EnterMachineButton } from './EnterMachineButton';
import { SplashPlate } from './SplashPlate';

type SplashCardProps = {
  challenge: PublicChallengeData | null;
  community?: CommunityStats | null;
  solvedToday?: boolean;
  streak?: number;
  loading?: boolean;
  error?: string | null;
};

export const SplashCard = ({
  challenge,
  community = null,
  solvedToday = false,
  streak = 0,
  loading = false,
  error = null,
}: SplashCardProps) => {
  const acceptedExample = challenge?.seeds.accepted[0];
  const rejectedExample = challenge?.seeds.rejected[0];

  return (
    <main className="tabletop-bg flex min-h-screen w-full items-center justify-center p-2.5">
      <div className="flex w-full max-w-[390px] flex-col gap-3 rounded-3xl border-[2.5px] border-ink bg-paper p-4 shadow-[0_6px_0_#1e2430]">
        {challenge ? (
          <SplashPlate challengeId={challenge.id} family={challenge.family} />
        ) : (
          <header className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                Daily Puzzle
              </span>
              <h1 className="font-display text-[28px] font-extrabold leading-none tracking-tight text-ink">
                QuirkLab
              </h1>
            </div>
          </header>
        )}

        {acceptedExample && rejectedExample && challenge ? (
          <ClueTeaser
            acceptedExample={acceptedExample}
            rejectedExample={rejectedExample}
            briefing={challenge.briefing}
          />
        ) : (
          <div className="toy-machine rounded-[24px] px-4 py-6 text-center">
            <p className="font-display text-sm font-bold text-ink">
              {loading
                ? 'Loading today’s puzzle…'
                : error
                  ? 'Tap below to open today’s puzzle.'
                  : 'A new sorting rule every day.'}
            </p>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <EnterMachineButton
            label={solvedToday ? 'View Today’s Result' : 'Play Today’s Puzzle'}
          />

          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 font-mono text-[11px] font-semibold text-ink-muted">
            {streak > 0 && <span>{streak}d streak</span>}
            {streak > 0 && community && community.totalPlayers > 0 && (
              <span aria-hidden="true">·</span>
            )}
            {community && community.totalPlayers > 0 ? (
              <span>
                {community.totalPlayers}{' '}
                {community.totalPlayers === 1 ? 'player' : 'players'} today ·{' '}
                {community.solveRate}% solved
              </span>
            ) : (
              <span>Test pieces · Crack the hidden rule</span>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
