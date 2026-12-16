import { describe, expect, it } from 'vitest';

import {
  INITIAL_REMIX_INDEX,
  REMIX_COUNT,
  getNameLetters,
  getNextRemixIndex,
} from './FlightHero.nameRemix.helpers';

describe('fn:getNameLetters', () => {
  it('should dress the name in the approved opening remix', () => {
    expect(getNameLetters(INITIAL_REMIX_INDEX)).toEqual([
      { character: 'A', face: 'lora', ink: 3, tilt: 3 },
      { character: 'l', face: 'bodoni-moda', ink: 1, tilt: 4 },
      { character: 'v', face: 'neon', ink: 4, tilt: 0 },
      { character: 'i', face: 'playfair-display', ink: 2, tilt: 1 },
      { character: 's', face: 'carve', ink: 0, tilt: 2 },
    ]);
  });

  it('should change the faces on the next remix', () => {
    const faces = (index: number): string[] =>
      getNameLetters(index).map(({ face }) => face);

    expect(faces(getNextRemixIndex(INITIAL_REMIX_INDEX))).not.toEqual(
      faces(INITIAL_REMIX_INDEX),
    );
  });
});

describe('fn:getNextRemixIndex', () => {
  it('should advance by one', () => {
    expect(getNextRemixIndex(0)).toBe(1);
  });

  it('should wrap back to the first remix after the last', () => {
    expect(getNextRemixIndex(REMIX_COUNT - 1)).toBe(0);
  });
});
