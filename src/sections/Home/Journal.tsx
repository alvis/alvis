import Link from 'next/link';

import { essays } from '#content';

import { formatEssayDate, toIsoDate } from '../../app/blog/blog.helpers';

import { FeaturedWriting } from './FeaturedWriting';
import styles from './Home.module.css';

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

const pieces = features.flatMap(([slug, quote]) => {
  const essay = essays.find((item) => item.slug === slug);

  return essay
    ? [
        {
          slug,
          quote,
          title: essay.title.split(':')[0] ?? essay.title,
          date: formatEssayDate(essay.date),
          isoDate: toIsoDate(essay.date),
        },
      ]
    : [];
});

export const Journal = (): React.JSX.Element => (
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
