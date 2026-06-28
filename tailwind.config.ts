import type { Config } from 'tailwindcss';

/**
 * Single source of truth for the visual system. The palette is built around the
 * core teaching contrast — a token is either PERMITTED by the grammar FSM or it
 * is MASKED — so "permit" (green) vs "masked" (desaturated slate) are the loudest
 * colors. "building" (amber) and "fault" (red) cover validity states.
 */
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0A111F', // deepest console background
        panel: '#0F1A2E', // raised surfaces
        surface: '#13213A', // cards / token wells
        hairline: '#22304E', // borders
        readout: '#0C1626', // instrument display wells
        permit: '#37E0A6', // grammar-permitted token
        'permit-dim': '#16433A',
        masked: '#465777', // masked (forbidden) token text
        'masked-well': '#101B2E', // masked token surface
        building: '#F4B23E', // output in progress
        fault: '#FF5C7A', // invalid output
        structural: '#7FA6FF', // structural JSON tokens ({ } : , ")
        primary: '#E8EFFA',
        muted: '#8497B8',
      },
      fontFamily: {
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          'SF Mono',
          'Menlo',
          'Consolas',
          'Liberation Mono',
          'monospace',
        ],
        sans: [
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
      boxShadow: {
        permit: '0 0 0 1px rgba(55,224,166,0.5), 0 0 18px -4px rgba(55,224,166,0.55)',
        well: 'inset 0 1px 0 rgba(255,255,255,0.03), inset 0 0 24px rgba(0,0,0,0.45)',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        blink: {
          '0%, 49%': { opacity: '1' },
          '50%, 100%': { opacity: '0' },
        },
      },
      animation: {
        scan: 'scan 4s linear infinite',
        blink: 'blink 1.05s step-end infinite',
      },
    },
  },
  plugins: [],
};

export default config;
