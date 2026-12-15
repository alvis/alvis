/* eslint-disable @typescript-eslint/no-magic-numbers -- mulberry32 is defined by these constants */
/** generator of floats in the half-open range [0, 1) */
export type Random = () => number;

const UINT32_RANGE = 4_294_967_296;
const INCREMENT = 0x6d_2b_79_f5;

/**
 * create a small deterministic generator (mulberry32) so the dot fields look
 * the same on the server, in tests, and on every visit
 * @param seed any integer; equal seeds produce equal sequences
 * @returns generator of floats in [0, 1)
 */
export const createRandom = (seed: number): Random => {
  // the sequence position is the only state, so it must be reassignable
  let state = seed >>> 0;

  return () => {
    state = (state + INCREMENT) >>> 0;
    const scrambled = Math.imul(state ^ (state >>> 15), state | 1);
    const mixed =
      scrambled ^
      (scrambled + Math.imul(scrambled ^ (scrambled >>> 7), scrambled | 61));

    return ((mixed ^ (mixed >>> 14)) >>> 0) / UINT32_RANGE;
  };
};

/* eslint-enable @typescript-eslint/no-magic-numbers */
