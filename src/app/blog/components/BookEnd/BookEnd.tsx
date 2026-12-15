import Link from 'next/link';

import { X_PROFILE_URL } from '../../blog.helpers';

import styles from './BookEnd.module.css';

import type { FC } from 'react';

/** props accepted by `BookEnd` */
export type BookEndProps = {
  /** path the back link leads to */
  backHref: string;
  /** words of the back link, without the arrow */
  backLabel: string;
};

/**
 * the closing row under the index and every essay: a way back and a link to
 * the author's X profile, which opens in a new tab
 * @param props component props
 * @param props.backHref path the back link leads to
 * @param props.backLabel words of the back link
 * @returns the closing navigation row
 */
export const BookEnd: FC<BookEndProps> = ({ backHref, backLabel }) => (
  <nav aria-label="Writing and social links" className={styles.end}>
    <Link className={styles.link} href={backHref}>
      <span aria-hidden="true">←</span> {backLabel}
    </Link>
    <a
      className={styles.link}
      href={X_PROFILE_URL}
      rel="noopener noreferrer"
      target="_blank">
      Follow on X <span aria-hidden="true">↗</span>
      <span className={styles.srOnly}>(opens in a new tab)</span>
    </a>
  </nav>
);
