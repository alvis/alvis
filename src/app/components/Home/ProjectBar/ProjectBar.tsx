import styles from '../Home.module.css';
import { ProjectMark } from '../ProjectMark';
import { work } from '../work';

import type { FC } from 'react';

/**
 * Jump links to each selected project.
 * @returns navigation bar of project anchors
 */
export const ProjectBar: FC = () => (
  <nav aria-label="Selected projects" className={styles.bar}>
    {work.map(({ id, name, action }) => (
      <a href={'#' + id} key={id}>
        <ProjectMark id={id} />
        <strong>{name}</strong>
        <small>{action}</small>
        <span aria-hidden="true">↘</span>
      </a>
    ))}
  </nav>
);
