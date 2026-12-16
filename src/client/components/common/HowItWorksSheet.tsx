import { useEffect } from 'react';

type HowItWorksSheetProps = {
  open: boolean;
  onClose: () => void;
  onReplayTutorial?: () => void;
};

const STEPS = [
  {
    number: '1',
    badgeClass: 'bg-sky',
    title: 'Check the starting clues',
    body: 'Every daily puzzle starts with a few pieces the contraption has already accepted or rejected. Everyone gets the same secret rule.',
  },
  {
    number: '2',
    badgeClass: 'bg-butter',
    title: 'Feed pieces to the contraption',
    body: 'Tap any puzzle piece in your tray. The contraption stamps ACCEPTED or REJECTED right away and logs it in your Clue Notebook.',
  },
  {
    number: '3',
    badgeClass: 'bg-mint',
    title: 'Prove you cracked the rule',
    body: 'Switch to Prove It! and predict Accepted or Rejected on 4 mystery pieces. Get all 4 right to reveal the secret rule and earn your score.',
  },
] as const;

export const HowItWorksSheet = ({
  open,
  onClose,
  onReplayTutorial,
}: HowItWorksSheetProps) => {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-it-works-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 p-3 backdrop-blur-[2px] sm:items-center"
      onClick={onClose}
    >
      <div
        className="detective-notebook w-full max-w-[400px] rounded-3xl p-5 text-ink"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b-2 border-paper-rule pb-3">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted">
              Quick Guide
            </span>
            <h2
              id="how-it-works-title"
              className="font-display text-xl font-extrabold text-ink"
            >
              How to Play
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close instructions"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-ink bg-cream font-mono text-xs font-extrabold text-ink hover:bg-paper-warm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-deep"
          >
            ✕
          </button>
        </div>

        <ol className="mt-4 flex flex-col gap-3.5">
          {STEPS.map((step) => (
            <li key={step.number} className="flex gap-3">
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-ink font-display text-xs font-extrabold text-ink ${step.badgeClass}`}
              >
                {step.number}
              </span>
              <div className="flex flex-col gap-0.5">
                <h3 className="font-display text-sm font-bold text-ink">
                  {step.title}
                </h3>
                <p className="text-xs leading-relaxed text-ink-muted">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={onClose}
            className="toy-button w-full cursor-pointer rounded-xl bg-butter px-4 py-2.5 font-display text-sm font-extrabold text-ink transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-deep"
          >
            Got it, let’s play!
          </button>
          {onReplayTutorial && (
            <button
              type="button"
              onClick={onReplayTutorial}
              className="w-full cursor-pointer py-1.5 font-mono text-xs font-bold text-ink-muted underline underline-offset-2 hover:text-ink"
            >
              Replay Quick Practice Tutorial
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
