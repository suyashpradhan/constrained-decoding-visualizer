import type { FsmState, Token } from './types';
import { DIGITS, ENUM_LITERALS, REASON_WORDS, SPACE } from './tokens';

/**
 * THE GRAMMAR FSM.
 *
 * This is what makes structured outputs "structured": at every position we know
 * exactly which tokens keep the output a valid instance of the schema, and we
 * MASK everything else. A real constrained-decoding stack does this against the
 * model's full vocabulary by zeroing the probability of every forbidden token;
 * here we do it against a small palette, but the masking itself is real and
 * deterministic — not a simulated model.
 *
 * The schema being encoded:
 *   {
 *     "reasoning":  string,
 *     "sentiment":  "positive" | "negative" | "neutral",
 *     "confidence": number   // constrained to [0, 1]
 *   }
 *
 * The confidence number is grammar-constrained to the forms `0`, `0.<digits>`,
 * and `1`, so a constrained run is guaranteed to satisfy the 0..1 range too —
 * the grammar can encode value ranges, not only types.
 */

export const START_STATE: FsmState = 'START';

/**
 * The tokens permitted from a given state. Everything NOT in this set is masked.
 * `output` is accepted per the required interface; this grammar is fully
 * determined by its state, so it is not needed to compute the permitted set.
 */
export function getValidTokens(state: FsmState, _output: string): Token[] {
  switch (state) {
    case 'START':
      return ['{'];
    case 'K1_QUOTE_OPEN':
    case 'K1_QUOTE_CLOSE':
    case 'V1_QUOTE_OPEN':
    case 'K2_QUOTE_OPEN':
    case 'K2_QUOTE_CLOSE':
    case 'V2_QUOTE_OPEN':
    case 'V2_QUOTE_CLOSE':
    case 'K3_QUOTE_OPEN':
    case 'K3_QUOTE_CLOSE':
      return ['"'];
    case 'K1_NAME':
      return ['reasoning'];
    case 'K2_NAME':
      return ['sentiment'];
    case 'K3_NAME':
      return ['confidence'];
    case 'COLON_1':
    case 'COLON_2':
    case 'COLON_3':
      return [':'];
    case 'V1_WORD':
      return [...REASON_WORDS];
    case 'V1_AFTER_WORD':
      return [SPACE, '"'];
    case 'COMMA_1':
    case 'COMMA_2':
      return [','];
    case 'V2_ENUM':
      return [...ENUM_LITERALS];
    case 'V3_START':
      return ['0', '1'];
    case 'V3_ZERO':
      return ['.', '}'];
    case 'V3_ONE':
      return ['}'];
    case 'V3_DOT':
      return [...DIGITS];
    case 'V3_FRAC':
      return [...DIGITS, '}'];
    case 'DONE':
      return [];
    default:
      return assertNever(state);
  }
}

/**
 * Advance the FSM by consuming a token. The token MUST be one returned by
 * getValidTokens(state); callers gate on that. If an unexpected token arrives
 * the state is returned unchanged (used to model "drift" when constraints are
 * off and the output diverges from the grammar).
 */
export function next(state: FsmState, token: Token): FsmState {
  const permitted = getValidTokens(state, '');
  if (!permitted.includes(token)) return state;

  switch (state) {
    case 'START':
      return 'K1_QUOTE_OPEN';
    case 'K1_QUOTE_OPEN':
      return 'K1_NAME';
    case 'K1_NAME':
      return 'K1_QUOTE_CLOSE';
    case 'K1_QUOTE_CLOSE':
      return 'COLON_1';
    case 'COLON_1':
      return 'V1_QUOTE_OPEN';
    case 'V1_QUOTE_OPEN':
      return 'V1_WORD';
    case 'V1_WORD':
      return 'V1_AFTER_WORD';
    case 'V1_AFTER_WORD':
      return token === SPACE ? 'V1_WORD' : 'COMMA_1'; // " closes the string
    case 'COMMA_1':
      return 'K2_QUOTE_OPEN';
    case 'K2_QUOTE_OPEN':
      return 'K2_NAME';
    case 'K2_NAME':
      return 'K2_QUOTE_CLOSE';
    case 'K2_QUOTE_CLOSE':
      return 'COLON_2';
    case 'COLON_2':
      return 'V2_QUOTE_OPEN';
    case 'V2_QUOTE_OPEN':
      return 'V2_ENUM';
    case 'V2_ENUM':
      return 'V2_QUOTE_CLOSE';
    case 'V2_QUOTE_CLOSE':
      return 'COMMA_2';
    case 'COMMA_2':
      return 'K3_QUOTE_OPEN';
    case 'K3_QUOTE_OPEN':
      return 'K3_NAME';
    case 'K3_NAME':
      return 'K3_QUOTE_CLOSE';
    case 'K3_QUOTE_CLOSE':
      return 'COLON_3';
    case 'COLON_3':
      return 'V3_START';
    case 'V3_START':
      return token === '0' ? 'V3_ZERO' : 'V3_ONE';
    case 'V3_ZERO':
      return token === '.' ? 'V3_DOT' : 'DONE'; // } closes
    case 'V3_ONE':
      return 'DONE';
    case 'V3_DOT':
      return 'V3_FRAC';
    case 'V3_FRAC':
      return token === '}' ? 'DONE' : 'V3_FRAC';
    case 'DONE':
      return 'DONE';
    default:
      return assertNever(state);
  }
}

export function isComplete(state: FsmState): boolean {
  return state === 'DONE';
}

/** A short, human-readable description of what the FSM expects next. */
export function describeState(state: FsmState): string {
  switch (state) {
    case 'START':
      return 'expects { to open the object';
    case 'K1_QUOTE_OPEN':
    case 'K2_QUOTE_OPEN':
    case 'K3_QUOTE_OPEN':
      return 'expects " to open a key';
    case 'K1_NAME':
      return 'expects the key reasoning';
    case 'K2_NAME':
      return 'expects the key sentiment';
    case 'K3_NAME':
      return 'expects the key confidence';
    case 'K1_QUOTE_CLOSE':
    case 'K2_QUOTE_CLOSE':
    case 'K3_QUOTE_CLOSE':
      return 'expects " to close the key';
    case 'COLON_1':
    case 'COLON_2':
    case 'COLON_3':
      return 'expects :';
    case 'V1_QUOTE_OPEN':
    case 'V2_QUOTE_OPEN':
      return 'expects " to open the value';
    case 'V1_WORD':
      return 'expects a word for the reasoning string';
    case 'V1_AFTER_WORD':
      return 'expects a space (more words) or " to finish';
    case 'COMMA_1':
    case 'COMMA_2':
      return 'expects , before the next field';
    case 'V2_ENUM':
      return 'expects positive, negative, or neutral';
    case 'V2_QUOTE_CLOSE':
      return 'expects " to close the value';
    case 'V3_START':
      return 'expects 0 or 1 (confidence in 0..1)';
    case 'V3_ZERO':
      return 'expects . for a decimal or } to finish';
    case 'V3_ONE':
      return 'expects } to finish';
    case 'V3_DOT':
      return 'expects a fractional digit';
    case 'V3_FRAC':
      return 'expects another digit or } to finish';
    case 'DONE':
      return 'complete — output is schema-valid';
    default:
      return assertNever(state);
  }
}

function assertNever(x: never): never {
  throw new Error(`Unhandled FSM state: ${String(x)}`);
}
