import { describe, expect, it } from 'vitest';

import {
  CROWD_SIZE,
  createInitialFlight,
  dartFrame,
  dartTransform,
  flightPath,
  planePose,
  runDuration,
  simulateFlights,
  trailFraction,
} from './RandomStudio.helpers';

/**
 * deterministic generator returning the given values in a loop
 * @param values values to cycle through
 * @returns a random source
 */
function cycle(...values: number[]): () => number {
  const state = { index: 0 };

  return () => {
    const value = values[state.index % values.length] ?? 0;
    state.index += 1;

    return value;
  };
}

describe('fn:simulateFlights', () => {
  it('should create one flight per plane', () => {
    expect(simulateFlights(CROWD_SIZE, cycle(0.5))).toHaveLength(CROWD_SIZE);
  });

  it('should stack planes that land in the same column', () => {
    const [first, second] = simulateFlights(2, cycle(0.5));

    expect([second?.bin, second?.x, second?.y]).toEqual([
      first?.bin,
      first?.x,
      (first?.y ?? 0) - 10,
    ]);
  });

  it('should keep every landing inside the sky for extreme draws', () => {
    const lowest = simulateFlights(1, () => 0)[0];
    const highest = simulateFlights(1, () => 0.999999)[0];

    expect([lowest?.x, highest?.x]).toEqual([155, 155 + 24 * 19]);
  });

  it('should be reproducible for the same random source', () => {
    expect(simulateFlights(10, cycle(0.2, 0.7, 0.4))).toEqual(
      simulateFlights(10, cycle(0.2, 0.7, 0.4)),
    );
  });
});

describe('fn:createInitialFlight', () => {
  it('should land on the ground without a breeze', () => {
    expect(createInitialFlight()).toEqual({
      bin: 14,
      x: 421,
      y: 276,
      height: 34,
      angle: 0,
    });
  });
});

describe('fn:flightPath', () => {
  it('should start at the launch point and end at the landing', () => {
    const path = flightPath({ bin: 0, x: 155, y: 276, height: 20, angle: 0 });

    expect(path.startsWith('M28 218 C')).toBe(true);
    expect(path.endsWith(' 155 277')).toBe(true);
  });
});

describe('fn:planePose', () => {
  const flight = createInitialFlight();

  it('should begin at the launch point', () => {
    const { x, y } = planePose(flight, 0);

    expect([x, y]).toEqual([28, 218]);
  });

  it('should finish at the landing', () => {
    const { x, y } = planePose(flight, 1);

    expect([x, y]).toEqual([flight.x, 277]);
  });

  it('should clamp progress outside the flight', () => {
    expect(planePose(flight, 5)).toEqual(planePose(flight, 1));
  });
});

describe('fn:runDuration', () => {
  it('should give a crowd longer than a single plane', () => {
    expect(runDuration(CROWD_SIZE)).toBeGreaterThan(runDuration(1));
  });
});

describe('fn:trailFraction', () => {
  it('should draw a single trail in step with time', () => {
    expect(trailFraction(1, 0, 0.4)).toBeCloseTo(0.4);
  });

  it('should delay later trails of a crowd', () => {
    expect(trailFraction(CROWD_SIZE, 50, 0.1)).toBe(0);
    expect(trailFraction(CROWD_SIZE, 0, 0.1)).toBeCloseTo(0.4);
  });

  it('should finish every trail by the end of the run', () => {
    expect(trailFraction(CROWD_SIZE, CROWD_SIZE - 1, 1)).toBeCloseTo(1);
  });
});

describe('fn:dartFrame', () => {
  it('should fade a single plane out as it lands', () => {
    expect(dartFrame(1, 0).opacity).toBe(1);
    expect(dartFrame(1, 1).opacity).toBe(0);
  });

  it('should hide the crowd plane until the last flight starts', () => {
    expect(dartFrame(CROWD_SIZE, 0.5)).toEqual({
      progress: 0,
      opacity: 0,
      scale: 0.72,
    });
  });

  it('should show the crowd plane while the last flight is under way', () => {
    expect(dartFrame(CROWD_SIZE, 0.8).opacity).toBeGreaterThan(0);
  });

  it('should never reach the very end of the path', () => {
    expect(dartFrame(1, 1).progress).toBeCloseTo(0.985);
  });
});

describe('fn:dartTransform', () => {
  it('should place, turn and scale the glyph', () => {
    const transform = dartTransform(createInitialFlight(), {
      progress: 0,
      opacity: 1,
      scale: 0.72,
    });

    expect(transform).toMatch(
      /^translate\(28 218\) rotate\(-?[\d.]+\) scale\(0\.72\)$/,
    );
  });
});
