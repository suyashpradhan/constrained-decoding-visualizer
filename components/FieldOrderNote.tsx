'use client';

export default function FieldOrderNote() {
  return (
    <div className="rounded-lg border border-structural/25 bg-structural/[0.06] p-3">
      <p className="text-xs leading-relaxed text-muted">
        <span className="font-semibold text-structural">Why reasoning comes first.</span>{' '}
        Generation is autoregressive — each token is produced left to right, conditioned on
        everything before it. Putting <span className="font-mono text-primary">reasoning</span>{' '}
        ahead of <span className="font-mono text-primary">sentiment</span> and{' '}
        <span className="font-mono text-primary">confidence</span> lets the model think before it
        commits to an answer, instead of justifying a guess after the fact.
      </p>
      <p className="mt-2 text-xs leading-relaxed text-muted/80">
        Heads up: some providers reorder object keys alphabetically, which would move{' '}
        <span className="font-mono">confidence</span> first. If field order matters to you, verify
        it isn&apos;t being sorted away.
      </p>
    </div>
  );
}
