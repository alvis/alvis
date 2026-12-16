import Image from 'next/image';
import Link from 'next/link';

import { currentFocus, currentQuestion } from '#content';
import styles from '#styles/Notebook.module.css';

import type { FC } from 'react';

/** A dated notebook entry with routes into the work and the writing. */
export const NowPage: FC = () => (
  <main className={styles.page} id="main-content" tabIndex={-1}>
    <header className={styles.head}>
      <p className={styles.label}>
        Now · <time dateTime="2026-06">June 2026</time>
      </p>
      <h1>
        On my <em>desk.</em>
      </h1>
      <p className={styles.lead}>{currentQuestion}</p>
      <Image
        alt="A writer looking across the water from an open studio"
        className={styles.studio}
        height={624}
        loading="eager"
        src="/images/flight/designing-tools-that-disappear-into-the-work.webp"
        width={1740}
      />
    </header>
    <div className={styles.entries}>
      {currentFocus.map(({ label, body, link, href }) => (
        <section key={label}>
          <h2>{label}</h2>
          <div>
            <p>{body}</p>
            <Link href={href}>{link} ↗</Link>
          </div>
        </section>
      ))}
    </div>
    <section className={styles.close}>
      <p className={styles.aside}>A note to myself</p>
      <h2>
        Leave a little time <em>unclaimed.</em>
      </h2>
      <p>
        I’m trying to make fewer things at once, write down decisions while I
        still remember why I made them, and leave room to change my mind.
      </p>
      <a href="https://x.com/alvvst">Follow along on X ↗</a>
    </section>
  </main>
);
