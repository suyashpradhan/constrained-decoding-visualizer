import type { FsmState, Token } from './types';
import { getValidTokens } from './grammar';

/**
 * Deterministic token picker for Step / auto-play. A real decoder would sample
 * from the model's masked distribution; with no model here we follow a fixed
 * plan so the demo builds a readable, terminating result. Crucially it only ever
 * returns a grammar-permitted token, so the output stays schema-valid.
 */

const TARGET_WORDS: readonly Token[] = ['the', 'tone', 'is', 'upbeat'];
const TARGET_SENTIMENT: Token = 'positive';

/** Count of complete words already placed in the reasoning value. */
function reasoningWordCount(output: string): number {
  const m = output.match(/"reasoning":"([^"]*)$/);
  if (!m || m[1] === undefined) return 0;
  return m[1].split(' ').filter((w) => w.length > 0).length;
}

export function pickStepToken(state: FsmState, output: string): Token | null {
  const valid = getValidTokens(state, output);
  if (valid.length === 0) return null;

  switch (state) {
    case 'V1_WORD': {
      const placed = reasoningWordCount(output);
      return TARGET_WORDS[Math.min(placed, TARGET_WORDS.length - 1)] ?? valid[0]!;
    }
    case 'V1_AFTER_WORD':
      // Close the string once the target sentence is complete, else add a space.
      return reasoningWordCount(output) >= TARGET_WORDS.length ? '"' : ' ';
    case 'V2_ENUM':
      return TARGET_SENTIMENT;
    case 'V3_START':
      return '0';
    case 'V3_ZERO':
      return '.';
    case 'V3_DOT':
      return '9';
    case 'V3_FRAC':
      return '}';
    default:
      // Single-option (forced) states: take the only permitted token.
      return valid[0]!;
  }
}
