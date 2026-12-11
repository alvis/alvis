/** where the reader stands along an essay's reading rail */
export interface ReadingPosition {
  /** index of the rail stop the reading line has most recently passed */
  stopIndex: number;
  /** fraction of the rail passed, from 0 to 1 */
  progress: number;
}

/**
 * locates the reading line among the rail stops. stops are evenly spaced on
 * the rail, so progress moves piecewise: linearly within the stretch between
 * one stop's boundary and the next
 * @param boundaries viewport offsets of each stop, ascending: the prose top, every section top, then the prose bottom for the closing stop
 * @param readingLine viewport offset of the reading line
 * @returns the stop being read and the fraction of the rail passed
 */
export function measureReadingPosition(
  boundaries: readonly number[],
  readingLine: number,
): ReadingPosition {
  const lastIndex = boundaries.length - 1;
  const stopIndex = Math.max(
    0,
    boundaries.findLastIndex((boundary) => readingLine >= boundary),
  );

  if (stopIndex >= lastIndex) {
    return { stopIndex: lastIndex, progress: 1 };
  }

  const [start = 0, end = start] = boundaries.slice(stopIndex, stopIndex + 2);
  const fraction = Math.min(
    1,
    Math.max(0, (readingLine - start) / Math.max(1, end - start)),
  );

  return { stopIndex, progress: (stopIndex + fraction) / lastIndex };
}

/**
 * reads the viewport offset of every rail stop rendered inside `root`: the
 * `[data-prose]` top, each `[data-section]` top, then the prose bottom
 * @param root element containing the essay prose
 * @returns stop boundaries, or none when no prose is rendered
 */
export function readStopBoundaries(root: HTMLElement): number[] {
  const prose = root.querySelector('[data-prose]');
  if (!prose) {
    return [];
  }

  const { top, bottom } = prose.getBoundingClientRect();
  const sectionTops = [...root.querySelectorAll('[data-section]')].map(
    (section) => section.getBoundingClientRect().top,
  );

  return [top, ...sectionTops, bottom];
}
