import Link from 'next/link';
import { useId } from 'react';

import { EssayPlate } from '#components';

import type { FC } from 'react';

/** an essay as the ledger presents it */
export interface LedgerEntry {
  /** essay slug, used for the route and the plate */
  slug: string;
  /** essay title */
  title: string;
  /** publication date as displayed */
  date: string;
  /** four-digit publication year */
  year: string;
  /** estimated reading time as displayed */
  readingTime: string;
  /** category the essay is filed under */
  category: string;
  /** one-paragraph summary */
  summary: string;
  /** path of the pre-sized watercolor thumbnail */
  thumb: string;
  /** asset-set key of the thumbnail */
  assetKey: string;
  /** zero-padded ledger number */
  number: string;
  /** figure caption, e.g. `Fig. 3 — the loop, in one breath` */
  figure: string;
  /** handwritten margin note */
  note: string;
}

/** props accepted by `LedgerRow` */
export type LedgerRowProps = {
  /** essay presented by the row */
  entry: LedgerEntry;
  /** whether the essay matches the selected category; otherwise the row collapses */
  isMatch: boolean;
  /** whether this is the first visible row of its year, which shows the year */
  isFirstOfYear: boolean;
  /** whether the row is hovered or focused */
  isHot: boolean;
  /** whether another row is hot, which dims this one */
  isDimmed: boolean;
  /** called with the essay slug when the row is hovered or focused */
  onActivate: (slug: string) => void;
};

const ARROW_WIDTH_PX = 38;
const ARROW_VIEWBOX_WIDTH = 44;
const ARROW_VIEWBOX_HEIGHT = 24;
const ARROW_HEIGHT_PX =
  (ARROW_WIDTH_PX * ARROW_VIEWBOX_HEIGHT) / ARROW_VIEWBOX_WIDTH;

/**
 * one line of the essay ledger: year, number, italic title, date and reading
 * time, and a drawing arrow. when hot the title shifts and turns accent, the
 * arrow draws, an underline sweeps in, and on wide screens the summary opens.
 * rows outside the selected category collapse and leave the tab order
 * @param props component props
 * @param props.entry essay presented by the row
 * @param props.isMatch whether the row is in the selected category
 * @param props.isFirstOfYear whether the row shows its year
 * @param props.isHot whether the row is hovered or focused
 * @param props.isDimmed whether another row is hot
 * @param props.onActivate hover and focus callback
 * @returns ledger row linking to the essay
 */
export const LedgerRow: FC<LedgerRowProps> = ({
  entry,
  isMatch,
  isFirstOfYear,
  isHot,
  isDimmed,
  onActivate,
}) => {
  const summaryId = useId();
  const activate = (): void => onActivate(entry.slug);

  return (
    <div
      className="ledger-row"
      data-dimmed={isDimmed || undefined}
      data-hot={isHot || undefined}
      data-match={isMatch || undefined}
      inert={!isMatch}>
      <div className="ledger-row-clip">
        <Link
          aria-describedby={summaryId}
          className="ledger-row-link"
          data-reveal="up"
          href={`/thinking/${entry.slug}`}
          onFocus={activate}
          onMouseEnter={activate}>
          <span
            aria-hidden="true"
            className="ledger-row-year"
            data-first-of-year={isFirstOfYear || undefined}>
            {entry.year}
          </span>
          <span aria-hidden="true" className="ledger-row-number">
            {entry.number}
          </span>
          <span aria-hidden="true" className="ledger-row-plate">
            <EssayPlate slug={entry.slug} />
          </span>
          <span className="ledger-row-title">{entry.title}</span>
          <span className="ledger-row-meta label-caps">
            {entry.date} / {entry.readingTime}
          </span>
          <span className="ledger-row-arrow">
            <svg
              aria-hidden="true"
              className="ledger-arrow"
              fill="none"
              height={ARROW_HEIGHT_PX}
              viewBox={`0 0 ${ARROW_VIEWBOX_WIDTH} ${ARROW_VIEWBOX_HEIGHT}`}
              width={ARROW_WIDTH_PX}>
              <path d="M2,12 H41 M31,3 L41,12 L31,21" pathLength={1} />
            </svg>
          </span>
          {/* NOTE: kept out of the link's name; it is read as the link's description instead */}
          <span
            aria-hidden="true"
            className="ledger-row-summary"
            id={summaryId}>
            <span className="ledger-row-summary-clip">
              <span className="ledger-row-summary-text">{entry.summary}</span>
            </span>
          </span>
          <span aria-hidden="true" className="ledger-row-sweep" />
        </Link>
      </div>
    </div>
  );
};
