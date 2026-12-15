import Link from 'next/link';

import { essays } from '#content';

import { formatEssayDate, toIsoDate } from '../../../blog/blog.helpers';

import { FeaturedWriting } from '../FeaturedWriting';
import styles from '../Home.module.css';
import { pickFeatures } from '../Journal.helpers';

import type { FC } from 'react';

const features = [
  [
    'the-polite-agent',
    'A collaborator leaves the room slightly easier than they entered it.',
  ],
  [
    'designing-tools-that-disappear-into-the-work',
    'The light is good. The acoustics are quiet. The doors open the way you expected.',
  ],
  [
    'presetter-v9-configuration-with-a-memory',
    'Version 9 does not make configuration disappear. It makes configuration quieter because its decisions have somewhere to live.',
  ],
] as const;

const pieces = pickFeatures(essays, features);

/**
 * Featured writing followed by the archive of published essays.
 * @returns reading selector and essay archive
 */
export const Journal: FC = () => (
  <>
    <FeaturedWriting pieces={pieces} />
    <section className={styles.journal} id="journal">
      <details open>
        <summary>
          Blog <small>{essays.length} essays</small>
        </summary>
        <ol>
          {essays.map(({ slug, title, date }) => (
            <li key={slug}>
              <Link href={'/blog/' + slug}>
                <span>{title}</span>
                <time dateTime={toIsoDate(date)}>{formatEssayDate(date)}</time>
              </Link>
            </li>
          ))}
        </ol>
      </details>
    </section>
  </>
);
