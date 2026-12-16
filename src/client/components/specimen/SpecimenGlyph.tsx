import { useId } from 'react';
import type { ShapeSpecimen, Specimen } from '../../../shared/exception';

type SpecimenGlyphSize = 'sm' | 'md' | 'lg';

type SpecimenGlyphProps = {
  specimen: Specimen;
  size?: SpecimenGlyphSize;
};

const SHAPE_DIMENSIONS: Record<SpecimenGlyphSize, number> = {
  sm: 26,
  md: 42,
  lg: 64,
};

const WORD_CLASSES: Record<SpecimenGlyphSize, string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-xl',
};

const NUMBER_CLASSES: Record<SpecimenGlyphSize, string> = {
  sm: 'text-xs',
  md: 'text-lg',
  lg: 'text-3xl',
};

const EMOJI_CLASSES: Record<SpecimenGlyphSize, string> = {
  sm: 'text-base leading-none',
  md: 'text-2xl leading-none',
  lg: 'text-4xl leading-none',
};

const SYMBOL_CLASSES: Record<SpecimenGlyphSize, string> = {
  sm: 'text-base leading-none',
  md: 'text-2xl leading-none',
  lg: 'text-4xl leading-none',
};

type CandyPalette = {
  top: string;
  bottom: string;
  rim: string;
  accent: string;
};

/** Distinct juicy candy-gem palettes by shape side count (3, 4, 5, 6). */
const CANDY_PALETTES: Record<number, CandyPalette> = {
  3: { top: '#ff9684', bottom: '#e8513c', rim: '#a82c1b', accent: '#ffe1db' },
  4: { top: '#ffe47a', bottom: '#ebb424', rim: '#a87b0e', accent: '#fff7d4' },
  5: { top: '#c49bff', bottom: '#8c5ce8', rim: '#5832a8', accent: '#efe6ff' },
  6: { top: '#83d6ff', bottom: '#389ee3', rim: '#1c6aa3', accent: '#dff5ff' },
};

const DEFAULT_PALETTE: CandyPalette = {
  top: '#7ee8b2',
  bottom: '#32b874',
  rim: '#1b7a49',
  accent: '#e3faee',
};

const buildPolygonPoints = (
  sides: number,
  radius: number,
  cx: number,
  cy: number
): string => {
  const clampedSides = Math.max(3, Math.min(12, sides));
  const startAngle =
    clampedSides % 2 === 0 ? Math.PI / clampedSides : -Math.PI / 2;
  const points: string[] = [];

  for (let i = 0; i < clampedSides; i += 1) {
    const angle = startAngle + (i * 2 * Math.PI) / clampedSides;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }

  return points.join(' ');
};

/**
 * Glossy 2.5D Candy-Crush-inspired faceted toy shape:
 * extruded 3D base lip, juicy gradient face, inner bevel, specular shine,
 * and unmistakable pattern overlays (solid, striped, dotted, hollow outline).
 */
