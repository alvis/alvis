import { getEssayMetadata, getEssayParams } from '../blog.metadata';
import { BlogArticlePage } from '../components/BlogArticlePage';

import type { Metadata } from 'next';
import type { FC } from 'react';

type BlogEssayPageProps = {
  params: Promise<{ slug: string }>;
};

export const generateStaticParams = getEssayParams;

export const generateMetadata = async ({
  params,
}: BlogEssayPageProps): Promise<Metadata> =>
  getEssayMetadata((await params).slug);

/**
 * one essay in the Horizon layout
 * @param props route props
 * @param props.params route params
 * @returns the essay page
 */
export default (async function BlogEssayPage({ params }) {
  const { slug } = await params;

  return <BlogArticlePage slug={slug} />;
} satisfies FC<BlogEssayPageProps>);
