/** generator of floats in the half-open range [0, 1) */
export type Random = () => number;

/** the constants that define mulberry32 */
const MULBERRY32 = {
  /** distance the state advances on each draw */
  increment: 0x6d_2b_79_f5,
  /** how far the first scramble folds the state onto itself */
  firstFold: 15,
  /** how far the second scramble folds the scrambled value onto itself */
  secondFold: 7,
  /** how far the final mix folds the mixed value onto itself */
  finalFold: 14,
  /** keeps the multiplier of the first scramble odd */
  oddBit: 1,
  /** keeps the multiplier of the second scramble odd */
  saltBits: 61,
  /** converts a signed 32-bit result to its unsigned value */
  unsigned: 0,
  /** the number of values a 32-bit word can take */
  range: 4_294_967_296,
} as const;

/**
 * create a small deterministic generator (mulberry32) so the dot fields look
 * the same on the server, in tests, and on every visit
 * @param seed any integer; equal seeds produce equal sequences
 * @returns generator of floats in [0, 1)
 */
export const createRandom = (seed: number): Random => {
  // the sequence position is the only state, so it must be reassignable
  let state = seed >>> MULBERRY32.unsigned;

  return () => {
    state = (state + MULBERRY32.increment) >>> MULBERRY32.unsigned;

    const scrambled = Math.imul(
      state ^ (state >>> MULBERRY32.firstFold),
      state | MULBERRY32.oddBit,
    );
    const mixed =
      scrambled ^
      (scrambled +
        Math.imul(
          scrambled ^ (scrambled >>> MULBERRY32.secondFold),
          scrambled | MULBERRY32.saltBits,
        ));

    return (
      ((mixed ^ (mixed >>> MULBERRY32.finalFold)) >>> MULBERRY32.unsigned) /
      MULBERRY32.range
    );
  };
};