const ShapeGlyph = ({
  specimen,
  size,
}: {
  specimen: ShapeSpecimen;
  size: SpecimenGlyphSize;
}) => {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradId = `candy-grad-${rawId}`;
  const glossId = `candy-gloss-${rawId}`;
  const patId = `candy-pat-${rawId}`;
  const clipId = `candy-clip-${rawId}`;

  const dimension = SHAPE_DIMENSIONS[size];
  const palette = CANDY_PALETTES[specimen.sides] ?? DEFAULT_PALETTE;
  const isOutline = specimen.pattern === 'outline';

  const basePoints = buildPolygonPoints(specimen.sides, 36, 50, 56);
  const facePoints = buildPolygonPoints(specimen.sides, 36, 50, 46);
  const innerPoints = buildPolygonPoints(specimen.sides, 23, 50, 46);

  return (
    <svg
      width={dimension}
      height={dimension}
      viewBox="0 0 100 104"
      aria-hidden="true"
      className="shrink-0 overflow-visible drop-shadow-[0_2px_2px_rgba(30,36,48,0.18)]"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.top} />
          <stop offset="100%" stopColor={palette.bottom} />
        </linearGradient>

        <linearGradient id={glossId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.82" />
          <stop offset="55%" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        <clipPath id={clipId}>
          <polygon points={facePoints} />
        </clipPath>

        {specimen.pattern === 'striped' && (
          <pattern
            id={patId}
            width="16"
            height="16"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(42)"
          >
            <rect width="16" height="16" fill={`url(#${gradId})`} />
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="16"
              stroke="#ffffff"
              strokeOpacity="0.72"
              strokeWidth="6.5"
            />
          </pattern>
        )}

        {specimen.pattern === 'dotted' && (
          <pattern
            id={patId}
            width="17"
            height="17"
            patternUnits="userSpaceOnUse"
          >
            <rect width="17" height="17" fill={`url(#${gradId})`} />
            <circle
              cx="8.5"
              cy="8.5"
              r="3.8"
              fill="#ffffff"
              fillOpacity="0.85"
            />
          </pattern>
        )}
      </defs>

      {/* Extruded 3D candy base lip */}
      <polygon
        points={basePoints}
        fill={palette.rim}
        stroke="#1e2430"
        strokeWidth="5.5"
        strokeLinejoin="round"
      />

      {/* Main glossy top candy face */}
      <polygon
        points={facePoints}
        fill={
          isOutline
            ? '#fffdf7'
            : specimen.pattern === 'solid'
              ? `url(#${gradId})`
              : `url(#${patId})`
        }
        stroke="#1e2430"
        strokeWidth="5.5"
        strokeLinejoin="round"
      />

      {/* Hollow candy ring styling for outline pieces */}
      {isOutline ? (
        <>
          <polygon
            points={facePoints}
            fill="none"
            stroke={palette.bottom}
            strokeWidth="8"
            strokeLinejoin="round"
            clipPath={`url(#${clipId})`}
          />
          <polygon
            points={innerPoints}
            fill="#fffdf7"
            stroke="#1e2430"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <>
          {/* Inner jewel facet */}
          <polygon
            points={innerPoints}
            fill="none"
            stroke={palette.accent}
            strokeOpacity="0.55"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Curved jelly specular gloss on upper half */}
          <ellipse
            cx="48"
            cy="31"
            rx="26"
            ry="13"
            fill={`url(#${glossId})`}
            clipPath={`url(#${clipId})`}
          />
          <ellipse
            cx="38"
            cy="27"
            rx="7"
            ry="3.5"
            transform="rotate(-18 38 27)"
            fill="#ffffff"
            fillOpacity="0.88"
            clipPath={`url(#${clipId})`}
          />
        </>
      )}
    </svg>
  );
};

export const SpecimenGlyph = ({
  specimen,
  size = 'md',
}: SpecimenGlyphProps) => {
  switch (specimen.family) {
    case 'shapes':
      return <ShapeGlyph specimen={specimen} size={size} />;
    case 'numbers':
      return (
        <span
          className={`font-display font-extrabold tracking-tight text-ink tabular-nums ${NUMBER_CLASSES[size]}`}
        >
          {specimen.value}
        </span>
      );
    case 'words':
      return (
        <span
          className={`font-display font-bold uppercase tracking-[0.08em] text-ink ${WORD_CLASSES[size]}`}
        >
          {specimen.text}
        </span>
      );
    case 'objects':
      return (
        <span
          role="img"
          aria-label={specimen.label}
          className={EMOJI_CLASSES[size]}
        >
          {specimen.emoji}
        </span>
      );
    case 'symbols':
      return (
        <span
          aria-hidden="true"
          className={`font-display font-bold text-ink ${SYMBOL_CLASSES[size]}`}
        >
          {specimen.glyph}
        </span>
      );
  }
};
