import { Header } from '#components';
import { essays } from '#content';

import { EssayLedger } from './components/EssayLedger';
import { LedgerIntro } from './components/LedgerIntro';

import type { Metadata } from 'next';
import type { FC } from 'react';

export const metadata: Metadata = {
  title: 'Thinking and Writing - Alvis Tang',
  description:
    'Essays by Alvis Tang on context-aware AI, agents, provenance, meaningful work, complexity, and design.',
};

/** thinking page */
export default (function ThinkingPage() {
  return (
    <>
      <Header />
      <main
        className="relative overflow-x-clip"
        id="main-content"
        tabIndex={-1}>
        <LedgerIntro />
        <EssayLedger essays={essays} />
      </main>
    </>
  );
} satisfies FC);
