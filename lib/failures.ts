import type { Token } from './types';

/**
 * Classic failure modes a real model produces when nothing constrains its
 * decoding. Each preset replaces the output with a complete, illustrative
 * example so the ValidityBadge can show exactly how it breaks. None of these is
 * reachable once the grammar mask is on — that's the whole point.
 */

const CANONICAL = '{"reasoning":"the tone is upbeat","sentiment":"positive","confidence":0.9}';

export interface Failure {
  readonly id: string;
  readonly label: string;
  readonly blurb: string;
  readonly output: string;
}

export const FAILURES: readonly Failure[] = [
  {
    id: 'fence',
    label: 'Markdown fence',
    blurb: 'Wraps the JSON in a ```json code block.',
    output: '```json\n' + CANONICAL + '\n```',
  },
  {
    id: 'preamble',
    label: 'Chatty preamble',
    blurb: 'Adds prose before the JSON.',
    output: 'Here is your data: ' + CANONICAL,
  },
  {
    id: 'trailing-comma',
    label: 'Trailing comma',
    blurb: 'Leaves a comma before the closing brace.',
    output: '{"reasoning":"the tone is upbeat","sentiment":"positive","confidence":0.9,}',
  },
  {
    id: 'unknown-field',
    label: 'Extra field',
    blurb: 'Invents a field the schema never declared.',
    output: '{"reasoning":"the tone is upbeat","sentiment":"positive","confidence":0.9,"foo":1}',
  },
];

/** The single empty token marker used when nothing is selected. */
export const EMPTY: Token = '';
