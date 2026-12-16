import type {
  NumberSpecimen,
  ObjectSpecimen,
  PublicChallengeData,
  ShapePattern,
  ShapeSpecimen,
  Specimen,
  SpecimenFamily,
  SymbolSpecimen,
  WordSpecimen,
} from '../../shared/exception';
import type { DailyChallenge } from './types';

const LAUNCH_DATE_UTC = Date.UTC(2026, 11, 7); // 2026-12-07 => Case #1
const DAY_MS = 24 * 60 * 60 * 1000;

const POLYGON_NAMES: Record<number, string> = {
  3: 'Triangle',
  4: 'Square',
  5: 'Pentagon',
  6: 'Hexagon',
  7: 'Heptagon',
  8: 'Octagon',
  9: 'Nonagon',
  10: 'Decagon',
};

const TEXT = '\uFE0E';

const num = (id: string, value: string): NumberSpecimen => ({
  id,
  family: 'numbers',
  value,
  label: value,
});

const shape = (
  id: string,
  sides: number,
  pattern: ShapePattern
): ShapeSpecimen => ({
  id,
  family: 'shapes',
  sides,
  pattern,
  label: `${POLYGON_NAMES[sides] ?? `${sides}-sided`}, ${pattern}`,
});

const word = (id: string, text: string): WordSpecimen => ({
  id,
  family: 'words',
  text,
  label: text,
});

const object = (id: string, emoji: string, name: string): ObjectSpecimen => ({
  id,
  family: 'objects',
  emoji,
  label: name,
});

const symbol = (id: string, glyph: string, name: string): SymbolSpecimen => ({
  id,
  family: 'symbols',
  glyph,
  label: name,
});

// --- Deterministic server-side rule evaluators ---

const hasAlternatingDigitParity = (specimen: Specimen): boolean => {
  if (specimen.family !== 'numbers') return false;
  const digits = specimen.value;
  if (digits.length < 2 || !/^\d+$/.test(digits)) return false;
  for (let i = 1; i < digits.length; i += 1) {
    if (Number(digits[i - 1]) % 2 === Number(digits[i]) % 2) return false;
  }
  return true;
};

const isPalindromeNumber = (specimen: Specimen): boolean => {
  if (specimen.family !== 'numbers') return false;
  const digits = specimen.value;
  if (digits.length < 2 || !/^\d+$/.test(digits)) return false;
  return digits === digits.split('').reverse().join('');
};

const hasEvenSides = (specimen: Specimen): boolean =>
  specimen.family === 'shapes' && specimen.sides % 2 === 0;

const hasInteriorPattern = (specimen: Specimen): boolean =>
  specimen.family === 'shapes' &&
  (specimen.pattern === 'striped' || specimen.pattern === 'dotted');

const hasAlphabeticalLetters = (specimen: Specimen): boolean => {
  if (specimen.family !== 'words') return false;
  const upper = specimen.text.toUpperCase();
  if (upper.length < 2) return false;
  for (let i = 1; i < upper.length; i += 1) {
    if (upper.charCodeAt(i) <= upper.charCodeAt(i - 1)) return false;
  }
  return true;
};

const hasDoubleLetter = (specimen: Specimen): boolean =>
  specimen.family === 'words' && /([a-z])\1/i.test(specimen.text);

const ROUND_OBJECTS = new Set([
  '🍩',
  '🪙',
  '⚽',
  '🍊',
  '🥯',
  '💿',
  '🍪',
  '🧭',
]);

const isRoundObject = (specimen: Specimen): boolean =>
  specimen.family === 'objects' && ROUND_OBJECTS.has(specimen.emoji);

const EDIBLE_OBJECTS = new Set([
  '🍎',
  '🥐',
  '🍕',
  '🧀',
  '🍓',
  '🥨',
  '🥑',
  '🧁',
]);

const isEdibleObject = (specimen: Specimen): boolean =>
  specimen.family === 'objects' && EDIBLE_OBJECTS.has(specimen.emoji);

const SYMMETRIC_SYMBOLS = new Set([
  `♥${TEXT}`,
  '✚',
  '☆',
  'Ω',
  `♦${TEXT}`,
  'Ψ',
  '▲',
  '∞',
]);

const isMirrorSymmetricSymbol = (specimen: Specimen): boolean =>
  specimen.family === 'symbols' && SYMMETRIC_SYMBOLS.has(specimen.glyph);

const ENCLOSED_LOOP_SYMBOLS = new Set([
  '○',
  '∞',
  '△',
  '◇',
  '©',
  '⊕',
  '⬡',
  '®',
]);

const hasEnclosedLoopSymbol = (specimen: Specimen): boolean =>
  specimen.family === 'symbols' && ENCLOSED_LOOP_SYMBOLS.has(specimen.glyph);

const hasStrictlyIncreasingDigits = (specimen: Specimen): boolean => {
  if (specimen.family !== 'numbers') return false;
  const digits = specimen.value;
  if (digits.length < 2 || !/^\d+$/.test(digits)) return false;
  for (let i = 1; i < digits.length; i += 1) {
    if (digits.charCodeAt(i) <= digits.charCodeAt(i - 1)) return false;
  }
  return true;
};

