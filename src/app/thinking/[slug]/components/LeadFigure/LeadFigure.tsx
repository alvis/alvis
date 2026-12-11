import Image from 'next/image';

import { EssayPlate } from '#components';
import { getAssetKey, getEssayThumbPath } from '#content';

import type { FC } from 'react';

import type { Essay } from '#content';

/** props accepted by `LeadFigure` */
export type LeadFigureProps = {
  /** essay whose lead image, alt text, and plate are shown */
  essay: Essay;
};

const CLIP_DELAY_MS = 300;
/** the large plate starts drawing after the header has settled */
const PLATE_DELAY_MS = 900;

/**
 * lead figure at the top of an essay: the watercolor image washed into the
 * paper with the essay's plate drawn large over it, wiped in from the left,
 * with the alt text as caption. full-size png leads are swapped for their
 * webp thumbnail, which is all a washed backdrop needs
 * @param props inputs listed below
 * @param props.essay essay to illustrate
 * @returns the 16:9 captioned figure
 */
export const LeadFigure: FC<LeadFigureProps> = ({ essay }) => {
  const isPng = essay.image.endsWith('.png');
  const image = isPng ? getEssayThumbPath(essay.image) : essay.image;

  return (
    <figure
      className="codex-figure ledger-lead"
      data-d={CLIP_DELAY_MS}
      data-reveal="clip">
      <div
        className="codex-figure-frame"
        data-asset-key={getAssetKey(image)}
        data-asset-kind={isPng ? 'blog/thumbs' : 'blog'}>
        <Image
          fill
          preload
          // NOTE: decorative here: the figcaption already carries the description
          alt=""
          className="object-cover opacity-95 mix-blend-multiply"
          sizes="(max-width: 768px) 92vw, 38rem"
          src={image}
        />
        <span aria-hidden="true" className="ledger-lead-wash" />
        <span aria-hidden="true" className="ledger-lead-plate">
          <span>
            <EssayPlate active delay={PLATE_DELAY_MS} slug={essay.slug} />
          </span>
        </span>
      </div>
      <figcaption className="codex-figcap">{essay.imageAlt}</figcaption>
    </figure>
  );
};
