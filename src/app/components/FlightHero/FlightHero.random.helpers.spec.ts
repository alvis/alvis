import { describe, expect, it } from 'vitest';

import { createRandom } from './FlightHero.random.helpers';

const SAMPLE_SIZE = 50;

const drawSample = (seed: number): number[] => {
  const random = createRandom(seed);

  return Array.from({ length: SAMPLE_SIZE }, () => random());
};

describe('fn:createRandom', () => {
  it('should repeat the same sequence for the same seed', () => {
    expect(drawSample(7)).toEqual(drawSample(7));
  });

  it('should give a different sequence for a different seed', () => {
    expect(drawSample(7)).not.toEqual(drawSample(8));
  });

  it('should stay within the half-open unit interval', () => {
    expect(drawSample(1).every((value) => value >= 0 && value < 1)).toBe(true);
  });
});