const hasMatchingOuterDigits = (specimen: Specimen): boolean => {
  if (specimen.family !== 'numbers') return false;
  const digits = specimen.value;
  return digits.length >= 2 && digits[0] === digits[digits.length - 1];
};

const hasEvenSidesAndNotSolid = (specimen: Specimen): boolean =>
  specimen.family === 'shapes' &&
  specimen.sides % 2 === 0 &&
  specimen.pattern !== 'solid';

const isSolidOrTriangle = (specimen: Specimen): boolean =>
  specimen.family === 'shapes' &&
  (specimen.pattern === 'solid' || specimen.sides === 3);

const hasSameStartAndEndLetter = (specimen: Specimen): boolean => {
  if (specimen.family !== 'words') return false;
  const upper = specimen.text.toUpperCase();
  return upper.length >= 2 && upper[0] === upper[upper.length - 1];
};

const hasExactlyTwoVowels = (specimen: Specimen): boolean => {
  if (specimen.family !== 'words') return false;
  const matches = specimen.text.match(/[aeiou]/gi);
  return (matches?.length ?? 0) === 2;
};

const LIVING_NATURE_OBJECTS = new Set([
  '🌲',
  '🦋',
  '🍄',
  '🌵',
  '🌻',
  '🐝',
  '🐢',
  '🍁',
]);

const isLivingNatureObject = (specimen: Specimen): boolean =>
  specimen.family === 'objects' && LIVING_NATURE_OBJECTS.has(specimen.emoji);

const WHEELED_OBJECTS = new Set([
  '🚗',
  '🚲',
  '🚌',
  '🛴',
  '🚂',
  '🛒',
  '🚕',
  '🛵',
]);

const isWheeledObject = (specimen: Specimen): boolean =>
  specimen.family === 'objects' && WHEELED_OBJECTS.has(specimen.emoji);

const STRAIGHT_LINE_SYMBOLS = new Set([
  '▲',
  '✚',
  '☆',
  '△',
  '✕',
  '→',
  '⬡',
  '◇',
]);

const isStraightLineSymbol = (specimen: Specimen): boolean =>
  specimen.family === 'symbols' && STRAIGHT_LINE_SYMBOLS.has(specimen.glyph);

const MATH_SYMBOLS = new Set(['+', '÷', '×', '=', '√', '≠', '−', '≤']);

const isMathSymbol = (specimen: Specimen): boolean =>
  specimen.family === 'symbols' && MATH_SYMBOLS.has(specimen.glyph);

type ChallengeTemplate = Omit<DailyChallenge, 'id' | 'number' | 'date'>;

