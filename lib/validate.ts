import type { ValidationResult } from './types';
import { ENUM_LITERALS } from './tokens';

/**
 * The schema validator — the ground truth for whether an assembled string is a
 * valid instance of the schema. It is independent of the FSM: it judges the raw
 * output string, exactly as a server validating a model's response would.
 *
 *   1. The string must parse as JSON.
 *   2. It must be an object with EXACTLY the keys reasoning, sentiment, confidence.
 *   3. reasoning must be a string.
 *   4. sentiment must be one of the three enum literals.
 *   5. confidence must be a number in [0, 1].
 *
 * This is what "structured outputs guarantee schema-validity" means: with the
 * grammar masking on, every reachable complete output passes this check. With it
 * off, the same failures real models produce (fences, preambles, trailing
 * commas, stray fields) make it fail here.
 */

const ALLOWED_KEYS = ['reasoning', 'sentiment', 'confidence'] as const;
const ENUM_SET = new Set<string>(ENUM_LITERALS);

export function validate(output: string): ValidationResult {
  if (output.trim() === '') {
    return { ok: false, reason: 'empty output' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(output);
  } catch {
    return { ok: false, reason: 'not valid JSON (JSON.parse failed)' };
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return { ok: false, reason: 'top level is not a JSON object' };
  }

  const obj = parsed as Record<string, unknown>;
  const keys = Object.keys(obj);

  const unknown = keys.find((k) => !ALLOWED_KEYS.includes(k as (typeof ALLOWED_KEYS)[number]));
  if (unknown !== undefined) {
    return { ok: false, reason: `unknown field "${unknown}" not in schema` };
  }

  for (const required of ALLOWED_KEYS) {
    if (!(required in obj)) {
      return { ok: false, reason: `missing field "${required}"` };
    }
  }

  if (typeof obj.reasoning !== 'string') {
    return { ok: false, reason: 'reasoning must be a string' };
  }

  if (typeof obj.sentiment !== 'string' || !ENUM_SET.has(obj.sentiment)) {
    return {
      ok: false,
      reason: 'sentiment must be positive, negative, or neutral',
    };
  }

  if (typeof obj.confidence !== 'number' || Number.isNaN(obj.confidence)) {
    return { ok: false, reason: 'confidence must be a number' };
  }
  if (obj.confidence < 0 || obj.confidence > 1) {
    return { ok: false, reason: 'confidence must be between 0 and 1' };
  }

  return { ok: true };
}
