'use client';

import { useRef } from 'react';

import { ArrowIcon } from '../ArrowIcon';
import controls from '../controls.module.css';
import { FlightSky } from '../FlightSky';
import { joinClasses } from '../motion';
import { PlaneIcon } from '../PlaneIcon';
import { CROWD_SIZE } from '../RandomStudio.helpers';
import styles from '../RandomStudio.module.css';
import { useFlightRun } from '../useFlightRun';

import type { FC } from 'react';

const THESIS_URL = 'https://doi.org/10.25560/67877';

/**
 * the "where will it land" experiment: throw one paper plane, or a hundred,
 * and watch where they come down
 * @returns the homepage section with id `random`
 */
export const RandomStudio: FC = () => {
  const trails = useRef<SVGGElement>(null);
  const landings = useRef<SVGGElement>(null);
  const dart = useRef<SVGGElement>(null);
  const { run, fly } = useFlightRun({ trails, landings, dart });

  return (
    <section
      aria-labelledby="random-title"
      className={styles.section}
      id="random">
      <div className={styles.copy}>
        <div className={controls.label}>
          <PlaneIcon className={styles.plane} />
          Random Studio
        </div>
        <h2 className={controls.heading} id="random-title">
          Where will
          <br className={styles.break} /> <em>it land?</em>
        </h2>
        <p className={controls.body}>
          I love paper planes. Give me one and I want to see how far it’ll go.
          Give me a hundred and I want to see where they tend to land.
        </p>
        <p className={controls.body}>
          Random Studio is where I play with the patterns hidden in chance. In
          my research, I found myself asking why companies with such different
          stories show similar patterns of growth and failure.
        </p>
        <a
          className={joinClasses(controls.action, controls.ink, styles.thesis)}
          href={THESIS_URL}
          rel="noopener noreferrer"
          target="_blank">
          Read my thesis <ArrowIcon className={controls.icon} direction="out" />
        </a>
      </div>

      <div className={styles.field}>
        <FlightSky dart={dart} landings={landings} run={run} trails={trails} />

        <div className={styles.buttons}>
          <button
            className={joinClasses(
              controls.action,
              controls.primary,
              styles.launch,
            )}
            type="button"
            onClick={() => fly(CROWD_SIZE)}>
            {run.launchLabel} <ArrowIcon className={controls.icon} />
          </button>
          <button
            className={joinClasses(controls.action, controls.ink)}
            type="button"
            onClick={() => fly(1)}>
            Fly one
          </button>
        </div>
        <div className={styles.status} role="status">
          {run.status}
        </div>
      </div>
    </section>
  );
};
