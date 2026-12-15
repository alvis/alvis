import Image from 'next/image';
import { Fragment } from 'react';

import { OPENING_ANCHOR, getSectionAnchor } from '#content';

import { HarnessFigure } from '../../../thinking/[slug]/components/HarnessFigure';
import { CopyableCode } from '../CopyableCode';

import styles from './ArticleBody.module.css';

import type { FC, ReactNode } from 'react';

import type { ContentBlock } from '#content';

/** props accepted by `ArticleBody` */
export type ArticleBodyProps = {
  /** ordered content blocks of the essay */
  blocks: readonly ContentBlock[];
  /** Show the interactive model loop after the first code listing. */
  showHarness?: boolean;
};

/** heading content block */
type HeadingBlock = Extract<ContentBlock, { kind: 'heading' }>;

/** content block that is not a heading */
type FlowBlock = Exclude<ContentBlock, HeadingBlock>;

/**
 * the essay prose in the Horizon voice: a drop-cap opening paragraph, section
 * headings with an italic emphasis, pull quotes, captioned code listings with
 * a copy button, and figures. section headings carry the `section-n` ids the
 * rest of the site links to
 * @param props component props
 * @param props.blocks ordered content blocks
 * @param props.showHarness whether to include the loop visualisation
 * @returns the essay body
 */
export const ArticleBody: FC<ArticleBodyProps> = ({
  blocks,
  showHarness = false,
}) => {
  const listing = blocks.findIndex((block) => block.kind === 'code');
  const openingIndex = blocks.findIndex((block) => block.kind === 'paragraph');
  const headings = blocks.filter(
    (block): block is HeadingBlock => block.kind === 'heading',
  );

  return (
    <div className={styles.prose} id={OPENING_ANCHOR}>
      {blocks.map((block, index) => (
        <Fragment key={index}>
          {block.kind === 'heading'
            ? renderHeading(block, getSectionAnchor(headings.indexOf(block)))
            : renderBlock(block, index, index === openingIndex)}
          {showHarness && index === listing ? (
            <HarnessFigure caption="The four things a harness does" />
          ) : null}
        </Fragment>
      ))}
    </div>
  );
};

/**
 * renders a section heading
 * @param block heading block with its optional emphasized words
 * @param anchor element id the heading can be linked by
 * @returns the section heading
 */
function renderHeading(block: HeadingBlock, anchor: string): ReactNode {
  const emphasisAt = block.emphasis ? block.text.indexOf(block.emphasis) : -1;

  return (
    <h2 className={styles.heading} id={anchor}>
      {block.emphasis && emphasisAt >= 0 ? (
        <>
          {block.text.slice(0, emphasisAt)}
          <em className={styles.accent}>{block.emphasis}</em>
          {block.text.slice(emphasisAt + block.emphasis.length)}
        </>
      ) : (
        block.text
      )}
    </h2>
  );
}

/**
 * renders a paragraph, pull quote, code listing or figure
 * @param block content block that is not a heading
 * @param index position of the block in the essay, which keeps ids unique
 * @param isOpening whether the block is the opening paragraph
 * @returns the rendered block
 */
function renderBlock(
  block: FlowBlock,
  index: number,
  isOpening: boolean,
): ReactNode {
  switch (block.kind) {
    case 'paragraph':
      return (
        <p className={isOpening ? styles.opening : undefined}>{block.text}</p>
      );
    case 'pull':
      return <blockquote className={styles.pull}>{block.text}</blockquote>;
    case 'code':
      return (
        <CopyableCode
          caption={block.caption}
          id={`code-${index}`}
          language={block.language}
          source={block.source}
        />
      );
    default:
      return (
        <figure className={styles.figure}>
          <Image
            alt={block.alt}
            className={styles.picture}
            placeholder="blur"
            sizes="(max-width: 720px) 88vw, 690px"
            src={block.src}
          />
          {block.caption ? (
            <figcaption className={styles.figcaption}>
              {block.caption}
            </figcaption>
          ) : null}
        </figure>
      );
  }
}
