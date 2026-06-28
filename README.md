# Constrained Decoding Visualizer

An interactive visualization tool that demonstrates **constrained decoding** — how AI language models can be guided to generate valid structured outputs (like JSON) by enforcing grammar constraints at token generation time.

## The Concept

In traditional language generation, a model produces tokens one at a time, with no guarantee the final output matches a desired schema. **Constrained decoding** solves this by using a finite-state machine (FSM) to mask invalid tokens at each step, ensuring the output always conforms to the schema.

This visualizer shows exactly how that works:

> **The schema isn't a suggestion. It's a mask.**

At every position in the output, the FSM decides which tokens keep the structure valid. The rest are greyed out. This is what structured outputs actually are: masking by grammar validity, not a prompt that politely asks.

## Features

- **Interactive Token Palette**: Click tokens to build JSON output step-by-step or auto-play to watch the FSM guide generation
- **FSM State Display**: See the exact grammar state at each step, showing how many tokens are valid
- **Constraint Toggle**: Compare constrained (always valid) vs. unconstrained (can diverge) decoding
- **Schema Panel**: View the JSON schema being enforced
- **Validity Feedback**: Real-time validation showing whether the output is valid against the schema
- **Failure Scenarios**: Explore what happens when constraints are disabled and the model "goes rogue"
- **Speed Control**: Adjust auto-play speed to understand the step-by-step process

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
npm install
```

### Running Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## How It Works

### Architecture

The visualizer uses a real FSM-based implementation for constrained decoding:

- **Grammar FSM** (`lib/grammar.ts`): Implements a finite-state machine that tracks valid JSON structure and determines which tokens are permitted at each step
- **Token Palette** (`lib/tokens.ts`): Defines the vocabulary of tokens that can be generated
- **Schema Validator** (`lib/validate.ts`): Validates complete outputs against the schema to show correctness
- **Auto-Pick** (`lib/autopick.ts`): Smart token selection for auto-play mode
- **Failure Scenarios** (`lib/failures.ts`): Pre-generated examples of what happens without constraints

### Components

- **DecoderStudio**: Main container and state management
- **SchemaPanel**: Displays the target JSON schema
- **OutputAssembler**: Shows the generated output with last token highlighted
- **TokenPalette**: Interactive token selector with visual feedback for invalid tokens
- **Controls**: Play/pause, step, reset, and constraint toggle buttons
- **ValidityBadge**: Shows current validation status (empty, building, valid, invalid)
- **WhatCouldGoWrong**: Educational panel showing failure scenarios

### Key Insight

Every complete output built with constraints enabled:
1. ✅ Parses as valid JSON
2. ✅ Matches the schema exactly
3. ✅ Never generates an invalid intermediate state

This is guaranteed by the grammar FSM, not by luck or prompt engineering.

## Interactive Elements

### Token Selection
- Click any token to append it to the output
- Green tokens are valid at the current FSM state
- Grey tokens are invalid and would break the structure (shake animation when clicked)

### Auto-Play
- Press **Play** to automatically step through token generation
- Adjust **Speed** with the slider
- Stops automatically when complete

### Constraint Toggle
- **Constraints ON** (default): Respects the FSM, builds guaranteed-valid JSON
- **Constraints OFF**: Allows invalid tokens, shows what can go wrong

### Failure Injection
- When constraints are off, click preset failures to see real divergence examples
- Shows why masking is necessary

## Project Structure

```
├── app/
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Main page
├── components/
│   ├── DecoderStudio.tsx   # Main container & state
│   ├── TokenPalette.tsx    # Token picker
│   ├── Controls.tsx        # Playback controls
│   ├── OutputAssembler.tsx # Output display
│   ├── SchemaPanel.tsx     # Schema view
│   ├── ValidityBadge.tsx   # Status indicator
│   ├── WhatCouldGoWrong.tsx # Failure scenarios
│   └── FieldOrderNote.tsx  # Helper text
├── lib/
│   ├── grammar.ts          # FSM implementation
│   ├── validate.ts         # Schema validation
│   ├── tokens.ts           # Token definitions
│   ├── autopick.ts         # Auto-step logic
│   ├── failures.ts         # Failure examples
│   └── types.ts            # TypeScript types
└── ...config files
```

## Technologies

- **Next.js 14**: React framework with TypeScript support
- **React 18**: UI library
- **Framer Motion**: Smooth animations
- **Tailwind CSS**: Styling
- **TypeScript**: Type safety

## Learning Resources

This visualizer is designed to teach:

1. **How constrained decoding works**: The grammar FSM is real and deterministic
2. **Why it matters**: Compare valid constrained output vs. divergent unconstrained output
3. **The mechanism**: See state transitions and token masking in real-time
4. **Token-by-token generation**: Understand that LLM output is generated incrementally

## Notes

- No language model runs in this visualizer — it's pure deterministic grammar
- The FSM is based on standard regex/grammar theory
- Token masking is the key to structured output reliability
- This demonstrates the core idea behind tools like OpenAI's structured outputs and similar constrained generation systems

## License

MIT
