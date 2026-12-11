import Link from 'next/link';

import { THEMES_ANCHOR } from '#content';

import type { FC } from 'react';

import type { Essay, RelatedEssay } from '#content';

/** props accepted by `EssayEndnotes` */
export type EssayEndnotesProps = {
  /** theme tags of the essay */
  tags: readonly string[];
  /** external sources the essay points to */
  links?: NonNullable<Essay['links']>;
  /** essays sharing a theme word with this one */
  related: readonly RelatedEssay[];
};

/**
 * closing matter of an essay: the themes row, the sources list, and the
 * connected notes, each labelled in hand with the theme word it shares
 * @param props inputs listed below
 * @param props.tags theme tags of the essay
 * @param props.links external sources
 * @param props.related essays sharing a theme word
 * @returns the themes row, sources, and connected notes
 */
export const EssayEndnotes: FC<EssayEndnotesProps> = ({
  tags,
  links,
  related,
}) => (
  <>
    <div className="codex-themes" id={THEMES_ANCHOR} tabIndex={-1}>
      <strong className="codex-themes-label">Themes</strong>
      {tags.map((tag) => (
        <span key={tag}>{tag}</span>
      ))}
    </div>

    {links?.length ? (
      <nav aria-label="Essay sources" className="codex-related">
        {links.map((link) => (
          <a
            href={link.href}
            key={link.href}
            rel="noopener noreferrer"
            target="_blank">
            {link.label} <span aria-hidden="true">↗</span>
          </a>
        ))}
      </nav>
    ) : null}

    {related.length ? (
      <section aria-labelledby="connected-notes" className="ledger-connected">
        <h2 className="ledger-connected-heading" id="connected-notes">
          Connected notes
        </h2>
        <ul className="ledger-connected-list">
          {related.map((note) => (
            <li key={note.slug}>
              <Link
                className="ledger-connected-link"
                data-reveal="up"
                href={`/thinking/${note.slug}`}>
                <span aria-hidden="true" className="ledger-connected-dot" />
                <span className="ledger-connected-word">{note.sharedWord}</span>
                <span className="ledger-connected-title">{note.title}</span>
                <span aria-hidden="true" className="ledger-connected-arrow">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    ) : null}
  </>
);