const CHALLENGE_TEMPLATES: readonly ChallengeTemplate[] = [
  // 1. Numbers — Alternating Parity
  {
    family: 'numbers',
    briefing:
      'Feed a number into the machine to see which digits belong.',
    hint: 'Check whether neighboring digits switch between odd and even.',
    seeds: {
      accepted: [num('num-seed-1', '274'), num('num-seed-2', '5816')],
      rejected: [num('num-seed-3', '248'), num('num-seed-4', '351')],
    },
    specimens: [
      num('num-1', '836'),
      num('num-2', '1357'),
      num('num-3', '92'),
      num('num-4', '1247'),
      num('num-5', '7418'),
      num('num-6', '6114'),
      num('num-7', '50'),
      num('num-8', '409'),
    ],
    examSpecimens: [
      num('num-exam-1', '47'),
      num('num-exam-2', '268'),
      num('num-exam-3', '3094'),
      num('num-exam-4', '8552'),
    ],
    maxExamAttempts: 2,
    ruleId: 'numbers-alternating-digit-parity',
    ruleTitle: 'Alternating Odd & Even Digits',
    ruleExplanation:
      'Every neighboring pair of digits must switch between odd and even. Two odd or two even digits cannot sit side by side.',
    evaluate: hasAlternatingDigitParity,
  },
  // 2. Shapes — Even Sides (3, 4, 5, 6 sides only for instant visual clarity)
  {
    family: 'shapes',
    briefing:
      'Look closely at the shape itself, not just its pattern.',
    hint: 'Count the sides on each shape and ignore the fill pattern.',
    seeds: {
      accepted: [shape('sh1-s1', 4, 'solid'), shape('sh1-s2', 6, 'striped')],
      rejected: [shape('sh1-s3', 3, 'solid'), shape('sh1-s4', 5, 'dotted')],
    },
    specimens: [
      shape('sh1-1', 4, 'dotted'),
      shape('sh1-2', 3, 'striped'),
      shape('sh1-3', 6, 'outline'),
      shape('sh1-4', 5, 'solid'),
      shape('sh1-5', 4, 'outline'),
      shape('sh1-6', 3, 'dotted'),
      shape('sh1-7', 6, 'solid'),
      shape('sh1-8', 5, 'striped'),
    ],
    examSpecimens: [
      shape('sh1-e1', 4, 'striped'),
      shape('sh1-e2', 3, 'outline'),
      shape('sh1-e3', 6, 'dotted'),
      shape('sh1-e4', 5, 'outline'),
    ],
    maxExamAttempts: 2,
    ruleId: 'shapes-even-sides',
    ruleTitle: 'Even Number of Sides',
    ruleExplanation:
      'Only shapes with an even number of sides (4-sided Squares and 6-sided Hexagons) are accepted. Fill patterns do not matter.',
    evaluate: hasEvenSides,
  },
  // 3. Words — Alphabetical Letters
  {
    family: 'words',
    briefing:
      'Look at the letters inside each word rather than its meaning.',
    hint: 'Compare the alphabetical order of each letter from left to right.',
    seeds: {
      accepted: [word('wo1-s1', 'GHOST'), word('wo1-s2', 'BEFIT')],
      rejected: [word('wo1-s3', 'STONE'), word('wo1-s4', 'PLANET')],
    },
    specimens: [
      word('wo1-1', 'ALMOST'),
      word('wo1-2', 'ZEBRA'),
      word('wo1-3', 'CHINTZ'),
      word('wo1-4', 'ORBIT'),
      word('wo1-5', 'DIRT'),
      word('wo1-6', 'TRAIL'),
      word('wo1-7', 'BIJOU'),
      word('wo1-8', 'CANDLE'),
    ],
    examSpecimens: [
      word('wo1-e1', 'FIRST'),
      word('wo1-e2', 'CRISP'),
      word('wo1-e3', 'BELOW'),
      word('wo1-e4', 'APPLE'),
    ],
    maxExamAttempts: 2,
    ruleId: 'words-strictly-alphabetical',
    ruleTitle: 'Letters in Alphabetical Order',
    ruleExplanation:
      'Every letter in the word must come strictly later in the alphabet than the letter before it.',
    evaluate: hasAlphabeticalLetters,
  },
  // 4. Objects — Round Things
  {
    family: 'objects',
    briefing:
      'Everyday items from around the house. The contraption has picky tastes.',
    hint: 'Think about the physical outline or shape of each object.',
    seeds: {
      accepted: [
        object('ob1-s1', '🍩', 'Doughnut'),
        object('ob1-s2', '🪙', 'Coin'),
      ],
      rejected: [
        object('ob1-s3', '🔑', 'Key'),
        object('ob1-s4', '✏️', 'Pencil'),
      ],
    },
    specimens: [
      object('ob1-1', '⚽', 'Football'),
      object('ob1-2', '📏', 'Ruler'),
      object('ob1-3', '🍊', 'Orange'),
      object('ob1-4', '🧦', 'Sock'),
      object('ob1-5', '🥯', 'Bagel'),
      object('ob1-6', '📎', 'Paperclip'),
      object('ob1-7', '💿', 'Disc'),
      object('ob1-8', '🔨', 'Hammer'),
    ],
    examSpecimens: [
      object('ob1-e1', '🍪', 'Cookie'),
      object('ob1-e2', '✂️', 'Scissors'),
      object('ob1-e3', '🧭', 'Compass'),
      object('ob1-e4', '🪥', 'Toothbrush'),
    ],
    maxExamAttempts: 2,
    ruleId: 'objects-round-shape',
    ruleTitle: 'Round or Circular Objects',
    ruleExplanation:
      'The contraption only accepts everyday objects that are round or circular in shape.',
    evaluate: isRoundObject,
  },
  // 5. Symbols — Mirror Symmetry
  {
    family: 'symbols',
    briefing:
      'Old marks and curious signs. Look closely at how each symbol is drawn.',
    hint: 'Imagine folding each symbol vertically down the middle.',
    seeds: {
      accepted: [
        symbol('sy1-s1', `♥${TEXT}`, 'Heart'),
        symbol('sy1-s2', '✚', 'Cross'),
      ],
      rejected: [
        symbol('sy1-s3', '♪', 'Note'),
        symbol('sy1-s4', '§', 'Section'),
      ],
    },
    specimens: [
      symbol('sy1-1', '☆', 'Star'),
      symbol('sy1-2', '&', 'Ampersand'),
      symbol('sy1-3', 'Ω', 'Omega'),
      symbol('sy1-4', '?', 'Question'),
      symbol('sy1-5', `♦${TEXT}`, 'Diamond'),
      symbol('sy1-6', '¶', 'Pilcrow'),
      symbol('sy1-7', 'Ψ', 'Psi'),
      symbol('sy1-8', '→', 'Arrow'),
    ],
    examSpecimens: [
      symbol('sy1-e1', '▲', 'Triangle'),
      symbol('sy1-e2', '%', 'Percent'),
      symbol('sy1-e3', '∞', 'Infinity'),
      symbol('sy1-e4', '£', 'Pound'),
    ],
    maxExamAttempts: 2,
    ruleId: 'symbols-mirror-symmetric',
    ruleTitle: 'Left-Right Mirror Symmetry',
    ruleExplanation:
      'Only symbols whose left half is a mirror image of their right half are accepted.',
    evaluate: isMirrorSymmetricSymbol,
  },
  // 6. Numbers — Palindromes
  {
    family: 'numbers',
    briefing:
      'Try a few numbers. The machine reads them in an unusual way.',
    hint: 'Try reading each number backwards from right to left.',
    seeds: {
      accepted: [num('nu2-s1', '383'), num('nu2-s2', '4004')],
      rejected: [num('nu2-s3', '384'), num('nu2-s4', '1223')],
    },
    specimens: [
      num('nu2-1', '717'),
      num('nu2-2', '567'),
      num('nu2-3', '88'),
      num('nu2-4', '4924'),
      num('nu2-5', '12321'),
      num('nu2-6', '9090'),
      num('nu2-7', '606'),
      num('nu2-8', '7112'),
    ],
    examSpecimens: [
      num('nu2-e1', '545'),
      num('nu2-e2', '3114'),
      num('nu2-e3', '9009'),
      num('nu2-e4', '2443'),
    ],
    maxExamAttempts: 2,
    ruleId: 'numbers-palindrome',
    ruleTitle: 'Palindrome Numbers',
    ruleExplanation:
      'Accepted numbers read the exact same forwards and backwards.',
    evaluate: isPalindromeNumber,
  },
  // 7. Shapes — Interior Pattern (3, 4, 5, 6 sides only)
  {
    family: 'shapes',
    briefing:
      'This time, counting corners will not save you. Look inside each shape.',
    hint: 'Focus on whether the inside of the shape has stripes or dots.',
    seeds: {
      accepted: [shape('sh2-s1', 3, 'striped'), shape('sh2-s2', 6, 'dotted')],
      rejected: [shape('sh2-s3', 4, 'solid'), shape('sh2-s4', 5, 'outline')],
    },
    specimens: [
      shape('sh2-1', 4, 'dotted'),
      shape('sh2-2', 3, 'outline'),
      shape('sh2-3', 6, 'striped'),
      shape('sh2-4', 5, 'solid'),
      shape('sh2-5', 5, 'dotted'),
      shape('sh2-6', 4, 'outline'),
      shape('sh2-7', 4, 'striped'),
      shape('sh2-8', 6, 'solid'),
    ],
    examSpecimens: [
      shape('sh2-e1', 5, 'striped'),
      shape('sh2-e2', 3, 'solid'),
      shape('sh2-e3', 3, 'dotted'),
      shape('sh2-e4', 6, 'outline'),
    ],
    maxExamAttempts: 2,
    ruleId: 'shapes-interior-pattern',
    ruleTitle: 'Striped or Dotted Fill',
    ruleExplanation:
      'Only shapes with stripes or dots inside are accepted. Solid fills and outlines are rejected.',
    evaluate: hasInteriorPattern,
  },
  // 8. Words — Double Letters
  {
    family: 'words',
    briefing:
      'Feed the machine a few words and look for a repeating quirk.',
    hint: 'Look for two identical letters standing right next to each other.',
    seeds: {
      accepted: [word('wo2-s1', 'COFFEE'), word('wo2-s2', 'BALLOON')],
      rejected: [word('wo2-s3', 'PLANET'), word('wo2-s4', 'TIGER')],
    },
    specimens: [
      word('wo2-1', 'PUZZLE'),
      word('wo2-2', 'MARKET'),
      word('wo2-3', 'RIBBON'),
      word('wo2-4', 'GARDEN'),
      word('wo2-5', 'KITTEN'),
      word('wo2-6', 'SILVER'),
      word('wo2-7', 'MUFFIN'),
      word('wo2-8', 'BRIDGE'),
    ],
    examSpecimens: [
      word('wo2-e1', 'HAMMER'),
      word('wo2-e2', 'CANDLE'),
      word('wo2-e3', 'PEPPER'),
      word('wo2-e4', 'BRANCH'),
    ],
    maxExamAttempts: 2,
    ruleId: 'words-double-letter',
    ruleTitle: 'Contains a Double Letter',
    ruleExplanation:
      'Accepted words contain at least one pair of identical letters right next to each other (like ZZ, BB, or TT).',
    evaluate: hasDoubleLetter,
  },
  // 9. Objects — Edible Items
  {
    family: 'objects',
    briefing:
      'Test a few everyday items to see what passes inspection.',
    hint: 'Ask yourself: could you eat it for lunch?',
    seeds: {
      accepted: [
        object('ob2-s1', '🍎', 'Apple'),
        object('ob2-s2', '🥐', 'Croissant'),
      ],
      rejected: [
        object('ob2-s3', '🪑', 'Chair'),
        object('ob2-s4', '🎈', 'Balloon'),
      ],
    },
    specimens: [
      object('ob2-1', '🍕', 'Pizza'),
      object('ob2-2', '👟', 'Sneaker'),
      object('ob2-3', '🧀', 'Cheese'),
      object('ob2-4', '🎸', 'Guitar'),
      object('ob2-5', '🍓', 'Berry'),
      object('ob2-6', '⏰', 'Clock'),
      object('ob2-7', '🥨', 'Pretzel'),
      object('ob2-8', '🔦', 'Torch'),
    ],
    examSpecimens: [
      object('ob2-e1', '🥑', 'Avocado'),
      object('ob2-e2', '🧤', 'Glove'),
      object('ob2-e3', '🧁', 'Cupcake'),
      object('ob2-e4', '🧲', 'Magnet'),
    ],
    maxExamAttempts: 2,
    ruleId: 'objects-edible',
    ruleTitle: 'Something You Can Eat',
    ruleExplanation:
      'The contraption only accepts edible food items and rejects non-food objects.',
    evaluate: isEdibleObject,
  },
  // 10. Symbols — Enclosed Loops
  {
    family: 'symbols',
    briefing:
      'Look at the geometry of each mark. Some trap space inside; others stay open.',
    hint: 'Check if the symbol forms a closed loop or hole inside it.',
    seeds: {
      accepted: [symbol('sy2-s1', '○', 'Circle'), symbol('sy2-s2', '∞', 'Infinity')],
      rejected: [symbol('sy2-s3', '✚', 'Cross'), symbol('sy2-s4', '→', 'Arrow')],
    },
    specimens: [
      symbol('sy2-1', '△', 'Triangle'),
      symbol('sy2-2', '✕', 'Multiply'),
      symbol('sy2-3', '◇', 'Diamond'),
      symbol('sy2-4', '≠', 'Not equal'),
      symbol('sy2-5', '©', 'Copyright'),
      symbol('sy2-6', '√', 'Root'),
      symbol('sy2-7', '⊕', 'Target'),
      symbol('sy2-8', '↑', 'Up arrow'),
    ],
    examSpecimens: [
      symbol('sy2-e1', '⬡', 'Hexagon'),
      symbol('sy2-e2', '~', 'Tilde'),
      symbol('sy2-e3', '®', 'Registered'),
      symbol('sy2-e4', '÷', 'Divide'),
    ],
    maxExamAttempts: 2,
    ruleId: 'symbols-enclosed-loop',
    ruleTitle: 'Contains a Closed Loop',
    ruleExplanation:
      'Only symbols that enclose at least one completely closed loop or hole are accepted.',
    evaluate: hasEnclosedLoopSymbol,
  },
  // 11. Numbers — Strictly Increasing Digits
  {
    family: 'numbers',
    briefing: 'Read each number from left to right to spot what belongs.',
    hint: 'Compare each digit to the one right before it.',
    seeds: {
      accepted: [num('nu3-s1', '147'), num('nu3-s2', '2589')],
      rejected: [num('nu3-s3', '341'), num('nu3-s4', '90')],
    },
    specimens: [
      num('nu3-1', '36'),
      num('nu3-2', '63'),
      num('nu3-3', '1234'),
      num('nu3-4', '445'),
      num('nu3-5', '279'),
      num('nu3-6', '512'),
      num('nu3-7', '1358'),
      num('nu3-8', '820'),
    ],
    examSpecimens: [
      num('nu3-e1', '468'),
      num('nu3-e2', '542'),
      num('nu3-e3', '159'),
      num('nu3-e4', '227'),
    ],
    maxExamAttempts: 2,
    ruleId: 'numbers-strictly-increasing',
    ruleTitle: 'Strictly Increasing Digits',
    ruleExplanation:
      'Each digit from left to right must be strictly larger than the digit before it.',
    evaluate: hasStrictlyIncreasingDigits,
  },
  // 12. Shapes — Even Sides AND Not Solid
  {
    family: 'shapes',
    briefing: 'This rule checks two things at once: shape and fill.',
    hint: 'Count the sides, and also check whether the shape is solid.',
    seeds: {
      accepted: [shape('sh3-s1', 4, 'striped'), shape('sh3-s2', 6, 'dotted')],
      rejected: [shape('sh3-s3', 4, 'solid'), shape('sh3-s4', 3, 'striped')],
    },
    specimens: [
      shape('sh3-1', 6, 'outline'),
      shape('sh3-2', 6, 'solid'),
      shape('sh3-3', 4, 'dotted'),
      shape('sh3-4', 5, 'dotted'),
      shape('sh3-5', 6, 'striped'),
      shape('sh3-6', 3, 'outline'),
      shape('sh3-7', 4, 'outline'),
      shape('sh3-8', 5, 'solid'),
    ],
    examSpecimens: [
      shape('sh3-e1', 4, 'striped'),
      shape('sh3-e2', 4, 'solid'),
      shape('sh3-e3', 6, 'outline'),
      shape('sh3-e4', 5, 'striped'),
    ],
    maxExamAttempts: 2,
    ruleId: 'shapes-even-not-solid',
    ruleTitle: 'Even Sides & Not Solid',
    ruleExplanation:
      'Accepted shapes must have an even number of sides (4 or 6) AND cannot be solid-filled.',
    evaluate: hasEvenSidesAndNotSolid,
  },
  // 13. Words — Same First & Last Letter
  {
    family: 'words',
    briefing: 'Pay attention to the edges of each word.',
    hint: 'Compare the very first letter with the very last letter.',
    seeds: {
      accepted: [word('wo3-s1', 'LEVEL'), word('wo3-s2', 'WINDOW')],
      rejected: [word('wo3-s3', 'OCEAN'), word('wo3-s4', 'CANDLE')],
    },
    specimens: [
      word('wo3-1', 'RADAR'),
      word('wo3-2', 'PLANET'),
      word('wo3-3', 'TART'),
      word('wo3-4', 'TIGER'),
      word('wo3-5', 'COMIC'),
      word('wo3-6', 'BREAD'),
      word('wo3-7', 'ROAR'),
      word('wo3-8', 'CLOUD'),
    ],
    examSpecimens: [
      word('wo3-e1', 'EAGLE'),
      word('wo3-e2', 'STONE'),
      word('wo3-e3', 'NOON'),
      word('wo3-e4', 'MUSIC'),
    ],
    maxExamAttempts: 2,
    ruleId: 'words-same-first-last',
    ruleTitle: 'Matching First & Last Letter',
    ruleExplanation:
      'Every accepted word begins and ends with the exact same letter.',
    evaluate: hasSameStartAndEndLetter,
  },
  // 14. Objects — Living Things in Nature
  {
    family: 'objects',
    briefing: 'Sort what belongs in nature from what is made by hand.',
    hint: 'Check whether each item is a living plant or creature.',
    seeds: {
      accepted: [
        object('ob3-s1', '🌲', 'Pine'),
        object('ob3-s2', '🦋', 'Butterfly'),
      ],
      rejected: [
        object('ob3-s3', '🔑', 'Key'),
        object('ob3-s4', '⏰', 'Clock'),
      ],
    },
    specimens: [
      object('ob3-1', '🍄', 'Mushroom'),
      object('ob3-2', '🔨', 'Hammer'),
      object('ob3-3', '🌵', 'Cactus'),
      object('ob3-4', '🎸', 'Guitar'),
      object('ob3-5', '🌻', 'Sunflower'),
      object('ob3-6', '📎', 'Paperclip'),
      object('ob3-7', '🐝', 'Bee'),
      object('ob3-8', '👟', 'Sneaker'),
    ],
    examSpecimens: [
      object('ob3-e1', '🐢', 'Turtle'),
      object('ob3-e2', '✂️', 'Scissors'),
      object('ob3-e3', '🍁', 'Leaf'),
      object('ob3-e4', '🧲', 'Magnet'),
    ],
    maxExamAttempts: 2,
    ruleId: 'objects-living-nature',
    ruleTitle: 'Living Things',
    ruleExplanation:
      'Only living plants, fungi, and animals are accepted. Man-made tools and objects are rejected.',
    evaluate: isLivingNatureObject,
  },
  // 15. Symbols — Straight Lines Only
  {
    family: 'symbols',
    briefing: 'Inspect the strokes that make up each mark.',
    hint: 'Look for symbols drawn with straight lines only, with no curves.',
    seeds: {
      accepted: [
        symbol('sy3-s1', '▲', 'Triangle'),
        symbol('sy3-s2', '✚', 'Cross'),
      ],
      rejected: [
        symbol('sy3-s3', '○', 'Circle'),
        symbol('sy3-s4', '∞', 'Infinity'),
      ],
    },
    specimens: [
      symbol('sy3-1', '☆', 'Star'),
      symbol('sy3-2', 'Ω', 'Omega'),
      symbol('sy3-3', '△', 'Delta'),
      symbol('sy3-4', '&', 'Ampersand'),
      symbol('sy3-5', '✕', 'Multiply'),
      symbol('sy3-6', '?', 'Question'),
      symbol('sy3-7', '→', 'Arrow'),
      symbol('sy3-8', '©', 'Copyright'),
    ],
    examSpecimens: [
      symbol('sy3-e1', '⬡', 'Hexagon'),
      symbol('sy3-e2', '§', 'Section'),
      symbol('sy3-e3', '◇', 'Diamond'),
      symbol('sy3-e4', '~', 'Tilde'),
    ],
    maxExamAttempts: 2,
    ruleId: 'symbols-straight-lines',
    ruleTitle: 'Straight Lines Only',
    ruleExplanation:
      'Only symbols built purely from straight segments (zero curved lines) are accepted.',
    evaluate: isStraightLineSymbol,
  },
  // 16. Numbers — Matching Outer Digits
  {
    family: 'numbers',
    briefing: 'The middle digits do not matter today. Look at the ends.',
    hint: 'Compare the first digit and the last digit.',
    seeds: {
      accepted: [num('nu4-s1', '4194'), num('nu4-s2', '737')],
      rejected: [num('nu4-s3', '4195'), num('nu4-s4', '283')],
    },
    specimens: [
      num('nu4-1', '5025'),
      num('nu4-2', '5026'),
      num('nu4-3', '88'),
      num('nu4-4', '89'),
      num('nu4-5', '3143'),
      num('nu4-6', '1234'),
      num('nu4-7', '919'),
      num('nu4-8', '702'),
    ],
    examSpecimens: [
      num('nu4-e1', '616'),
      num('nu4-e2', '617'),
      num('nu4-e3', '2902'),
      num('nu4-e4', '3412'),
    ],
    maxExamAttempts: 2,
    ruleId: 'numbers-matching-outer-digits',
    ruleTitle: 'Same First & Last Digit',
    ruleExplanation:
      'Accepted numbers start and end with the exact same digit.',
    evaluate: hasMatchingOuterDigits,
  },
  // 17. Shapes — Solid Fill OR Triangle
  {
    family: 'shapes',
    briefing: 'Two different traits can earn a pass today.',
    hint: 'Check if a piece is solid-filled OR has 3 sides.',
    seeds: {
      accepted: [shape('sh4-s1', 4, 'solid'), shape('sh4-s2', 3, 'dotted')],
      rejected: [shape('sh4-s3', 4, 'dotted'), shape('sh4-s4', 6, 'striped')],
    },
    specimens: [
      shape('sh4-1', 6, 'solid'),
      shape('sh4-2', 5, 'dotted'),
      shape('sh4-3', 3, 'striped'),
      shape('sh4-4', 4, 'striped'),
      shape('sh4-5', 5, 'solid'),
      shape('sh4-6', 6, 'outline'),
      shape('sh4-7', 3, 'outline'),
      shape('sh4-8', 5, 'striped'),
    ],
    examSpecimens: [
      shape('sh4-e1', 3, 'outline'),
      shape('sh4-e2', 4, 'dotted'),
      shape('sh4-e3', 6, 'solid'),
      shape('sh4-e4', 5, 'outline'),
    ],
    maxExamAttempts: 2,
    ruleId: 'shapes-solid-or-triangle',
    ruleTitle: 'Solid Fill or Triangle',
    ruleExplanation:
      'A shape is accepted if it has a solid fill OR if it is a 3-sided Triangle.',
    evaluate: isSolidOrTriangle,
  },
  // 18. Words — Exactly Two Vowels
  {
    family: 'words',
    briefing: 'Count the building blocks inside each word.',
    hint: 'Count how many vowels (A, E, I, O, U) appear in each word.',
    seeds: {
      accepted: [word('wo4-s1', 'PLANET'), word('wo4-s2', 'CLOUD')],
      rejected: [word('wo4-s3', 'BANANA'), word('wo4-s4', 'CRISP')],
    },
    specimens: [
      word('wo4-1', 'TIGER'),
      word('wo4-2', 'ORANGE'),
      word('wo4-3', 'BREAD'),
      word('wo4-4', 'FROST'),
      word('wo4-5', 'STONE'),
      word('wo4-6', 'CAMERA'),
      word('wo4-7', 'MUSIC'),
      word('wo4-8', 'BLINK'),
    ],
    examSpecimens: [
      word('wo4-e1', 'TRAIN'),
      word('wo4-e2', 'POTATO'),
      word('wo4-e3', 'SOLAR'),
      word('wo4-e4', 'STAMP'),
    ],
    maxExamAttempts: 2,
    ruleId: 'words-two-vowels',
    ruleTitle: 'Exactly Two Vowels',
    ruleExplanation:
      'Accepted words contain exactly two vowels (A, E, I, O, U), regardless of length.',
    evaluate: hasExactlyTwoVowels,
  },
  // 19. Objects — Things With Wheels
  {
    family: 'objects',
    briefing: 'Some of these move in a specific way.',
    hint: 'Think about how each object gets around.',
    seeds: {
      accepted: [object('ob4-s1', '🚗', 'Car'), object('ob4-s2', '🚲', 'Bike')],
      rejected: [
        object('ob4-s3', '⛵', 'Sailboat'),
        object('ob4-s4', '🚀', 'Rocket'),
      ],
    },
    specimens: [
      object('ob4-1', '🚌', 'Bus'),
      object('ob4-2', '🛶', 'Canoe'),
      object('ob4-3', '🛴', 'Scooter'),
      object('ob4-4', '🥾', 'Boot'),
      object('ob4-5', '🚂', 'Train'),
      object('ob4-6', '☂️', 'Umbrella'),
      object('ob4-7', '🛒', 'Cart'),
      object('ob4-8', '🪑', 'Chair'),
    ],
    examSpecimens: [
      object('ob4-e1', '🚕', 'Taxi'),
      object('ob4-e2', '📚', 'Books'),
      object('ob4-e3', '🛵', 'Moped'),
      object('ob4-e4', '🎸', 'Guitar'),
    ],
    maxExamAttempts: 2,
    ruleId: 'objects-wheeled',
    ruleTitle: 'Has Wheels',
    ruleExplanation:
      'Only objects that roll on wheels are accepted.',
    evaluate: isWheeledObject,
  },
  // 20. Symbols — Math Symbols
  {
    family: 'symbols',
    briefing: 'Where do these accepted marks belong?',
    hint: 'Think about which symbols belong on a calculator or equation.',
    seeds: {
      accepted: [symbol('sy4-s1', '+', 'Plus'), symbol('sy4-s2', '÷', 'Divide')],
      rejected: [
        symbol('sy4-s3', '☆', 'Star'),
        symbol('sy4-s4', '&', 'Ampersand'),
      ],
    },
    specimens: [
      symbol('sy4-1', '×', 'Multiply'),
      symbol('sy4-2', '?', 'Question'),
      symbol('sy4-3', '=', 'Equals'),
      symbol('sy4-4', '©', 'Copyright'),
      symbol('sy4-5', '√', 'Root'),
      symbol('sy4-6', '→', 'Arrow'),
      symbol('sy4-7', '≠', 'Not equal'),
      symbol('sy4-8', '§', 'Section'),
    ],
    examSpecimens: [
      symbol('sy4-e1', '−', 'Minus'),
      symbol('sy4-e2', '¶', 'Pilcrow'),
      symbol('sy4-e3', '≤', 'Less/Eq'),
      symbol('sy4-e4', '®', 'Registered'),
    ],
    maxExamAttempts: 2,
    ruleId: 'symbols-math',
    ruleTitle: 'Math & Equation Symbols',
    ruleExplanation:
      'Only mathematical operators and relations are accepted.',
    evaluate: isMathSymbol,
  },
];

