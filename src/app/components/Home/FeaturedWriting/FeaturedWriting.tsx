'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

import styles from '../Home.module.css';

import type { FC } from 'react';

export interface Feature {
  /** essay slug that names the route and the watercolour */
  slug: string;
  /** short essay title */
  title: string;
  /** human-readable publication date */
  date: string;
  /** machine-readable publication date */
  isoDate: string;
  /** passage shown on the reading card */
  quote: string;
}

export type FeaturedWritingProps = {
  /** featured writing in display order */
  readonly pieces: readonly Feature[];
};

/**
 * Pick a passage from the journal before opening the full essay.
 * @param props curated excerpts and article metadata
 * @param props.pieces featured writing in display order
 * @returns one active reading card and the essay selector, or nothing without pieces
 */
export const FeaturedWriting: FC<FeaturedWritingProps> = ({ pieces }) => {
  const [selected, setSelected] = useState(0);
  const current = pieces[selected];
  if (!current) {
    return null;
  }

  return (
    <section className={styles.writing} id="writing">
      <div className={styles.cards}>
        <div>
          <div className={styles.label}>Writing</div>
          <h2>
            On my <em>mind.</em>
          </h2>
          {pieces.map(({ title, slug }, i) => (
            <button
              aria-pressed={selected === i}
              key={slug}
              type="button"
              onClick={() => setSelected(i)}>
              <small>0{i + 1}</small>
              {title}
              <span aria-hidden="true">→</span>
            </button>
          ))}
          <Link href="/blog">All writing ↗</Link>
        </div>
        <article aria-live="polite" className={styles.card}>
          <time dateTime={current.isoDate}>{current.date}</time>
          <blockquote>“{current.quote}”</blockquote>
          <Image
            alt=""
            height={312}
            src={'/images/flight/' + current.slug + '.webp'}
            width={870}
          />
          <Link href={'/blog/' + current.slug}>Read {current.title} ↗</Link>
        </article>
      </div>
    </section>
  );
};
