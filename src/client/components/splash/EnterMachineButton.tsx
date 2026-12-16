import type { MouseEvent } from 'react';
import { requestExpandedMode } from '@devvit/web/client';

type EnterMachineButtonProps = {
  label?: string;
};

export const EnterMachineButton = ({
  label = 'Play Today’s Puzzle',
}: EnterMachineButtonProps) => {
  const handleEnter = (e: MouseEvent<HTMLButtonElement>) => {
    void requestExpandedMode(e.nativeEvent, 'game');
  };

  return (
    <button
      type="button"
      onClick={handleEnter}
      className="toy-button flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-sky px-4 py-3 font-display text-base font-extrabold text-ink transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-deep"
    >
      <span aria-hidden="true">▶</span>
      <span>{label}</span>
    </button>
  );
};
