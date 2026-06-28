/**
 * Shared types. Strongly typed end-to-end — no `any`.
 */

/** Every distinct state of the grammar finite-state machine. */
export type FsmState =
  | 'START' // expect {
  | 'K1_QUOTE_OPEN' // expect " opening the "reasoning" key
  | 'K1_NAME' // expect the literal reasoning
  | 'K1_QUOTE_CLOSE' // expect " closing the key
  | 'COLON_1' // expect :
  | 'V1_QUOTE_OPEN' // expect " opening the reasoning string value
  | 'V1_WORD' // expect a demo word (first word, or after a space)
  | 'V1_AFTER_WORD' // expect a space (more words) or " (close the value)
  | 'COMMA_1' // expect ,
  | 'K2_QUOTE_OPEN' // expect "
  | 'K2_NAME' // expect the literal sentiment
  | 'K2_QUOTE_CLOSE' // expect "
  | 'COLON_2' // expect :
  | 'V2_QUOTE_OPEN' // expect " opening the enum value
  | 'V2_ENUM' // expect positive | negative | neutral
  | 'V2_QUOTE_CLOSE' // expect "
  | 'COMMA_2' // expect ,
  | 'K3_QUOTE_OPEN' // expect "
  | 'K3_NAME' // expect the literal confidence
  | 'K3_QUOTE_CLOSE' // expect "
  | 'COLON_3' // expect :
  | 'V3_START' // expect 0 or 1 (first digit of a [0,1] number)
  | 'V3_ZERO' // after 0: expect . (decimal) or } (just "0")
  | 'V3_ONE' // after 1: expect } (just "1")
  | 'V3_DOT' // after .: expect a fractional digit
  | 'V3_FRAC' // after a fractional digit: expect another digit or }
  | 'DONE'; // closed; output is complete and schema-valid

/** A token is just a string drawn from the fixed palette. */
export type Token = string;

/** Display category — drives a small category tag, never the permit/masked signal. */
export type TokenCategory = 'structural' | 'key' | 'enum' | 'word' | 'digit';

export interface PaletteToken {
  readonly token: Token;
  readonly label: string; // human-readable face (e.g. space renders as ␣)
  readonly category: TokenCategory;
}

export interface ValidationResult {
  readonly ok: boolean;
  readonly reason?: string;
}

/** Live status of the assembled output, used by the ValidityBadge. */
export type OutputStatus = 'empty' | 'building' | 'valid' | 'invalid';