const formatChallengeId = (number: number): string =>
  `EXC-${String(number).padStart(3, '0')}`;

const buildChallenge = (
  template: ChallengeTemplate,
  number: number,
  date: string
): DailyChallenge => ({
  ...template,
  id: formatChallengeId(number),
  number,
  date,
});

export const getAllCatalogChallenges = (): DailyChallenge[] =>
  CHALLENGE_TEMPLATES.map((template, index) => {
    const number = index + 1;
    const dayUtc = new Date(LAUNCH_DATE_UTC + index * DAY_MS);
    return buildChallenge(template, number, dayUtc.toISOString().slice(0, 10));
  });

export const getChallengeForDate = (date: Date): DailyChallenge => {
  const dayUtcMs = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate()
  );
  const number = Math.max(
    1,
    Math.floor((dayUtcMs - LAUNCH_DATE_UTC) / DAY_MS) + 1
  );
  const index = (number - 1) % CHALLENGE_TEMPLATES.length;
  const template = CHALLENGE_TEMPLATES[index] ?? CHALLENGE_TEMPLATES[0]!;
  const isoDate = new Date(dayUtcMs).toISOString().slice(0, 10);
  return buildChallenge(template, number, isoDate);
};

export const getActiveChallenge = (): DailyChallenge =>
  getChallengeForDate(new Date());

