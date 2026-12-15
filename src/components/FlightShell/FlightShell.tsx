'use client';

import { faGithub, faXTwitter } from '@fortawesome/free-brands-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef } from 'react';

import styles from './FlightShell.module.css';

const stops = [
  ['Story', '/#story'],
  ['Flight', '/#random'],
  ['Blog', '/blog'],
  ['Work', '/#projects'],
  ['Contact', '/#contact'],
] as const;

const pages = [
  ['About', '/about'],
  ['Now', '/now'],
  ['Projects', '/work'],
] as const;

const Plane = (): React.JSX.Element => (
  <svg aria-hidden="true" className={styles.plane} viewBox="0 0 52 36">
    <path
      d="M3 11 49 3 21 33 17 21 11 28 12 17Z"
      fill="#fff9ee"
      stroke="currentColor"
      strokeLinejoin="round"
    />
    <path d="M12 17 49 3 17 21 11 28Z" fill="#8198ab" stroke="currentColor" />
    <path d="m19 22 5 3-3 5Z" fill="#be5a34" />
  </svg>
);

/** The little plane follows focus and pointer movement along the route. */
export function FlightHeader(): React.JSX.Element {
  const menu = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const reading = path.startsWith('/blog') || path.startsWith('/thinking');

  return (
    <header className={styles.mast}>
      <Link
        aria-current={reading ? 'page' : undefined}
        className={styles.blog}
        href="/blog">
        Blog
        <Plane />
      </Link>
      <Link className={styles.sign} href="/">
        Alvis Tang
      </Link>
      <nav aria-label="Main" className={styles.route}>
        {stops.map(([label, href]) => (
          <Link
            aria-current={reading && href === '/blog' ? 'page' : undefined}
            href={href}
            key={href}>
            {label}
          </Link>
        ))}
        <Plane />
      </nav>
      <div className={styles.profiles}>
        <a aria-label="Follow Alvis on X" href="https://x.com/alvvst">
          <span>Follow on</span> <FontAwesomeIcon icon={faXTwitter} />
        </a>
        <a aria-label="Alvis on GitHub" href="https://github.com/alvis">
          <FontAwesomeIcon icon={faGithub} />
        </a>
      </div>
      <button
        aria-haspopup="dialog"
        aria-label="Open menu"
        className={styles.menu}
        type="button"
        onClick={() => menu.current?.showModal()}>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="22">
          <path
            d="M2 6h20M2 12h20M2 18h20"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      </button>
      <dialog aria-label="Site menu" className={styles.drawer} ref={menu}>
        <button
          aria-label="Close menu"
          type="button"
          onClick={() => menu.current?.close()}>
          ×
        </button>
        <nav aria-label="Explore">
          {[...stops, ...pages].map(([label, href]) => (
            <Link href={href} key={href} onClick={() => menu.current?.close()}>
              {label}
            </Link>
          ))}
        </nav>
      </dialog>
    </header>
  );
}

/**
 * The homepage has its own interactive closing section.
 * @returns navigation footer on the other pages
 */
export function FlightFooter(): React.JSX.Element | null {
  const path = usePathname();
  if (path === '/') {
    return null;
  }

  return (
    <footer className={styles.footer}>
      <Link className={styles.sign} href="/">
        Alvis Tang
      </Link>
      <nav aria-label="More from Alvis">
        {pages.map(([label, href]) => (
          <Link href={href} key={href}>
            {label}
          </Link>
        ))}
      </nav>
      <a href="#top">Back to top ↑</a>
    </footer>
  );
}
