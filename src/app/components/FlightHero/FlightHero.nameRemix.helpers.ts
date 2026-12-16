/** typefaces the name cycles through */
export type NameFace = (typeof NAME_FACES)[number];

/** how one letter of the name is dressed in a given remix */
export interface NameLetter {
  /** the letter itself */
  character: string;
  /** typeface key; each has a matching subsetted font in the hero's assets */
  face: NameFace;
  /** index into the ink swatches: block colour and the type colour on it */
  ink: number;
  /** index into the tilt angles */
  tilt: number;
}

export const NAME = 'Alvis';
export const REMIX_COUNT = 8;
export const INITIAL_REMIX_INDEX = 3;

export const NAME_FACES = [
  'press',
  'lora',
  'bodoni-moda',
  'neon',
  'playfair-display',
  'carve',
  'bricolage-grotesque',
  'instrument-serif',
] as const;

/** letter tilts in degrees, in the order the tilt index selects */
export const TILT_DEGREES = {
  /** a lean to the left */
  left: -6,
  /** a small lean to the right */
  slightRight: 4,
  /** a small lean to the left */
  slightLeft: -4,
  /** a lean to the right */
  right: 7,
  /** the smallest lean to the left */
  smallest: -3,
} as const;

/** number of ink swatches the stylesheet defines */
export const INK_COUNT = 5;

const TILT_COUNT = Object.keys(TILT_DEGREES).length;
const FACE_STRIDE = 3;
const INK_STRIDE = 3;

/**
 * dress each letter of the name for a remix
 * @param remixIndex which of the remixes to show; wraps after `REMIX_COUNT`
 * @returns one entry per letter, in reading order
 */
export const getNameLetters = (remixIndex: number): NameLetter[] =>
  [...NAME].map((character, position) => ({
    character,
    // the index is taken modulo the face count, so it always lands on a face
    face: NAME_FACES[
      (position + remixIndex * FACE_STRIDE) % NAME_FACES.length
    ]!,
    ink: (position * INK_STRIDE + remixIndex) % INK_COUNT,
    tilt: (position + remixIndex) % TILT_COUNT,
  }));

/**
 * the remix that follows another
 * @param remixIndex current remix
 * @returns the next remix, wrapping to the first
 */
export const getNextRemixIndex = (remixIndex: number): number =>
  (remixIndex + 1) % REMIX_COUNT;
