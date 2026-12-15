import { describe, expect, it, vi } from 'vitest';

import {
  DUST_COUNT,
  createDust,
  isMobileViewport,
  paintDust,
  stepWind,
} from './dustField';
import { createRandom } from './random';

import type { DustSurface } from './dustField';

const SEED = 9;
const DESKTOP_WIDTH_PX = 1440;
const DESKTOP_HEIGHT_PX = 900;
const MOBILE_WIDTH_PX = 390;
const MOBILE_HEIGHT_PX = 800;
const MOBILE_BREAKPOINT_PX = 700;

const dust = createDust(createRandom(SEED));

const createSurface = () =>
  ({
    arc: vi.fn<DustSurface['arc']>(),
    beginPath: vi.fn<DustSurface['beginPath']>(),
    clearRect: vi.fn<DustSurface['clearRect']>(),
    fill: vi.fn<DustSurface['fill']>(),
    globalAlpha: 1,
    fillStyle: '',
  }) satisfies DustSurface;

describe('fn:stepWind', () => {
  it('should ease towards the target', () => {
    const { wind } = stepWind(0, 1);

    expect(wind).toBeGreaterThan(0);
    expect(wind).toBeLessThan(1);
  });

  it('should keep animating while far from the target', () => {
    expect(stepWind(0, 1).isSettling).toBe(true);
  });

  it('should stop animating once close to the target', () => {
    expect(stepWind(0.9999, 1).isSettling).toBe(false);
  });
});

describe('fn:isMobileViewport', () => {
  it('should treat the breakpoint width as mobile', () => {
    expect(isMobileViewport(MOBILE_BREAKPOINT_PX)).toBe(true);
  });

  it('should treat wider windows as desktop', () => {
    expect(isMobileViewport(MOBILE_BREAKPOINT_PX + 1)).toBe(false);
  });
});

describe('fn:createDust', () => {
  it('should build the full set of specks', () => {
    expect(dust).toHaveLength(DUST_COUNT);
  });

  it('should build the same dust for the same seed', () => {
    expect(createDust(createRandom(SEED))).toEqual(dust);
  });

  it('should keep the loose cloud after the ordered sheet', () => {
    const firstLoose = dust.findIndex(({ isLoose }) => isLoose);

    expect(dust.slice(firstLoose).every(({ isLoose }) => isLoose)).toBe(true);
  });
});

describe('fn:paintDust', () => {
  it('should clear the canvas once per frame', () => {
    const surface = createSurface();

    paintDust({
      dust,
      heightPx: DESKTOP_HEIGHT_PX,
      isMobile: false,
      surface,
      widthPx: DESKTOP_WIDTH_PX,
      wind: 0,
    });

    expect(surface.clearRect).toHaveBeenCalledTimes(1);
  });

  it('should leave out specks the strength mask hides', () => {
    const surface = createSurface();

    paintDust({
      dust,
      heightPx: DESKTOP_HEIGHT_PX,
      isMobile: false,
      surface,
      widthPx: DESKTOP_WIDTH_PX,
      wind: 0,
    });

    expect(surface.fill.mock.calls.length).toBeGreaterThan(0);
    expect(surface.fill.mock.calls.length).toBeLessThan(DUST_COUNT);
  });

  it('should paint a different pattern on a narrow screen', () => {
    const desktop = createSurface();
    const mobile = createSurface();

    paintDust({
      dust,
      heightPx: DESKTOP_HEIGHT_PX,
      isMobile: false,
      surface: desktop,
      widthPx: DESKTOP_WIDTH_PX,
      wind: 0,
    });
    paintDust({
      dust,
      heightPx: MOBILE_HEIGHT_PX,
      isMobile: true,
      surface: mobile,
      widthPx: MOBILE_WIDTH_PX,
      wind: 0,
    });

    expect(mobile.fill.mock.calls).not.toHaveLength(
      desktop.fill.mock.calls.length,
    );
  });

  it('should move the specks sideways with the wind', () => {
    const still = createSurface();
    const blown = createSurface();
    const params = {
      dust,
      heightPx: DESKTOP_HEIGHT_PX,
      isMobile: false,
      widthPx: DESKTOP_WIDTH_PX,
    };

    paintDust({ ...params, surface: still, wind: 0 });
    paintDust({ ...params, surface: blown, wind: 1 });

    expect(blown.arc.mock.calls).not.toEqual(still.arc.mock.calls);
  });
});
