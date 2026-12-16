import type { SpecimenFamily } from '../../shared/exception';

export type FamilyMeta = {
  key: SpecimenFamily;
  label: string;
  shortLabel: string;
  /** Compact text glyph used on dials and badges. */
  icon: string;
};

/** Order in which daily challenges rotate through the families. */
export const FAMILY_ROTATION: readonly SpecimenFamily[] = [
  'shapes',
  'numbers',
  'words',
  'objects',
  'symbols',
];

export const FAMILY_META: Record<SpecimenFamily, FamilyMeta> = {
  shapes: {
    key: 'shapes',
    label: 'Shapes & Patterns',
    shortLabel: 'Shapes',
    icon: '◆',
  },
  numbers: {
    key: 'numbers',
    label: 'Numbers & Sequences',
    shortLabel: 'Numbers',
    icon: '#',
  },
  words: {
    key: 'words',
    label: 'Words & Letters',
    shortLabel: 'Words',
    icon: 'Aa',
  },
  objects: {
    key: 'objects',
    label: 'Everyday Objects',
    shortLabel: 'Objects',
    icon: '⌂',
  },
  symbols: {
    key: 'symbols',
    label: 'Symbols & Sequences',
    shortLabel: 'Symbols',
    icon: '✶',
  },
};
