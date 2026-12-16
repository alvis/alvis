import { BookEnd } from '../BookEnd';
import { FlightEntries } from '../FlightEntries';
import {
  getFlightEntries,
  getTopicTabs,
} from '../FlightEntries/FlightEntries.helpers';

import styles from './FlightLog.module.css';

import type { FC } from 'react';

import type { Essay } from '#content';

/** props accepted by `FlightLog` */
export type FlightLogProps = {
  /** published essays in any order */
  essays: readonly Essay[];
};

/**
 * the Flight log index: the title, the topic tabs with their counts, and the
 * essays as a ledger, newest first. the rows are derived here on the server so
 * only the prepared rows reach the client
 * @param props component props
 * @param props.essays published essays
 * @returns the index page content
 */
export const FlightLog: FC<FlightLogProps> = ({ essays }) => {
  const entries = getFlightEntries(essays);

  return (
    <>
      <header className={styles.head}>
        <h1 className={styles.title}>
          Flight <em className={styles.accent}>log.</em>
        </h1>
        <p className={styles.srOnly}>
          What I’m learning as I build, one question at a time.
        </p>
      </header>
      <FlightEntries entries={entries} tabs={getTopicTabs(entries)} />
      <BookEnd backHref="/" backLabel="Alvis Tang" />
    </>
  );
};
