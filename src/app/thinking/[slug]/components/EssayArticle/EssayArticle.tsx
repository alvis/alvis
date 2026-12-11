import { getEssayPlate } from '#components';
import { getEssayReadingStops, getRelatedEssays } from '#content';

import { EssayEndnotes } from '../EssayEndnotes';
import { EssayHeader } from '../EssayHeader';
import { EssayProse } from '../EssayProse';
import { HarnessFigure } from '../HarnessFigure';
import { LeadFigure } from '../LeadFigure';
import { ReadingLedger } from '../ReadingLedger';

import type { FC } from 'react';

import type { Essay } from '#content';

/** props accepted by `EssayArticle` */
export type EssayArticleProps = {
  /** essay to render */
  essay: Essay;
  /** every published essay in catalog order, for numbering and connections */
  essays: readonly Essay[];
};

/** the one essay that carries the animated harness loop */
const HARNESS_ESSAY_SLUG = 'a-harness-in-eighty-lines';
/** body block the harness loop follows: the loop's code listing */
const HARNESS_AFTER_BLOCK = 5;

/**
 * essay page in the ledger layout: the reading rail around a header, the
 * lead figure, the prose, and the endnotes. derives the catalog number,
 * figure caption, rail stops, and connected notes on the server so the
 * client only receives what it renders
 * @param props inputs listed below
 * @param props.essay essay to render
 * @param props.essays every published essay in catalog order
 * @returns the article wrapped in its reading rail
 */
export const EssayArticle: FC<EssayArticleProps> = ({ essay, essays }) => {
  const figureNumber =
    essays.findIndex((candidate) => candidate.slug === essay.slug) + 1;
  const figure = `Fig. ${figureNumber}`;
  const interlude =
    essay.slug === HARNESS_ESSAY_SLUG ? (
      <HarnessFigure caption={`${figure}b — the four things a harness does`} />
    ) : undefined;

  return (
    <article>
      <ReadingLedger
        figureCaption={`${figure} — ${getEssayPlate(essay.slug).caption}`}
        slug={essay.slug}
        stops={getEssayReadingStops(essay)}>
        <EssayHeader
          essay={essay}
          number={String(figureNumber).padStart(2, '0')}
        />
        <LeadFigure essay={essay} />
        <EssayProse
          blocks={essay.body}
          interlude={interlude}
          interludeAfterBlock={HARNESS_AFTER_BLOCK}
        />
        <EssayEndnotes
          links={essay.links}
          related={getRelatedEssays(essays, essay.slug)}
          tags={essay.tags}
        />
      </ReadingLedger>
    </article>
  );
};
