import { notFound } from 'next/navigation';

import { Header } from '#components';
import { essays } from '#content';

import { EssayArticle } from './components/EssayArticle';

import type { Metadata } from 'next';
import type { FC } from 'react';

type EssayPageProps = {
  params: Promise<{ slug: string }>;
};

const MAX_DESCRIPTION_LENGTH = 160;
const DESCRIPTION_BODY_LENGTH = 159;

export const generateStaticParams = (): Array<{ slug: string }> =>
  essays.map((essay) => ({ slug: essay.slug }));

export const generateMetadata = async ({
  params,
}: EssayPageProps): Promise<Metadata> => {
  const { slug } = await params;
  const essay = essays.find((item) => item.slug === slug);

  if (!essay) {
    return { title: 'Essay not found - Alvis Tang' };
  }

  const description =
    essay.summary.length > MAX_DESCRIPTION_LENGTH
      ? `${essay.summary.slice(0, essay.summary.slice(0, DESCRIPTION_BODY_LENGTH).lastIndexOf(' '))}…`
      : essay.summary;

  return {
    title: `${essay.title} - Alvis Tang`,
    description,
  };
};

/**
 * individual essay page in the ledger reading layout: the site header, then
 * the essay article with its sticky reading rail. the main landmark keeps its
 * overflow visible so the rail and the narrow-screen progress bar can stick
 * @param props component props
 * @param props.params route params
 * @returns essay page or `notFound` redirect when the slug is unknown
 */
export default (async function EssayPage({ params }) {
  const { slug } = await params;
  const essay = essays.find((item) => item.slug === slug);

  if (!essay) {
    notFound();
  }

  return (
    <>
      <Header />
      <main className="relative isolate" id="main-content" tabIndex={-1}>
        <EssayArticle essay={essay} essays={essays} />
      </main>
    </>
  );
} satisfies FC<EssayPageProps>);
