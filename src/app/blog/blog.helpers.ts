import type { Essay } from '#content';

/** canonical path of the Flight log index */
export const BLOG_PATH = '/blog';

/** byline shown on every essay */
export const AUTHOR_NAME = 'Alvis Tang';

/** profile the "Follow on X" links point to */
export const X_PROFILE_URL = 'https://x.com/alvvst';

/** short, human-readable date parts parsed from an essay's `date` */
interface DateParts {
  /** four-digit year */
  year: string;
  /** one-based month number */
  month: number;
  /** day of the month without padding */
  day: number;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

/** length of the month abbreviation an essay date starts with */
const MONTH_ABBREVIATION_LENGTH = 3;

/** matches essay dates such as `Jun 27, 2026` or `May 02, 2025` */
const ESSAY_DATE_PATTERN = /^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/;

/**
 * builds the canonical path of the index or of one essay
 * @param slug essay slug, omitted for the index
 * @returns root-relative path under `/blog`
 */
export function getBlogHref(slug?: string): string {
  return slug ? `${BLOG_PATH}/${slug}` : BLOG_PATH;
}

/**
 * splits an essay date without going through `Date`, so the result never
 * shifts with the build machine's time zone
 * @param date essay date such as `Jun 27, 2026`
 * @returns the date parts, or `undefined` when the format is not recognized
 */
function parseEssayDate(date: string): DateParts | undefined {
  const match = ESSAY_DATE_PATTERN.exec(date);
  const monthIndex = MONTH_NAMES.findIndex(
    (name) => name.slice(0, MONTH_ABBREVIATION_LENGTH) === match?.[1],
  );
  const [, , day, year] = match ?? [];

  return match && monthIndex >= 0 && day && year
    ? { year, month: monthIndex + 1, day: Number(day) }
    : undefined;
}

/**
 * formats an essay date the way the Flight log prints it
 * @param date essay date such as `Jun 27, 2026`
 * @returns day, full month and year such as `27 June 2026`; the input when it
 * cannot be parsed
 */
export function formatEssayDate(date: string): string {
  const parts = parseEssayDate(date);

  return parts
    ? `${parts.day} ${MONTH_NAMES[parts.month - 1]} ${parts.year}`
    : date;
}

/**
 * converts an essay date to the machine-readable value of a `<time>` element
 * @param date essay date such as `Jun 27, 2026`
 * @returns ISO calendar date such as `2026-06-27`; the input when it cannot be
 * parsed
 */
export function toIsoDate(date: string): string {
  const parts = parseEssayDate(date);

  return parts
    ? `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`
    : date;
}

/**
 * orders essays from the newest to the oldest; equal dates keep their order
 * @param essays published essays in any order
 * @returns a new array sorted by publication date, newest first
 */
export function sortNewestFirst(essays: readonly Essay[]): Essay[] {
  return [...essays].sort((left, right) =>
    toIsoDate(right.date).localeCompare(toIsoDate(left.date)),
  );
}

/**
 * picks the essay offered under "Read next": the one published just before
 * the current essay, wrapping from the oldest back to the newest
 * @param essays published essays, newest first
 * @param slug slug of the essay being read
 * @returns the next essay, or `undefined` when there is no other essay
 */
export function getReadNextEssay(
  essays: readonly Essay[],
  slug: string,
): Essay | undefined {
  const index = essays.findIndex((essay) => essay.slug === slug);
  const next = index < 0 ? undefined : essays[(index + 1) % essays.length];

  return next && next.slug !== slug ? next : undefined;
}
