import { describe, expect, it } from 'vitest';

import { DOT_COUNT } from './FlightHero.dotField.helpers';
import { createDots } from './FlightHero.dotPlane.helpers';
import { createRandom } from './FlightHero.random.helpers';

const SEED = 4;
const FACE_COUNT = 4;

const dots = createDots(createRandom(SEED));

describe('fn:createDots', () => {
  it('should build the full set of dots', () => {
    expect(dots).toHaveLength(DOT_COUNT);
  });

  it('should build the same picture for the same seed', () => {
    expect(createDots(createRandom(SEED))).toEqual(dots);
  });

  it('should build a different picture for another seed', () => {
    expect(createDots(createRandom(SEED + 1))).not.toEqual(dots);
  });

  it('should spread the dots over every paper face of the plane', () => {
    expect(new Set(dots.map(({ face }) => face))).toEqual(
      new Set(Array.from({ length: FACE_COUNT }, (_, face) => face)),
    );
  });

  it('should put some dots on a fold and the rest on the paper', () => {
    const edges = dots.filter(({ isEdge }) => isEdge);

    expect(edges.length).toBeGreaterThan(0);
    expect(edges.length).toBeLessThan(DOT_COUNT);
  });

  it('should light fold dots more brightly than they could light paper', () => {
    const faintest = Math.min(
      ...dots.filter(({ isEdge }) => isEdge).map(({ light }) => light),
    );
    const brightest = Math.max(
      ...dots.filter(({ isEdge }) => !isEdge).map(({ light }) => light),
    );

    expect(faintest).toBeGreaterThan(0.6);
    expect(brightest).toBeLessThan(0.8);
  });

  it('should lay the dots out on the signature in a fixed order', () => {
    expect(dots.map(({ signatureX }) => signatureX)).toEqual(
      createDots(createRandom(SEED + 1)).map(({ signatureX }) => signatureX),
    );
  });
});
