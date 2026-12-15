import Image from 'next/image';
import Link from 'next/link';

import { getRelatedEssays } from '#content';

import {
  AUTHOR_NAME,
  BLOG_PATH,
  formatEssayDate,
  getReadNextEssay,
  sortNewestFirst,
  toIsoDate,
} from '../../blog.helpers';
import { ArticleBody } from '../ArticleBody';
import { ArticleNav } from '../ArticleNav';
import { BookEnd } from '../BookEnd';

import styles from './BlogArticle.module.css';

import type { FC } from 'react';

import type { Essay } from '#content';

/** width and height hinted to the watercolour, a wide landscape */
const HERO_WIDTH = 1740;
const HERO_HEIGHT = 624;

/** props accepted by `BlogArticle` */
export type BlogArticleProps = {
  /** essay to render */
  essay: Essay;
  /** every published essay, for "Read next" and related reading */
  essays: readonly Essay[];
};

/**
 * one essay in the Horizon layout: a way back, a centred head with topic,
 * date, reading time and byline, the watercolour as a wide horizon, then the
 * prose with its drop cap, and closing navigation to related and next essays
 * @param props component props
 * @param props.essay the essay on show
 * @param props.essays the catalog that supplies related and next essays
 * @returns the full essay page content
 */
export const BlogArticle: FC<BlogArticleProps> = ({ essay, essays }) => {
  const newestFirst = sortNewestFirst(essays);

  return (
    <article>
      <Link className={styles.back} href={BLOG_PATH}>
        <span aria-hidden="true">←</span> &nbsp; All writing
      </Link>
      <header className={styles.head}>
        <p className={styles.meta}>
          {essay.topic ?? essay.category} &nbsp;{' '}
          <span aria-hidden="true">/</span> &nbsp;{' '}
          <time dateTime={toIsoDate(essay.date)}>
            {formatEssayDate(essay.date)}
          </time>{' '}
          · {essay.readingTime} read
        </p>
        <h1 className={styles.title}>{essay.title}</h1>
        <p className={styles.byline}>By {AUTHOR_NAME}</p>
      </header>
      <Image
        alt={essay.imageAlt}
        className={styles.hero}
        height={HERO_HEIGHT}
        loading="eager"
        sizes="(max-width: 720px) 112vw, 930px"
        src={essay.image}
        width={HERO_WIDTH}
      />
      <ArticleBody
        blocks={essay.body}
        showHarness={essay.slug === 'a-harness-in-eighty-lines'}
      />
      <ArticleNav
        links={essay.links}
        next={getReadNextEssay(newestFirst, essay.slug)}
        related={getRelatedEssays(newestFirst, essay.slug)}
        tags={essay.tags}
      />
      <BookEnd backHref={BLOG_PATH} backLabel="All writing" />
    </article>
  );
};
