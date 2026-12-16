import type { Verdict } from '../../../shared/exception';
import type { ChamberPhase } from './TestingChamber';

type ContraptionFaceProps = {
  phase: ChamberPhase;
  verdict: Verdict | null;
};

export const ContraptionFace = ({ phase, verdict }: ContraptionFaceProps) => {
  const isTesting = phase === 'testing';
  const isAccepted = phase === 'verdict' && verdict === 'accepted';
  const isRejected = phase === 'verdict' && verdict === 'rejected';

  return (
    <svg
      aria-hidden="true"
      width="112"
      height="32"
      viewBox="0 0 112 32"
      fill="none"
      className="mx-auto block shrink-0"
    >
      {/* Left & right cheek blushes on verdicts */}
      {(isAccepted || isRejected) && (
        <>
          <ellipse
            cx="18"
            cy="21"
            rx="6"
            ry="3.5"
            fill={isAccepted ? '#6be2a3' : '#f5735d'}
            opacity="0.7"
          />
          <ellipse
            cx="94"
            cy="21"
            rx="6"
            ry="3.5"
            fill={isAccepted ? '#6be2a3' : '#f5735d'}
            opacity="0.7"
          />
        </>
      )}

      {/* Eyes */}
      {isAccepted ? (
        <>
          <path
            d="M25 17 C28 10, 36 10, 39 17"
            stroke="#1e2430"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M73 17 C76 10, 84 10, 87 17"
            stroke="#1e2430"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </>
      ) : isRejected ? (
        <>
          <line
            x1="24"
            y1="10"
            x2="38"
            y2="14"
            stroke="#1e2430"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="88"
            y1="10"
            x2="74"
            y2="14"
            stroke="#1e2430"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="32" cy="18" r="3.6" fill="#1e2430" />
          <circle cx="80" cy="18" r="3.6" fill="#1e2430" />
        </>
      ) : isTesting ? (
        <>
          <rect
            x="24"
            y="13"
            width="15"
            height="4"
            rx="2"
            fill="#1e2430"
          />
          <rect
            x="73"
            y="13"
            width="15"
            height="4"
            rx="2"
            fill="#1e2430"
          />
        </>
      ) : (
        <>
          <circle
            cx="32"
            cy="15"
            r="6"
            fill="#fffdf7"
            stroke="#1e2430"
            strokeWidth="2.4"
          />
          <circle cx="33.5" cy="15" r="2.8" fill="#1e2430" />
          <circle cx="34.8" cy="13.5" r="1" fill="#fffdf7" />

          <circle
            cx="80"
            cy="15"
            r="6"
            fill="#fffdf7"
            stroke="#1e2430"
            strokeWidth="2.4"
          />
          <circle cx="78.5" cy="15" r="2.8" fill="#1e2430" />
          <circle cx="79.8" cy="13.5" r="1" fill="#fffdf7" />
        </>
      )}

      {/* Mouth / expression */}
      {isAccepted ? (
        <path
          d="M47 18 C51 26, 61 26, 65 18"
          stroke="#1e2430"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ) : isRejected ? (
        <path
          d="M46 23 Q51 18, 56 22 T66 22"
          stroke="#1e2430"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      ) : isTesting ? (
        <circle
          cx="56"
          cy="21"
          r="3.2"
          fill="#fffdf7"
          stroke="#1e2430"
          strokeWidth="2.4"
        />
      ) : (
        <path
          d="M50 20 Q56 24, 62 20"
          stroke="#1e2430"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
};
