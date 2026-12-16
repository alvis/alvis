import { describe, expect, it, vi } from 'vitest';

import {
  fitCanvas,
  getCanvasTarget,
  getPixelRatio,
} from './FlightHero.canvas.helpers';

import type {
  DrawableCanvas,
  FittableCanvas,
} from './FlightHero.canvas.helpers';

const surface = {} as CanvasRenderingContext2D;

const createCanvas = (
  context: CanvasRenderingContext2D | null,
): DrawableCanvas => ({ getContext: () => context });

describe('fn:getCanvasTarget', () => {
  it('should find nothing before the canvas has mounted', () => {
    expect(getCanvasTarget(null)).toBeNull();
  });

  it('should find nothing when the canvas hands out no 2D surface', () => {
    expect(getCanvasTarget(createCanvas(null))).toBeNull();
  });

  it('should pair a canvas with its 2D surface', () => {
    const canvas = createCanvas(surface);

    expect(getCanvasTarget(canvas)).toEqual({ canvas, surface });
  });
});

describe('fn:getPixelRatio', () => {
  it('should keep the ratio of an ordinary screen', () => {
    expect(getPixelRatio(1.5)).toBe(1.5);
  });

  it('should draw no more than two canvas pixels per CSS pixel', () => {
    expect(getPixelRatio(3)).toBe(2);
  });

  it('should draw one canvas pixel per CSS pixel when no ratio is reported', () => {
    expect(getPixelRatio(0)).toBe(1);
  });
});

describe('fn:fitCanvas', () => {
  const createFittable = (): FittableCanvas => ({
    clientHeight: 100.4,
    clientWidth: 200.5,
    getContext: () => null,
    height: 0,
    width: 0,
  });

  it('should size the pixel grid to the displayed size at the ratio', () => {
    const canvas = createFittable();

    fitCanvas(canvas, { setTransform: vi.fn() }, 2);

    expect([canvas.width, canvas.height]).toEqual([401, 201]);
  });

  it('should map CSS pixels onto the pixel grid', () => {
    const setTransform = vi.fn();

    fitCanvas(createFittable(), { setTransform }, 2);

    expect(setTransform.mock.calls).toEqual([[2, 0, 0, 2, 0, 0]]);
  });
});
