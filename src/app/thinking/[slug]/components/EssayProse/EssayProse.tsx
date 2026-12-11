import Image from 'next/image';
import { Fragment } from 'react';

import { getAssetKey, getSectionAnchor, OPENING_ANCHOR } from '#content';

import { CodeBlock } from '../CodeBlock';

import type { FC, ReactNode } from 'react';

import type { ContentBlock } from '#content';

/** props accepted by `EssayProse` */
export type EssayProseProps = {
  /** ordered content blocks of the essay body */
  blocks: readonly ContentBlock[];
  /** figure mounted between two blocks, e.g. an explanatory diagram */
  interlude?: ReactNode;
  /** index of the block the interlude follows */
  interludeAfterBlock?: number;
};

/** heading content block */
type HeadingBlock = Extract<ContentBlock, { kind: 'heading' }>;

/**
 * essay body in the ledger voice: a drop-cap lede, section headings opened by
 * an accent dot and a self-drawing rule, blurred-in pull quotes, code
 * listings, and figures. marks itself `data-prose` and each section
 * `data-section` so the reading rail can track them
 * @param props inputs listed below
 * @param props.blocks ordered content blocks
 * @param props.interlude figure mounted between two blocks
 * @param props.interludeAfterBlock index of the block the interlude follows
 * @returns essay prose section
 */
export const EssayProse: FC<EssayProseProps> = ({
  blocks,
  interlude,
  interludeAfterBlock,
}) => {
  const ledeIndex = blocks.findIndex((block) => block.kind === 'paragraph');
  const headings = blocks.filter(
    (block): block is HeadingBlock => block.kind === 'heading',
  );

  return (
    <section
      data-prose
      className="codex-prose"
      id={OPENING_ANCHOR}
      tabIndex={-1}>
      {blocks.map((block, index) => (
        <Fragment key={index}>
          {block.kind === 'heading'
            ? renderHeading(block, getSectionAnchor(headings.indexOf(block)))
            : renderBlock(block, index === ledeIndex)}
          {index === interludeAfterBlock ? interlude : null}
        </Fragment>
      ))}
    </section>
  );
};

/**
 * renders a section heading under its accent dot and drawing rule
 * @param block content block carrying the heading text
 * @param anchor element id the reading rail links to
 * @returns section heading
 */
function renderHeading(block: HeadingBlock, anchor: string): ReactNode {
  return (
    <div data-section className="ledger-section" id={anchor} tabIndex={-1}>
      <div aria-hidden="true" className="ledger-section-rule">
        <span className="ledger-section-dot" data-reveal="pop" />
        <span className="ledger-section-line" data-reveal="rule" />
      </div>
      <h2 className="ledger-section-heading" data-reveal="up">
        {renderEmphasis(block.text, block.emphasis)}
      </h2>
    </div>
  );
}

/**
 * renders a non-heading content block
 * @param block paragraph, pull quote, code, or figure block
 * @param isLede whether the block is the opening paragraph
 * @returns rendered block
 */
function renderBlock(
  block: Exclude<ContentBlock, HeadingBlock>,
  isLede: boolean,
): ReactNode {
  switch (block.kind) {
    case 'paragraph':
      return <p className={isLede ? 'codex-lede' : undefined}>{block.text}</p>;
    case 'pull':
      return (
        <blockquote className="codex-pull" data-reveal="blur">
          {block.text}
        </blockquote>
      );
    case 'code':
      return (
        <div data-reveal="up">
          <CodeBlock
            caption={block.caption}
            language={block.language}
            source={block.source}
          />
        </div>
      );
    default:
      return (
        <figure className="codex-figure">
          <div
            className="codex-figure-frame"
            data-asset-key={getAssetKey(block.src)}
            data-asset-kind="blog">
            <Image
              fill
              alt={block.alt}
              className="object-cover opacity-95 mix-blend-multiply"
              placeholder="blur"
              sizes="(max-width: 768px) 92vw, 38rem"
              src={block.src}
            />
          </div>
          {block.caption ? (
            <figcaption className="codex-figcap">{block.caption}</figcaption>
          ) : null}
        </figure>
      );
  }
}

/**
 * wraps the first occurrence of `emphasis` inside `text` in an `<em>`; the
 * raw text is returned when there is no emphasis or it is not found
 * @param text complete heading text
 * @param emphasis exact fragment to emphasize
 * @returns plain text or nodes containing the emphasized fragment
 */
function renderEmphasis(text: string, emphasis: string | undefined): ReactNode {
  const matchIndex = emphasis ? text.indexOf(emphasis) : -1;
  if (!emphasis || matchIndex < 0) {
    return text;
  }

  return (
    <>
      {text.slice(0, matchIndex)}
      <em>{emphasis}</em>
      {text.slice(matchIndex + emphasis.length)}
    </>
  );
}
