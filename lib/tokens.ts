import type { PaletteToken, Token } from './types';

/**
 * The FIXED candidate token palette: the union of every token the grammar can
 * ever permit. Constrained decoding masks a model's logits down to a permitted
 * subset of its vocabulary; here this small palette stands in for that vocabulary.
 *
 * Single source of truth — components render exactly these, and the grammar only
 * ever returns tokens from this set.
 */

export const REASON_WORDS: readonly Token[] = [
  'the',
  'tone',
  'is',
  'clearly',
  'quite',
  'upbeat',
  'gloomy',
  'mixed',
  'overall',
];

export const ENUM_LITERALS: readonly Token[] = ['positive', 'negative', 'neutral'];

export const DIGITS: readonly Token[] = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

export const SPACE: Token = ' ';

export const PALETTE: readonly PaletteToken[] = [
  // Structural JSON tokens.
  { token: '{', label: '{', category: 'structural' },
  { token: '}', label: '}', category: 'structural' },
  { token: '"', label: '"', category: 'structural' },
  { token: ':', label: ':', category: 'structural' },
  { token: ',', label: ',', category: 'structural' },
  // Schema key names.
  { token: 'reasoning', label: 'reasoning', category: 'key' },
  { token: 'sentiment', label: 'sentiment', category: 'key' },
  { token: 'confidence', label: 'confidence', category: 'key' },
  // Enum literals for sentiment.
  { token: 'positive', label: 'positive', category: 'enum' },
  { token: 'negative', label: 'negative', category: 'enum' },
  { token: 'neutral', label: 'neutral', category: 'enum' },
  // Demo vocabulary for the reasoning string.
  ...REASON_WORDS.map((w): PaletteToken => ({ token: w, label: w, category: 'word' })),
  { token: SPACE, label: '␣', category: 'word' },
  // Number building blocks.
  ...DIGITS.map((d): PaletteToken => ({ token: d, label: d, category: 'digit' })),
  { token: '.', label: '.', category: 'digit' },
];

/** Fast lookup from token string to its palette metadata. */
export const TOKEN_META: ReadonlyMap<Token, PaletteToken> = new Map(
  PALETTE.map((p) => [p.token, p]),
);
