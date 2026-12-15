import { describe, expect, it } from 'vitest';

import {
  getAvailableWidthPx,
  getFittedFontSizePx,
  isOverflowing,
} from './FlightHero.fitName.helpers';

const COLUMN_PX = 400;
const MOBILE_WIDTH_PX = 390;
const DESKTOP_WIDTH_PX = 1440;
const BREAKPOINT_PX = 700;

describe('fn:getAvailableWidthPx', () => {
  it('should offer the whole column on a narrow screen', () => {
    expect(getAvailableWidthPx(COLUMN_PX, MOBILE_WIDTH_PX)).toBe(COLUMN_PX);
  });

  it('should offer the whole column at the breakpoint itself', () => {
    expect(getAvailableWidthPx(COLUMN_PX, BREAKPOINT_PX)).toBe(COLUMN_PX);
  });

  it('should leave a margin on a wide screen', () => {
    expect(getAvailableWidthPx(COLUMN_PX, DESKTOP_WIDTH_PX)).toBeCloseTo(
      COLUMN_PX * 0.899,
    );
  });
});

describe('fn:isOverflowing', () => {
  it('should flag a name wider than its room', () => {
    expect(isOverflowing(300, 301)).toBe(true);
  });

  it('should accept a name that fits exactly', () => {
    expect(isOverflowing(300, 300)).toBe(false);
  });

  it('should not measure against a hidden column', () => {
    expect(isOverflowing(0, 300)).toBe(false);
  });
});

describe('fn:getFittedFontSizePx', () => {
  it('should shrink the font in proportion to the overflow', () => {
    expect(getFittedFontSizePx(100, 300, 600)).toBe(50);
  });
});
