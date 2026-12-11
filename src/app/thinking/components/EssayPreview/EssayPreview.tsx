import Image from 'next/image';

import { EssayPlate } from '#components';

import type { FC, Ref } from 'react';

/** what the preview window needs to know about an essay */
export interface PreviewEntry {
  /** essay slug selecting the plate */
  slug: string;
  /** path of the pre-sized watercolor thumbnail */
  thumb: string;
  /** asset-set key of the thumbnail */
  assetKey: string;
  /** figure caption, e.g. `Fig. 3 — the loop, in one breath` */
  figure: string;
  /** handwritten margin note */
  note: string;
}

/** props accepted by `EssayPreview` */
export type EssayPreviewProps = {
  /** every essay whose watercolor can be shown; inactive art fades out */
  entries: readonly PreviewEntry[];
  /** essay currently shown in the window */
  active: PreviewEntry;
  /** the moving window, so the ledger can let it follow the pointer */
  ref?: Ref<HTMLDivElement>;
};

const PLATE_DELAY_MS = 40;

/**
 * sticky preview window beside the ledger on wide screens: a watercolor thumb
 * under a paper veil, registration marks, the active essay's self-drawing
 * plate, its figure caption, and a handwritten note. decorative — every fact
 * it shows is also on the row it mirrors
 * @param props component props
 * @param props.entries essays whose art can be shown
 * @param props.active essay currently shown
 * @param props.ref the moving window element
 * @returns the preview aside
 */
export const EssayPreview: FC<EssayPreviewProps> = ({
  entries,
  active,
  ref,
}) => (
  <aside aria-hidden="true" className="ledger-preview">
    <div className="ledger-preview-window" ref={ref}>
      <figure className="ledger-preview-figure">
        {entries.map((entry) => (
          <span
            className="ledger-preview-art"
            data-active={entry.slug === active.slug || undefined}
            data-asset-key={entry.assetKey}
            data-asset-kind="blog/thumbs"
            key={entry.slug}>
            <Image fill alt="" sizes="20.5rem" src={entry.thumb} />
          </span>
        ))}
        <span className="ledger-preview-veil" />
        <span className="plate-reg plate-reg-tl" />
        <span className="plate-reg plate-reg-tr" />
        <span className="plate-reg plate-reg-bl" />
        <span className="plate-reg plate-reg-br" />
        <div className="ledger-preview-plate">
          <EssayPlate
            active
            delay={PLATE_DELAY_MS}
            key={active.slug}
            slug={active.slug}
          />
        </div>
        <figcaption className="ledger-preview-caption">
          {active.figure}
        </figcaption>
      </figure>
      <span className="ledger-preview-note">{active.note}</span>
    </div>
  </aside>
);
