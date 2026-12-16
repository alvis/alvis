import Link from 'next/link';

import invitation from '#styles/Invitation.module.css';

import styles from '../Home.module.css';
import { ProjectList } from '../ProjectList';
import { ProjectMark } from '../ProjectMark';
import { work } from '../work';

import type { FC } from 'react';

/**
 * Project pitches that open one by one and can be reached by anchor.
 * @returns disclosure list of selected projects
 */
export const Projects: FC = () => (
  <section className={styles.projects} id="projects">
    <h2>
      Things I’ve <em>made</em>
    </h2>
    <ProjectList>
      {work.map(({ id, name, pitch, question, story, url, visit }) => (
        <details id={id} key={id}>
          <summary>
            <ProjectMark id={id} />
            <strong>
              {name}
              <small>{pitch}</small>
            </strong>
            <span>{question}</span>
          </summary>
          <div>
            <p>{story}</p>
            <a href={url}>{visit} ↗</a>
          </div>
        </details>
      ))}
    </ProjectList>
    <Link className={invitation.trail} href="/work">
      Explore all my projects <span aria-hidden="true">↗</span>
    </Link>
  </section>
);
