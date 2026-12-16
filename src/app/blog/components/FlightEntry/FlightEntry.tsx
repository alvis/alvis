import Image from 'next/image';
import Link from 'next/link';

import styles from './FlightEntry.module.css';

import type { FC } from 'react';

import type { FlightEntryData } from '../FlightEntries/FlightEntries.helpers';

/** width and height hinted to the watercolour plate, a wide landscape */
const PLATE_WIDTH = 1740;
const PLATE_HEIGHT = 624;

/** props accepted by `FlightEntry` */
export type FlightEntryProps = {
  /** the row to show */
  entry: FlightEntryData;
  /** whether the row opens the list with its watercolour plate */
  isLead: boolean;
};

/**
 * one row of the Flight log. the whole row is a single link named after the
 * essay title and described by its date, topic and reading time; the folio
 * number, the plate and the arrow are decoration. the lead row shows the
 * watercolour plate beside a large title, every other row is a compact line
 * @param props component props
 * @param props.entry the row to show
 * @param props.isLead whether the row opens the list
 * @returns the row link
 */
export const FlightEntry: FC<FlightEntryProps> = ({ entry, isLead }) => {
  const titleId = `flight-${entry.slug}-title`;
  const dateId = `flight-${entry.slug}-date`;
  const infoId = `flight-${entry.slug}-info`;
  const date = (
    <time className={styles.date} dateTime={entry.isoDate} id={dateId}>
      {entry.date}
    </time>
  );
  const info = (
    <small className={styles.info} id={infoId}>
      {`${entry.topic} · ${entry.readingTime}`}
    </small>
  );
  const number = (
    <span aria-hidden="true" className={styles.number}>
      {entry.number}
    </span>
  );
  const arrow = (
    <span aria-hidden="true" className={styles.rise}>
      ↗
    </span>
  );

  return (
    <Link
      aria-describedby={`${dateId} ${infoId}`}
      aria-labelledby={titleId}
      className={isLead ? styles.lead : styles.short}
      href={entry.href}>
      {isLead ? (
        <>
          <Image
            alt=""
            className={styles.plate}
            height={PLATE_HEIGHT}
            loading="eager"
            sizes="(max-width: 720px) 88vw, 620px"
            src={entry.image}
            width={PLATE_WIDTH}
          />
          <div className={styles.leadText}>
            <span className={styles.leadMeta}>
              {number}
              {date}
            </span>
            <h2 className={styles.leadTitle} id={titleId}>
              {entry.title}
            </h2>
            <span className={styles.leadFoot}>
              {info}
              {arrow}
            </span>
          </div>
        </>
      ) : (
        <>
          {number}
          {date}
          <h2 className={styles.title} id={titleId}>
            {entry.title}
          </h2>
          {info}
          {arrow}
        </>
      )}
    </Link>
  );
};
