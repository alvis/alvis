'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import styles from '../FlightShell.module.css';
import { pages } from '../pages';

import type { FC } from 'react';

const destinations = [...pages, ['Blog', '/blog']] as const;

/** Shared navigation below the signature experiment or the harbour. */
export const FooterRow: FC = () => {
  const path = usePathname();
  const current = path === '/thinking' ? '/blog' : path;

  return (
    <div className={styles.footer}>
      <Link className={styles.sign} href={path === '/' ? '#top' : '/'}>
        Alvis Tang
      </Link>
      <nav aria-label="More from Alvis">
        {destinations.map(([label, href]) => (
          <Link
            aria-current={current === href ? 'page' : undefined}
            href={href}
            key={href}>
            {label}
          </Link>
        ))}
      </nav>
      <a href="#top">Back to top ↑</a>
    </div>
  );
};
