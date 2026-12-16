import { notFound } from 'next/navigation';

import { essays } from '#content';

import { BlogArticle } from '../BlogArticle';
import { BlogShell } from '../BlogShell';

import type { FC } from 'react';

/** props accepted by `BlogArticlePage` */
export type BlogArticlePageProps = {
  /** essay slug from the route */
  slug: string;
};

/**
 * one essay page, shared by `/blog/[slug]` and its `/thinking/[slug]` alias
 * @param props component props
 * @param props.slug essay slug from the route
 * @returns the main landmark holding the essay; renders the not-found page for
 * an unknown slug
 */
export const BlogArticlePage: FC<BlogArticlePageProps> = ({ slug }) => {
  const essay = essays.find((item) => item.slug === slug);

  if (!essay) {
    notFound();
  }

  return (
    <BlogShell>
      <BlogArticle essay={essay} essays={essays} />
    </BlogShell>
  );
};
