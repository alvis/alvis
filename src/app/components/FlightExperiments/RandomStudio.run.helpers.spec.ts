import { describe, expect, it } from 'vitest';

import { CROWD_SIZE, createInitialFlight } from './RandomStudio.helpers';
import { INITIAL_RUN, reduceRun } from './RandomStudio.run.helpers';

import type { FlightRunState } from './RandomStudio.run.helpers';

const FLIGHTS = [createInitialFlight()];

/**
 * a run that has started and is still in the air
 * @param count planes in the run
 * @returns the unsettled run
 */
function startRun(count: number): FlightRunState {
  return reduceRun(INITIAL_RUN, {
    type: 'start',
    count,
    flights: FLIGHTS,
    reduced: false,
  });
}

describe('fn:reduceRun', () => {
  it.each([
    [1, 'In flight…'],
    [CROWD_SIZE, 'Tracing 100 flights…'],
  ])('should announce a run of %i planes in the air', (count, status) => {
    expect(startRun(count)).toMatchObject({
      id: 1,
      count,
      status,
      settled: false,
      initial: false,
      launchLabel: 'Fly 100 planes',
    });
  });

  it('should settle a crowd run straight away when motion is reduced', () => {
    expect(
      reduceRun(INITIAL_RUN, {
        type: 'start',
        count: CROWD_SIZE,
        flights: FLIGHTS,
        reduced: true,
      }),
    ).toMatchObject({
      settled: true,
      status:
        '100 simulated flights. Each dot is a landing. Try again and watch the shape.',
      launchLabel: 'Fly another 100',
    });
  });

  it('should settle a single run straight away when motion is reduced', () => {
    expect(
      reduceRun(INITIAL_RUN, {
        type: 'start',
        count: 1,
        flights: FLIGHTS,
        reduced: true,
      }),
    ).toMatchObject({
      settled: true,
      status: 'One simulated flight. The dot marks where it lands.',
      launchLabel: 'Fly 100 planes',
    });
  });

  it('should offer another hundred once a crowd run settles', () => {
    const running = startRun(CROWD_SIZE);

    expect(
      reduceRun(running, { type: 'settle', id: running.id }),
    ).toMatchObject({ settled: true, launchLabel: 'Fly another 100' });
  });

  it('should ignore a settle that belongs to an earlier run', () => {
    const running = startRun(CROWD_SIZE);

    expect(reduceRun(running, { type: 'settle', id: running.id - 1 })).toBe(
      running,
    );
  });

  it('should ignore a settle for a run that already settled', () => {
    expect(reduceRun(INITIAL_RUN, { type: 'settle', id: 0 })).toBe(INITIAL_RUN);
  });
});
