'use client';

import { useEffect, useMemo, useReducer, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  START_STATE,
  getValidTokens,
  isComplete,
  next,
  describeState,
} from '@/lib/grammar';
import { pickStepToken } from '@/lib/autopick';
import { validate } from '@/lib/validate';
import { PALETTE } from '@/lib/tokens';
import { FAILURES } from '@/lib/failures';
import type { FsmState, OutputStatus } from '@/lib/types';

import SchemaPanel from './SchemaPanel';
import OutputAssembler from './OutputAssembler';
import TokenPalette from './TokenPalette';
import Controls from './Controls';
import ValidityBadge from './ValidityBadge';
import WhatCouldGoWrong from './WhatCouldGoWrong';

interface Assembly {
  fsmState: FsmState;
  output: string;
  lastToken: string;
}

type Action =
  | { type: 'append'; token: string; constraintsOn: boolean }
  | { type: 'step' }
  | { type: 'reset' }
  | { type: 'inject'; output: string };

const INITIAL: Assembly = { fsmState: START_STATE, output: '', lastToken: '' };

function reducer(state: Assembly, action: Action): Assembly {
  switch (action.type) {
    case 'append': {
      const permitted = getValidTokens(state.fsmState, state.output).includes(action.token);
      // Constraints on: a masked token is rejected outright (palette shakes).
      if (action.constraintsOn && !permitted) return state;
      // next() advances on a permitted token, and holds (drift) on an
      // unexpected one — which is exactly how unconstrained output diverges.
      return {
        fsmState: next(state.fsmState, action.token),
        output: state.output + action.token,
        lastToken: action.token,
      };
    }
    case 'step': {
      const pick = pickStepToken(state.fsmState, state.output);
      if (pick === null) return state;
      return {
        fsmState: next(state.fsmState, pick),
        output: state.output + pick,
        lastToken: pick,
      };
    }
    case 'inject':
      // A whole bad output, as if produced unconstrained. The FSM resets so
      // turning the mask back on starts a fresh, governed build.
      return { fsmState: START_STATE, output: action.output, lastToken: '' };
    case 'reset':
      return INITIAL;
    default:
      return state;
  }
}

export default function DecoderStudio() {
  const reduce = useReducedMotion();
  const [asm, dispatch] = useReducer(reducer, INITIAL);
  const [constraintsOn, setConstraintsOn] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(620);
  const [activeFailureId, setActiveFailureId] = useState<string | null>(null);

  const validTokens = useMemo(
    () => new Set(getValidTokens(asm.fsmState, asm.output)),
    [asm.fsmState, asm.output],
  );
  const complete = isComplete(asm.fsmState);
  const validity = useMemo(() => validate(asm.output), [asm.output]);

  const status: OutputStatus = useMemo(() => {
    if (asm.output === '') return 'empty';
    if (validity.ok) return 'valid';
    if (constraintsOn && !complete) return 'building';
    return 'invalid';
  }, [asm.output, validity.ok, constraintsOn, complete]);

  // Auto-play: step on an interval until complete.
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => dispatch({ type: 'step' }), speed);
    return () => clearInterval(id);
  }, [playing, speed]);

  useEffect(() => {
    if (complete) setPlaying(false);
  }, [complete]);

  function handlePick(token: string) {
    setActiveFailureId(null);
    dispatch({ type: 'append', token, constraintsOn });
  }
  function handleStep() {
    setActiveFailureId(null);
    dispatch({ type: 'step' });
  }
  function handleReset() {
    setActiveFailureId(null);
    setPlaying(false);
    dispatch({ type: 'reset' });
  }
  function handleTogglePlay() {
    if (complete) dispatch({ type: 'reset' });
    setPlaying((p) => !p);
  }
  function handleToggleConstraints() {
    setPlaying(false);
    setConstraintsOn((v) => !v);
  }
  function handleInject(id: string) {
    const failure = FAILURES.find((f) => f.id === id);
    if (!failure) return;
    setPlaying(false);
    setActiveFailureId(id);
    dispatch({ type: 'inject', output: failure.output });
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Header — thesis first. */}
      <header className="mb-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-permit/80">
          constrained decoding
        </p>
        <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight text-primary sm:text-4xl">
          The schema isn&apos;t a suggestion. It&apos;s a mask.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          A JSON object is built one token at a time. At every position a real finite-state machine
          decides which tokens keep it valid against the schema — and greys out the rest. Structured
          outputs are exactly this: <span className="text-primary">masking by grammar validity</span>,
          not a prompt that politely asks.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <SchemaPanel />

        <div className="flex flex-col gap-4">
          <OutputAssembler output={asm.output} lastToken={asm.lastToken} complete={complete} />

          {/* FSM state readout — makes the machine legible. */}
          <div className="rounded-xl border border-hairline bg-panel p-4 shadow-well">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
                FSM state
              </h2>
              <span className="font-mono text-[11px] text-muted/70">
                {validTokens.size} / {PALETTE.length} tokens permitted
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-3">
              <AnimatePresence mode="wait">
                <motion.span
                  key={asm.fsmState}
                  initial={reduce ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="font-mono text-lg font-semibold text-structural"
                >
                  {asm.fsmState}
                </motion.span>
              </AnimatePresence>
            </div>
            <p className="mt-1 text-xs text-muted">{describeState(asm.fsmState)}</p>
          </div>

          <div>
            <ValidityBadge status={status} reason={validity.reason} />
            {status === 'invalid' && (
              <p className="mt-2 font-mono text-[11px] text-fault/70">
                Turn constraints on and Reset to build an output that can&apos;t fail.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <Controls
          constraintsOn={constraintsOn}
          playing={playing}
          speed={speed}
          complete={complete}
          onStep={handleStep}
          onTogglePlay={handleTogglePlay}
          onReset={handleReset}
          onSpeedChange={setSpeed}
          onToggleConstraints={handleToggleConstraints}
        />
      </div>

      <div className="mt-4">
        <TokenPalette
          validTokens={validTokens}
          constraintsOn={constraintsOn}
          onPick={handlePick}
        />
      </div>

      <AnimatePresence initial={false}>
        {!constraintsOn || activeFailureId ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-4 overflow-hidden"
          >
            <WhatCouldGoWrong
              constraintsOn={constraintsOn}
              activeFailureId={activeFailureId}
              onInject={handleInject}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <footer className="mt-10 border-t border-hairline pt-4">
        <p className="text-xs leading-relaxed text-muted/70">
          No model runs here. The grammar FSM in <span className="font-mono">lib/grammar.ts</span>{' '}
          and the schema validator in <span className="font-mono">lib/validate.ts</span> are real and
          deterministic — every complete output built with constraints on parses and matches the
          schema.
        </p>
      </footer>
    </main>
  );
}
