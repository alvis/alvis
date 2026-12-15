import Link from 'next/link';

import { THEMES_ANCHOR } from '#content';

import { getBlogHref } from '../../blog.helpers';

import styles from './ArticleNav.module.css';

import type { FC } from 'react';

import type { Essay, RelatedEssay } from '#content';

/** props accepted by `ArticleNav` */
export type ArticleNavProps = {
  /** theme tags of the essay */
  tags: readonly string[];
  /** external sources the essay points to */
  links?: NonNullable<Essay['links']>;
  /** essays that share a theme word with this one */
  related: readonly RelatedEssay[];
  /** the essay offered under "Read next" */
  next?: Pick<Essay, 'slug' | 'title'>;
};

/**
 * the navigation that closes an essay: its themes, the sources it points to,
 * related essays labelled with the theme word they share, and the essay to
 * read next. external sources open in a new tab and say so
 * @param props component props
 * @param props.tags theme tags
 * @param props.links external sources
 * @param props.related related essays
 * @param props.next the essay to read next
 * @returns the closing navigation
 */
export const ArticleNav: FC<ArticleNavProps> = ({
  tags,
  links,
  related,
  next,
}) => (
  <div className={styles.nav}>
    <ul
      aria-label="Themes"
      className={styles.themes}
      id={THEMES_ANCHOR}
      role="list">
      {tags.map((tag) => (
        <li className={styles.theme} key={tag}>
          {tag}
        </li>
      ))}
    </ul>

    {links?.length ? (
      <nav aria-label="Essay sources" className={styles.sources}>
        {links.map((link) => (
          <a
            className={styles.source}
            href={link.href}
            key={link.href}
            rel="noopener noreferrer"
            target="_blank">
            {link.label} <span aria-hidden="true">↗</span>
            <span className={styles.srOnly}>(opens in a new tab)</span>
          </a>
        ))}
      </nav>
    ) : null}

    {related.length ? (
      <nav aria-labelledby="related-reading" className={styles.related}>
        <h2 className={styles.label} id="related-reading">
          Related reading
        </h2>
        <ul className={styles.relatedList} role="list">
          {related.map((note) => (
            <li key={note.slug}>
              <Link
                className={styles.relatedLink}
                href={getBlogHref(note.slug)}>
                <span className={styles.word}>{note.sharedWord}</span>
                <span className={styles.relatedTitle}>{note.title}</span>
                <span aria-hidden="true" className={styles.rise}>
                  ↗
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    ) : null}

    {next ? (
      <Link className={styles.next} href={getBlogHref(next.slug)}>
        <small className={styles.label}>
          Read next <span aria-hidden="true">↗</span>
        </small>
        <span className={styles.nextTitle}>{next.title}</span>
      </Link>
    ) : null}
  </div>
);
