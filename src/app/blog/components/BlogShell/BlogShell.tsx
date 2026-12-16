import styles from './BlogShell.module.css';

import type { FC, PropsWithChildren } from 'react';

export type BlogShellProps = PropsWithChildren;

/**
 * the main landmark shared by the Flight log index and every essay. the root
 * layout owns the header, footer, skip link, fonts and paper background; this
 * shell only names the `#main-content` target the skip link jumps to, scopes
 * the Flight colour and font tokens, and sets the reading measure
 * @param props component props
 * @param props.children page content
 * @returns the main landmark
 */
export const BlogShell: FC<BlogShellProps> = ({ children }) => (
  <main className={styles.root} id="main-content" tabIndex={-1}>
    <div className={styles.wrap}>{children}</div>
  </main>
);
