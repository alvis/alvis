import Image from 'next/image';
import Link from 'next/link';

import styles from '#styles/Notebook.module.css';

import type { FC } from 'react';

/** Return a reader with a broken bookmark to the site or the essay index. */
export const LostPage: FC = () => (
  <main className={styles.page} id="main-content" tabIndex={-1}>
    <div className={styles.head}>
      <p className={styles.label}>404 · Page not found</p>
      <h1>
        A little <em>off course.</em>
      </h1>
      <Image
        alt=""
        className={styles.studio}
        height={624}
        loading="eager"
        src="/images/flight/why-agent-demos-break-in-production.webp"
        width={1740}
      />
      <div className={styles.links}>
        <Link href="/">Back home ↗</Link>
        <Link href="/blog">Read the Flight log ↗</Link>
      </div>
    </div>
  </main>
);
