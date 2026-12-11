import { getEssayPlate } from '#components';
import { getAssetKey, getEssayThumbPath } from '#content';

import type { Essay } from '#content';

import type { CategoryTab } from '../CategoryTabs';
import type { LedgerEntry } from '../LedgerRow';

/** a ledger entry with its visibility under the selected category */
export interface LedgerRowState {
  /** essay presented by the row */
  entry: LedgerEntry;
  /** whether the essay matches the selected category */
  isMatch: boolean;
  /** whether this is the first matching row of its year */
  isFirstOfYear: boolean;
}

/** running state while walking the ledger in order */
interface LedgerRowAccumulator {
  /** rows built so far */
  rows: LedgerRowState[];
  /** year of the last matching row, if any */
  lastYear?: string;
}

/** the tab that shows every essay */
export const ALL_CATEGORY = 'All';

/** caption shown under the tabs for each category */
export const categoryDescriptionByLabel: Readonly<Record<string, string>> = {
  [ALL_CATEGORY]:
    'Every note in the notebook, newest ideas alongside the oldest.',
  'Open source': 'Tools released in public, and the decisions they carry.',
  'Systems': 'Context, infrastructure, and the apparatus around the model.',
  'Agents': 'What it takes for an agent to act well — and when not to.',
  'Product': 'Interfaces that recede so the work stays visible.',
  'Notebook': 'Small working sketches, built to think with.',
};

const COUNT_DIGITS = 2;
const YEAR_DIGITS = 4;

/**
 * shapes essays into ledger entries, numbering them in list order
 * @param essays essays, newest first
 * @returns one entry per essay
 */
export function toLedgerEntries(essays: readonly Essay[]): LedgerEntry[] {
  return essays.map((essay, index) => {
    const { caption, note } = getEssayPlate(essay.slug);
    const thumb = getEssayThumbPath(essay.image);

    return {
      slug: essay.slug,
      title: essay.title,
      date: essay.date,
      year: essay.date.slice(-YEAR_DIGITS),
      readingTime: essay.readingTime,
      category: essay.category,
      summary: essay.summary,
      thumb,
      assetKey: getAssetKey(thumb),
      number: padCount(index + 1),
      figure: `Fig. ${index + 1} — ${caption}`,
      note,
    };
  });
}

/**
 * lists the category tabs: `All` first, then each category in order of first
 * appearance, each with its essay count
 * @param essays essays to group
 * @returns tabs in display order
 */
export function listCategoryTabs(essays: readonly Essay[]): CategoryTab[] {
  const categories = [...new Set(essays.map(({ category }) => category))];

  return [
    { label: ALL_CATEGORY, countLabel: padCount(essays.length) },
    ...categories.map((label) => ({
      label,
      countLabel: padCount(
        essays.filter(({ category }) => category === label).length,
      ),
    })),
  ];
}

/**
 * marks which entries match a category and which matching entry opens each year
 * @param entries ledger entries in display order
 * @param category selected category label
 * @returns every entry with its visibility
 */
export function toLedgerRows(
  entries: readonly LedgerEntry[],
  category: string,
): LedgerRowState[] {
  return entries.reduce<LedgerRowAccumulator>(
    ({ rows, lastYear }, entry) => {
      const isMatch = category === ALL_CATEGORY || entry.category === category;

      return {
        rows: [
          ...rows,
          { entry, isMatch, isFirstOfYear: isMatch && entry.year !== lastYear },
        ],
        lastYear: isMatch ? entry.year : lastYear,
      };
    },
    { rows: [] },
  ).rows;
}

/**
 * zero-pads a count for the ledger's two-digit numbering
 * @param count number to format
 * @returns the padded number, e.g. `07`
 */
export function padCount(count: number): string {
  return String(count).padStart(COUNT_DIGITS, '0');
}
