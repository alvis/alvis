'use client';

import { useRef } from 'react';

import { useReveal } from '#hooks';

import type { FC } from 'react';

/** one word of the headline with its reveal delay */
interface TitleWord {
  /** the word, with its trailing punctuation */
  text: string;
  /** reveal delay in milliseconds */
  delayMs: number;
  /** whether the word is set in italic accent */
  isAccent: boolean;
}

const PLAIN_WORDS = [
  'Essays',
  'on',
  'context,',
  'agents,',
  'meaningful',
  'work,',
  'and',
  'systems',
  'that',
  'make',
  'people',
];
const ACCENT_WORDS = ['more', 'capable.'];
const PLAIN_START_MS = 60;
const PLAIN_STEP_MS = 50;
const ACCENT_START_MS = 640;
const ACCENT_STEP_MS = 80;
const DEK_DELAY_MS = 760;

const titleWords: readonly TitleWord[] = [
  ...PLAIN_WORDS.map((text, index) => ({
    text,
    delayMs: PLAIN_START_MS + index * PLAIN_STEP_MS,
    isAccent: false,
  })),
  ...ACCENT_WORDS.map((text, index) => ({
    text,
    delayMs: ACCENT_START_MS + index * ACCENT_STEP_MS,
    isAccent: true,
  })),
];

/**
 * opening of the thinking page: an underlined eyebrow, a headline whose words
 * rise in one by one with the last two in italic accent, and a dek beside it
 * @returns the intro section
 */
export const LedgerIntro: FC = () => {
  const rootRef = useRef<HTMLElement>(null);

  useReveal(rootRef);

  return (
    <section className="ledger-intro" ref={rootRef}>
      <div className="ledger-intro-layout site-shell">
        <div className="ledger-intro-lead">
          <p className="eyebrow mb-6" data-reveal="up">
            Thinking / Writing
          </p>
          <h1 className="ledger-title">
            {titleWords.map(({ text, delayMs, isAccent }) => (
              <span
                className="ledger-title-word"
                data-accent={isAccent || undefined}
                data-d={delayMs}
                data-reveal="word"
                key={text}>
                {text}{' '}
              </span>
            ))}
          </h1>
        </div>
        <p className="ledger-intro-dek" data-d={DEK_DELAY_MS} data-reveal="up">
          A small public notebook for the ideas behind the work: production AI,
          human-centered automation, provenance, complexity, design, and the
          future of careers.
        </p>
      </div>
    </section>
  );
};
