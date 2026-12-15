/** keys that move the selection, with the position each one selects */
const stepByKey: Readonly<
  Record<string, (index: number, count: number) => number>
> = {
  ArrowRight: (index, count) => (index + 1) % count,
  ArrowLeft: (index, count) => (index - 1 + count) % count,
  Home: () => 0,
  End: (_index, count) => count - 1,
};

/**
 * resolves a key press on a tablist to the tab it selects: arrows wrap around
 * either end, Home and End jump to the first and last tab
 * @param key `KeyboardEvent.key` of the press
 * @param index position of the tab that holds the focus
 * @param count number of tabs
 * @returns position of the tab to select, `undefined` for any other key
 */
export function getTabIndexForKey(
  key: string,
  index: number,
  count: number,
): number | undefined {
  return stepByKey[key]?.(index, count);
}

/**
 * derives the element id of a tab so the panel can name itself after it
 * @param idBase id prefix shared by the tablist and its panel
 * @param index position of the tab
 * @returns the tab element id
 */
export function getTabId(idBase: string, index: number): string {
  return `${idBase}-tab-${index}`;
}
