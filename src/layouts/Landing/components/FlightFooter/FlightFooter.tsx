'use client';

import { usePathname } from 'next/navigation';

import styles from '../FlightShell.module.css';
import { FooterRow } from '../FooterRow';

import type { FC } from 'react';

/**
 * The homepage mounts the same navigation inside the interactive sign-off.
 * @returns the harbour footer on all other pages
 */
export const FlightFooter: FC = () => {
  const path = usePathname();

  return path === '/' ? null : (
    <footer className={styles.landing}>
      <FooterRow />
    </footer>
  );
};