export const getBonusChallengeForFamily = (
  family: SpecimenFamily
): DailyChallenge | undefined => {
  const index = CHALLENGE_TEMPLATES.findIndex((t) => t.family === family);
  if (index === -1) return undefined;
  const template = CHALLENGE_TEMPLATES[index];
  if (!template) return undefined;
  const number = index + 1;
  const isoDate = new Date().toISOString().slice(0, 10);
  return {
    ...template,
    id: `BONUS-${family.toUpperCase()}`,
    number,
    date: isoDate,
  };
};

export const getChallengeById = (
  challengeId: string
): DailyChallenge | undefined => {
  const active = getActiveChallenge();
  if (active.id === challengeId) return active;

  const bonusMatch = /^BONUS-(SHAPES|NUMBERS|WORDS|OBJECTS|SYMBOLS)$/.exec(
    challengeId
  );
  if (bonusMatch) {
    const familyMap: Record<string, SpecimenFamily> = {
      SHAPES: 'shapes',
      NUMBERS: 'numbers',
      WORDS: 'words',
      OBJECTS: 'objects',
      SYMBOLS: 'symbols',
    };
    const family = familyMap[bonusMatch[1] ?? ''];
    return family ? getBonusChallengeForFamily(family) : undefined;
  }

  return undefined;
};

/**
 * Strips all private rule/evaluator fields so only public challenge data is
 * exposed to the frontend.
 */
export const toPublicChallengeData = (
  challenge: DailyChallenge
): PublicChallengeData => ({
  id: challenge.id,
  number: challenge.number,
  date: challenge.date,
  family: challenge.family,
  briefing: challenge.briefing,
  hint: challenge.hint,
  seeds: {
    accepted: [...challenge.seeds.accepted],
    rejected: [...challenge.seeds.rejected],
  },
  specimens: [...challenge.specimens],
  examSpecimens: [...challenge.examSpecimens],
  maxExamAttempts: challenge.maxExamAttempts,
});
