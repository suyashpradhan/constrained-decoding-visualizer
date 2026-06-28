import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Constrained Decoding Visualizer',
  description:
    'Watch a JSON object get assembled token-by-token while a real grammar finite-state machine masks every token that would break the schema. Structured outputs = masking by grammar validity.',
};

export const viewport: Viewport = {
  themeColor: '#0a111f',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
