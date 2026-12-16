import Image from 'next/image';

import styles from './ProjectTabs.module.css';

import type { FC } from 'react';

import type { Project } from '#content';

/** Props for a collection with at least one project. */
export type ProjectTabsProps = {
  projects: readonly [Project, ...Project[]];
};

/**
 * A linked index with permanent destinations, even when the notes are folded.
 * @param props collection options
 * @param props.projects projects in display order
 */
export const ProjectTabs: FC<ProjectTabsProps> = ({ projects }) => (
  <div className={styles.collection}>
    <nav aria-label="Project selector">
      {projects.map(({ slug, name }, index) => (
        <a href={`#project-${slug}`} key={slug}>
          <sup aria-hidden="true">{String(index + 1).padStart(2, '0')}</sup>
          {name}
        </a>
      ))}
    </nav>
    {projects.map((project, index) => (
      <article id={`project-${project.slug}`} key={project.slug} tabIndex={-1}>
        {project.illustration && (
          <figure>
            <Image
              alt=""
              height={624}
              loading={index === 0 ? 'eager' : 'lazy'}
              src={project.illustration}
              width={1740}
            />
            <figcaption>{project.question}</figcaption>
          </figure>
        )}
        <div>
          <p className={styles.meta}>
            {String(index + 1).padStart(2, '0')} · {project.kind}
          </p>
          <h2>{project.name}</h2>
          <p>{project.summary}</p>
          <div className={styles.links}>
            {project.links.map(({ href, label }) => (
              <a
                href={href}
                key={href}
                rel={
                  href.startsWith('http') ? 'noopener noreferrer' : undefined
                }
                target={href.startsWith('http') ? '_blank' : undefined}>
                {label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </div>
        <details>
          <summary>
            Project notes <span>· {project.status}</span>
          </summary>
          <dl>
            {project.proof.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <ul>
            {project.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        </details>
      </article>
    ))}
  </div>
);
