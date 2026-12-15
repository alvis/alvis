'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

import styles from './Home.module.css';

export interface Feature {
  slug: string;
  title: string;
  date: string;
  isoDate: string;
  quote: string;
}

/**
 * Pick a passage from the journal before opening the full essay.
 * @param props curated excerpts and article metadata
 * @param props.pieces featured writing in display order
 * @returns one active reading card and the essay selector
 */
export function FeaturedWriting({
  pieces,
}: {
  readonly pieces: readonly Feature[];
}): React.JSX.Element | null {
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
}
