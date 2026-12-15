import { getEssayMetadata, getEssayParams } from '../../blog/blog.metadata';
import { BlogArticlePage } from '../../blog/components/BlogArticlePage';

import type { Metadata } from 'next';
import type { FC } from 'react';

type EssayPageProps = {
  params: Promise<{ slug: string }>;
};

export const generateStaticParams = getEssayParams;

// the canonical URL points at `/blog/[slug]`; this route keeps old links working
export const generateMetadata = async ({
  params,
}: EssayPageProps): Promise<Metadata> => getEssayMetadata((await params).slug);

/**
 * `/thinking/[slug]` alias of the essay page
 * @param props route props
 * @param props.params route params
 * @returns the essay page
 */
export default (async function EssayPage({ params }) {
  const { slug } = await params;

  return <BlogArticlePage slug={slug} />;
} satisfies FC<EssayPageProps>);
