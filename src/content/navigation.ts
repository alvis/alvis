import type { Essay } from './essays';

/** an in-page stop on an essay's reading rail */
export interface EssaySection {
  /** element id the stop links to */
  anchor: string;
  /** label shown on the rail */
  title: string;
}

/** an essay linked to another through a theme word both share */
export interface RelatedEssay {
  /** route slug of the related essay */
  slug: string;
  /** title of the related essay */
  title: string;
  /** first theme word the two essays share, shown as the link's margin note */
  sharedWord: string;
}

/** anchor of the essay prose, the rail's first stop */
export const OPENING_ANCHOR = 'opening';

/** anchor of the closing themes row, the rail's last stop */
export const THEMES_ANCHOR = 'themes';

/** theme words too generic to connect two essays */
const IGNORED_THEME_WORDS: ReadonlySet<string> = new Set([
  'work',
  'open',
  'source',
]);

/** shortest theme word, in characters, that can connect two essays */
const MIN_THEME_WORD_LENGTH = 4;

/**
 * lists the rail stops of an essay in reading order: the opening, each
 * section heading, then the closing themes
 * @param essay essay whose body supplies the section headings
 * @returns rail stops with their in-page anchors
 */
export function getEssayReadingStops(essay: Essay): EssaySection[] {
  return [
    { anchor: OPENING_ANCHOR, title: 'Opening' },
    ...essay.body
      .filter((block) => block.kind === 'heading')
      .map((block, index) => ({
        anchor: getSectionAnchor(index),
        title: block.text,
      })),
    { anchor: THEMES_ANCHOR, title: 'Themes' },
  ];
}

/**
 * derives the element id of the n-th section heading of an essay body
 * @param index zero-based position of the heading among the body's headings
 * @returns element id shared by the heading and its rail stop
 */
export function getSectionAnchor(index: number): string {
  return `section-${index + 1}`;
}

/**
 * finds the essays that share a theme word with the given essay, ordered as
 * they appear in `essays`. theme words come from each essay's tags and
 * category, lower-cased, split into words, singularised, and stripped of
 * short or generic words
 * @param essays every published essay, in catalog order
 * @param slug slug of the essay to relate
 * @returns related essays, each labelled with the first shared word
 */
export function getRelatedEssays(
  essays: readonly Essay[],
  slug: string,
): RelatedEssay[] {
  const current = essays.find((essay) => essay.slug === slug);
  if (!current) {
    return [];
  }

  const currentIndex = essays.indexOf(current);
  const currentWords = collectThemeWords(current);

  return essays.flatMap((essay, index) => {
    if (index === currentIndex) {
      return [];
    }

    // the earlier essay's word order picks the label, so a pair reads the
    // same from either side
    const otherWords = collectThemeWords(essay);
    const [earlierWords, laterWords] =
      index < currentIndex
        ? [otherWords, currentWords]
        : [currentWords, otherWords];
    const sharedWord = [...earlierWords].find((word) => laterWords.has(word));

    return sharedWord
      ? [{ slug: essay.slug, title: essay.title, sharedWord }]
      : [];
  });
}

/**
 * collects the distinct theme words of an essay in first-seen order
 * @param essay essay whose tags and category are tokenized
 * @returns ordered set of singularised theme words
 */
function collectThemeWords(essay: Essay): Set<string> {
  return new Set(
    [...essay.tags, essay.category]
      .flatMap((theme) => theme.toLowerCase().split(/[^a-z]+/))
      .filter(
        (word) =>
          word.length >= MIN_THEME_WORD_LENGTH &&
          !IGNORED_THEME_WORDS.has(word),
      )
      .map((word) => word.replace(/s$/, '')),
  );
}
