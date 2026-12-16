import { describe, expect, it } from 'vitest';

import {
  getArrowDirection,
  getDragWidthPx,
  getTurnDurationMs,
  getTurnPosition,
  isTap,
  isTurnInstant,
} from './FlightHero.planeDots.helpers';

import type { TurnSkipParams } from './FlightHero.planeDots.helpers';

const MOVING_TURN: TurnSkipParams = {
  fromProjection: 0,
  isInstant: false,
  isReducedMotion: false,
  targetProjection: 100,
};

describe('fn:getTurnDurationMs', () => {
  it('should take a base time for a turn that goes nowhere', () => {
    expect(getTurnDurationMs(100, 100)).toBe(550);
  });

  it('should take longer the further the turn goes, in either direction', () => {
    expect(getTurnDurationMs(0, 100)).toBe(getTurnDurationMs(100, 0));
    expect(getTurnDurationMs(0, 100)).toBeGreaterThan(550);
  });
});

describe('fn:getTurnPosition', () => {
  it('should start where the turn starts', () => {
    expect(
      getTurnPosition({ progress: 0, fromProjection: 0, toProjection: 100 }),
    ).toBe(0);
  });

  it('should end where the turn ends', () => {
    expect(
      getTurnPosition({ progress: 1, fromProjection: 0, toProjection: 100 }),
    ).toBeCloseTo(100);
  });

  it('should be halfway at the middle of the turn', () => {
    expect(
      getTurnPosition({ progress: 0.5, fromProjection: 0, toProjection: 100 }),
    ).toBeCloseTo(50);
  });

  it('should ease in rather than move at a constant speed', () => {
    expect(
      getTurnPosition({ progress: 0.1, fromProjection: 0, toProjection: 100 }),
    ).toBeLessThan(10);
  });
});

describe('fn:isTurnInstant', () => {
  it('should animate a turn that goes somewhere', () => {
    expect(isTurnInstant(MOVING_TURN)).toBe(false);
  });

  it('should jump when the caller asks', () => {
    expect(isTurnInstant({ ...MOVING_TURN, isInstant: true })).toBe(true);
  });

  it('should jump when the viewer wants less motion', () => {
    expect(isTurnInstant({ ...MOVING_TURN, isReducedMotion: true })).toBe(true);
  });

  it('should jump when the dots are already there', () => {
    expect(isTurnInstant({ ...MOVING_TURN, fromProjection: 100 })).toBe(true);
  });
});

describe('fn:getArrowDirection', () => {
  it('should turn right on the right arrow', () => {
    expect(getArrowDirection('ArrowRight')).toBe(1);
  });

  it('should turn left on the left arrow', () => {
    expect(getArrowDirection('ArrowLeft')).toBe(-1);
  });

  it('should ignore every other key', () => {
    expect(getArrowDirection('ArrowUp')).toBe(0);
  });
});

describe('fn:isTap', () => {
  it('should treat a press that barely moved as a tap', () => {
    expect(isTap(4)).toBe(true);
  });

  it('should treat a press that moved either way as a drag', () => {
    expect([isTap(5), isTap(-5)]).toEqual([false, false]);
  });
});

describe('fn:getDragWidthPx', () => {
  it('should measure against the displayed width of the dots', () => {
    expect(getDragWidthPx({ clientWidth: 440 })).toBe(440);
  });

  it('should never be less than one pixel', () => {
    expect(getDragWidthPx({ clientWidth: 0 })).toBe(1);
  });

  it('should be one pixel before the dots have mounted', () => {
    expect(getDragWidthPx(null)).toBe(1);
  });
});
