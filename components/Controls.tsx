'use client';

import { motion, useReducedMotion } from 'framer-motion';

interface Props {
  constraintsOn: boolean;
  playing: boolean;
  speed: number; // ms per step
  complete: boolean;
  onStep: () => void;
  onTogglePlay: () => void;
  onReset: () => void;
  onSpeedChange: (ms: number) => void;
  onToggleConstraints: () => void;
}

const SPEED_MIN = 120;
const SPEED_MAX = 1400;

export default function Controls({
  constraintsOn,
  playing,
  speed,
  complete,
  onStep,
  onTogglePlay,
  onReset,
  onSpeedChange,
  onToggleConstraints,
}: Props) {
  const reduce = useReducedMotion();
  // Slider reads left=slow, right=fast, so invert against the ms value.
  const sliderValue = SPEED_MAX - (speed - SPEED_MIN);

  return (
    <section className="rounded-xl border border-hairline bg-panel p-4 shadow-well">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onStep}
          disabled={complete}
          className="min-h-[44px] rounded-lg border border-permit/50 bg-permit/10 px-4 font-mono text-sm font-semibold text-permit transition-colors hover:bg-permit/20 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Step ▷
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          disabled={complete}
          className="min-h-[44px] rounded-lg border border-hairline bg-surface px-4 font-mono text-sm font-semibold text-primary transition-colors hover:border-structural/50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {playing ? '❚❚ Pause' : '▶ Auto-play'}
        </button>

        <button
          type="button"
          onClick={onReset}
          className="min-h-[44px] rounded-lg border border-hairline bg-surface px-4 font-mono text-sm font-semibold text-muted transition-colors hover:text-primary"
        >
          ↺ Reset
        </button>

        <label className="ml-auto flex min-h-[44px] items-center gap-2 font-mono text-xs text-muted">
          <span className="hidden sm:inline">slow</span>
          <input
            type="range"
            min={SPEED_MIN}
            max={SPEED_MAX}
            value={sliderValue}
            onChange={(e) => onSpeedChange(SPEED_MAX - (Number(e.target.value) - SPEED_MIN))}
            aria-label="Auto-play speed"
            className="h-1.5 w-28 cursor-pointer appearance-none rounded-full bg-hairline accent-permit"
          />
          <span className="hidden sm:inline">fast</span>
        </label>
      </div>

      {/* The toggle that makes or breaks schema-validity — the centerpiece. */}
      <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-hairline bg-readout p-3">
        <div>
          <p className="font-mono text-sm font-semibold text-primary">Grammar constraints</p>
          <p className="mt-0.5 text-xs text-muted">
            {constraintsOn
              ? 'On — the FSM masks invalid tokens. Output is guaranteed schema-valid.'
              : 'Off — every token is selectable, exactly like an unconstrained model.'}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={constraintsOn}
          aria-label="Toggle grammar constraints"
          onClick={onToggleConstraints}
          className={`relative h-9 w-16 shrink-0 rounded-full border transition-colors ${
            constraintsOn
              ? 'border-permit/60 bg-permit/20'
              : 'border-building/60 bg-building/20'
          }`}
        >
          <motion.span
            layout={!reduce}
            transition={{ type: 'spring', stiffness: 500, damping: 34 }}
            className={`absolute top-1/2 h-7 w-7 -translate-y-1/2 rounded-full ${
              constraintsOn ? 'right-1 bg-permit' : 'left-1 bg-building'
            }`}
          />
        </button>
      </div>
    </section>
  );
}
