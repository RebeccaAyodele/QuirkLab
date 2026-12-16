import type { Specimen } from '../../../shared/exception';
import { SpecimenGlyph } from '../specimen/SpecimenGlyph';

type ClueTeaserProps = {
  acceptedExample: Specimen;
  rejectedExample: Specimen;
  briefing: string;
};

export const ClueTeaser = ({
  acceptedExample,
  rejectedExample,
  briefing,
}: ClueTeaserProps) => {
  return (
    <div className="flex flex-col items-center gap-3.5">
      {/* Mini butter-yellow contraption preview */}
      <div className="relative w-full pt-3.5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center"
        >
          <span className="animate-antenna-bob h-3 w-3 rounded-full border-2 border-ink bg-sky" />
          <span className="h-1.5 w-1 bg-ink" />
        </div>

        <div className="toy-machine rounded-[22px] p-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="toy-window flex flex-col items-center gap-1 rounded-2xl !bg-mint-soft px-2 py-2.5">
              <div className="flex h-9 items-center justify-center">
                <SpecimenGlyph specimen={acceptedExample} size="md" />
              </div>
              <span className="rounded-full border-[1.5px] border-ink bg-mint px-2.5 py-0.5 font-display text-[10px] font-extrabold uppercase tracking-wider text-ink">
                ✓ Accepted
              </span>
            </div>

            <div className="toy-window flex flex-col items-center gap-1 rounded-2xl !bg-coral-soft px-2 py-2.5">
              <div className="flex h-9 items-center justify-center">
                <SpecimenGlyph specimen={rejectedExample} size="md" />
              </div>
              <span className="rounded-full border-[1.5px] border-ink bg-coral px-2.5 py-0.5 font-display text-[10px] font-extrabold uppercase tracking-wider text-paper">
                ✕ Rejected
              </span>
            </div>
          </div>
        </div>
      </div>

      <p className="max-w-[300px] text-center text-[13px] font-medium leading-snug text-ink-muted">
        {briefing}
      </p>
    </div>
  );
};
