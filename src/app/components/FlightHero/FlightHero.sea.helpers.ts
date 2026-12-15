/** the part of the lake's element that can be nudged */
export interface SeaElement {
  style: Pick<CSSStyleDeclaration, 'translate'>;
}

/** how far across and down the pointer is, each from -0.5 to 0.5 */
export interface SeaPointer {
  /** across the window, from -0.5 (left) to 0.5 (right) */
  across: number;
  /** down the hero, from -0.5 (top) to 0.5 (bottom) */
  down: number;
}

const SEA_PARALLAX_X_PX = 27;
const SEA_PARALLAX_Y_PX = 12;

/**
 * where the lake drifts to as the pointer moves
 * @param pointer where the pointer is
 * @param pointer.across across the window, from -0.5 to 0.5
 * @param pointer.down down the hero, from -0.5 to 0.5
 * @returns a CSS `translate` value
 */
export const getSeaTranslate = ({ across, down }: SeaPointer): string =>
  `${across * SEA_PARALLAX_X_PX}px ${down * SEA_PARALLAX_Y_PX}px`;

/**
 * move the lake, once it has mounted
 * @param sea the lake's element, or null before it has mounted
 * @param translate a CSS `translate` value, or an empty string to rest it
 */
export const setSeaTranslate = (
  sea: SeaElement | null,
  translate: string,
): void => {
  if (sea) {
    sea.style.translate = translate;
  }
};
