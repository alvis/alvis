import { projects } from '#content';
import styles from '#styles/Notebook.module.css';

import { ProjectTabs } from '../ProjectTabs';

import type { FC } from 'react';

/** A collection of projects organised around the questions that started them. */
export const WorkPage: FC = () => (
  <main className={styles.page} id="main-content" tabIndex={-1}>
    <header className={styles.head}>
      <p className={styles.label}>Projects</p>
      <h1>
        Things I’ve <em>made.</em>
      </h1>
      <p className={styles.lead}>
        Some questions I can work through on paper. For the others, I have to
        build something and see what happens.
      </p>
    </header>
    <ProjectTabs projects={projects} />
    <section className={styles.close}>
      <p className={styles.aside}>An open invitation</p>
      <h2>
        What would you <em>try?</em>
      </h2>
      <p>
        I’m looking for a team to try Contexta on one real job, from the first
        brief to the final decision. I’d love to hear where you lose the thread,
        or what you’d want to build together.
      </p>
      <a href="mailto:alvis@hilbert.space?subject=Building%20Contexta">
        Talk about building Contexta ↗
      </a>
    </section>
  </main>
);
