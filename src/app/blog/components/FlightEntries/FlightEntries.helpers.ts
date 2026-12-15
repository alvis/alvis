import {
  formatEssayDate,
  getBlogHref,
  sortNewestFirst,
  toIsoDate,
} from '../../blog.helpers';

import type { Essay } from '#content';

/** the topic that lists every essay */
export const ALL_TOPIC = 'All';

/** glyphs that tell the topic tabs apart, handed out in tab order */
const TOPIC_SYMBOLS = ['✳', '✧', '⌂', '◇', '❧'] as const;

/** one row of the Flight log, prepared on the server for the client list */
export interface FlightEntryData {
  /** route slug of the essay */
  slug: string;
  /** canonical link target */
  href: string;
  /** essay title */
  title: string;
  /** two-digit folio number, the newest essay carrying the highest number */
  number: string;
  /** date as printed, such as `27 June 2026` */
  date: string;
  /** machine-readable date of the `<time>` element */
  isoDate: string;
  /** topic the essay is filed under */
  topic: string;
  /** reading time such as `8 min` */
  readingTime: string;
  /** public path of the essay's watercolour plate */
  image: string;
}

/** one tab of the topic filter */
export interface TopicTab {
  /** topic name, also the value that selects the tab */
  label: string;
  /** number of essays under the topic */
  count: number;
  /** decorative glyph shown before the label */
  symbol: string;
}

/**
 * turns the published essays into Flight log rows, newest first. folio
 * numbers count from the oldest essay so a row keeps its number under any
 * filter
 * @param essays published essays in any order
 * @returns rows ordered from the newest to the oldest essay
 */
export function getFlightEntries(essays: readonly Essay[]): FlightEntryData[] {
  const sorted = sortNewestFirst(essays);

  return sorted.map((essay, index) => ({
    slug: essay.slug,
    href: getBlogHref(essay.slug),
    title: essay.title,
    number: String(sorted.length - index).padStart(2, '0'),
    date: formatEssayDate(essay.date),
    isoDate: toIsoDate(essay.date),
    topic: essay.topic ?? essay.category,
    readingTime: essay.readingTime,
    image: essay.image,
  }));
}

/**
 * builds the topic tabs: `All` first, then every topic in alphabetical order,
 * each with the number of essays it holds
 * @param entries Flight log rows
 * @returns tabs in display order
 */
export function getTopicTabs(entries: readonly FlightEntryData[]): TopicTab[] {
  const topics = [...new Set(entries.map(({ topic }) => topic))].sort(
    (left, right) => left.localeCompare(right),
  );

  return [
    { label: ALL_TOPIC, count: entries.length },
    ...topics.map((label) => ({
      label,
      count: entries.filter(({ topic }) => topic === label).length,
    })),
  ].map((tab, index) => ({
    ...tab,
    symbol: TOPIC_SYMBOLS[index % TOPIC_SYMBOLS.length] ?? '',
  }));
}

/**
 * keeps the rows that belong to a topic
 * @param entries Flight log rows
 * @param topic selected topic, `All` keeps every row
 * @returns the matching rows in their original order
 */
export function filterEntries(
  entries: readonly FlightEntryData[],
  topic: string,
): FlightEntryData[] {
  return topic === ALL_TOPIC
    ? [...entries]
    : entries.filter((entry) => entry.topic === topic);
}

/**
 * words the number of rows on show for the live count
 * @param count number of rows
 * @returns `1 piece` or `n pieces`
 */
export function formatPieceCount(count: number): string {
  return `${count} ${count === 1 ? 'piece' : 'pieces'}`;
}

/**
 * zero-pads a tab count the way the design prints it
 * @param count number of essays
 * @returns at least two digits
 */
export function formatTabCount(count: number): string {
  return String(count).padStart(2, '0');
}
