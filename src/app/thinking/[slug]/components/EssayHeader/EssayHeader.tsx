import type { FC } from 'react';

import type { Essay } from '#content';

/** props accepted by `EssayHeader` */
export type EssayHeaderProps = {
  /** essay whose category, title, summary, date, and reading time are shown */
  essay: Essay;
  /** two-digit catalog number, e.g. `03` */
  number: string;
};

/** wait before the first title word rises */
const TITLE_DELAY_MS = 80;
/** stagger between successive title words */
const TITLE_STAGGER_MS = 70;
const DEK_DELAY_MS = 380;
const META_DELAY_MS = 480;

/**
 * essay masthead: italic kicker, a title whose words rise one after another
 * and end on a full stop, the summary as dek, and the mono meta line. the
 * title is read as one phrase by assistive technology while its animated
 * words are hidden from it
 * @param props inputs listed below
 * @param props.essay essay to introduce
 * @param props.number two-digit catalog number
 * @returns the masthead header element
 */
export const EssayHeader: FC<EssayHeaderProps> = ({ essay, number }) => {
  const title = `${essay.title}.`;

  return (
    <header>
      <p className="codex-kicker">{essay.category} — Field Note</p>
      <h1 className="codex-title">
        <span className="sr-only">{title}</span>
        <span aria-hidden="true" className="ledger-title-words">
          {title.split(' ').map((word, index) => (
            <span
              data-d={TITLE_DELAY_MS + index * TITLE_STAGGER_MS}
              data-reveal="word"
              key={index}>
              {word}
            </span>
          ))}
        </span>
      </h1>
      <p className="codex-dek" data-d={DEK_DELAY_MS} data-reveal="up">
        {essay.summary}
      </p>
      <p className="codex-meta" data-d={META_DELAY_MS} data-reveal="up">
        {[`No. ${number}`, essay.date, essay.readingTime, essay.category].join(
          ' · ',
        )}
      </p>
    </header>
  );
};
