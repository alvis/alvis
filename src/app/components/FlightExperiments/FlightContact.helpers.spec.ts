import { describe, expect, it, vi } from 'vitest';

import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  PLANE,
  SCATTER,
  SIGNATURE,
  applySignature,
  clampView,
  createScene,
  describeView,
  drawScene,
  nearestView,
  nextView,
} from './FlightContact.helpers';

import type { DotsPen } from './FlightContact.helpers';

const TAU = Math.PI * 2;

/**
 * a small deterministic generator
 * @param seed starting value
 * @returns a random source in `[0, 1)`
 */
function seeded(seed: number): () => number {
  const state = { value: seed };

  return () => {
    state.value = (state.value * 16807) % 2147483647;

    return (state.value - 1) / 2147483646;
  };
}

/**
 * a canvas pen that records what is drawn
 * @returns the pen and its recorders
 */
function createPen(): {
  pen: DotsPen;
  arc: ReturnType<typeof vi.fn<DotsPen['arc']>>;
  clearRect: ReturnType<typeof vi.fn<DotsPen['clearRect']>>;
} {
  const arc = vi.fn<DotsPen['arc']>();
  const clearRect = vi.fn<DotsPen['clearRect']>();
  const pen = {
    arc,
    clearRect,
    beginPath: vi.fn<DotsPen['beginPath']>(),
    fill: vi.fn<() => void>(),
    fillStyle: '',
    globalAlpha: 1,
  } satisfies DotsPen;

  return { pen, arc, clearRect };
}

describe('fn:createScene', () => {
  it('should create thousands of dots and grain specks', () => {
    const { stars, grain } = createScene(seeded(7));

    expect([stars.length, grain.length]).toEqual([5100, 630]);
  });

  it('should colour fold lines differently from faces', () => {
    const { stars } = createScene(seeded(7));
    const edges = stars.filter(({ edge }) => edge);
    const faces = stars.filter(({ edge }) => !edge);

    expect(new Set(edges.map(({ colour }) => colour))).toEqual(
      new Set(['#fff0c5']),
    );
    expect(new Set(faces.map(({ colour }) => colour)).size).toBe(4);
  });

  it('should be reproducible for the same random source', () => {
    expect(createScene(seeded(3))).toEqual(createScene(seeded(3)));
  });
});

describe('fn:applySignature', () => {
  it('should leave the scene alone when no ink was found', () => {
    const scene = createScene(seeded(1));

    expect(applySignature(scene, [], seeded(2))).toBe(scene);
  });

  it('should fall back to the first pixel when the draw lands past the end', () => {
    const { stars } = applySignature(createScene(seeded(1)), [7], () => 1);

    expect(stars.map(({ signature }) => signature)).toEqual(
      stars.map(() => ({ x: -CANVAS_WIDTH / 2, y: -CANVAS_HEIGHT / 2 })),
    );
  });

  it('should place every dot on a pixel of the signature', () => {
    const scene = createScene(seeded(1));
    const row = 100;
    const column = 50;
    const { stars } = applySignature(
      scene,
      [row * CANVAS_WIDTH + column],
      seeded(2),
    );

    expect(stars.map(({ signature }) => signature)).toEqual(
      stars.map(() => ({
        x: column - CANVAS_WIDTH / 2,
        y: row - CANVAS_HEIGHT / 2,
      })),
    );
  });
});

describe('fn:describeView', () => {
  it.each([SCATTER, PLANE, SIGNATURE])(
    'should name the $label stop',
    (choice) => {
      expect(describeView(choice.value)).toEqual({
        snapped: choice,
        valueText: choice.label,
      });
    },
  );

  it('should describe positions between two views', () => {
    expect([describeView(40).valueText, describeView(160).valueText]).toEqual([
      'Between Scatter and Paper plane',
      'Between Paper plane and Signature',
    ]);
  });
});

describe('fn:clampView', () => {
  it('should keep the slider on its track', () => {
    expect([clampView(-20), clampView(120), clampView(250)]).toEqual([
      0, 120, 200,
    ]);
  });
});

describe('fn:nextView', () => {
  it('should cycle scatter, plane and signature', () => {
    expect([nextView(0), nextView(100), nextView(200)]).toEqual([100, 200, 0]);
  });
});

describe('fn:nearestView', () => {
  it('should snap to the closest named view', () => {
    expect([nearestView(49), nearestView(51), nearestView(190)]).toEqual([
      0, 100, 200,
    ]);
  });
});

describe('fn:drawScene', () => {
  const scene = createScene(seeded(5));
  const [star] = scene.stars;
  const first = scene.grain.length;

  it('should clear the drawing space and draw every dot and speck', () => {
    const { pen, arc, clearRect } = createPen();

    drawScene(pen, scene, { view: PLANE.value, boost: 1 });

    expect([clearRect.mock.calls, arc.mock.calls.length]).toEqual([
      [[0, 0, CANVAS_WIDTH, CANVAS_HEIGHT]],
      scene.stars.length + scene.grain.length,
    ]);
  });

  it('should draw the plane view at the plane positions', () => {
    const { pen, arc } = createPen();

    drawScene(pen, scene, { view: PLANE.value, boost: 1 });

    expect(arc.mock.calls[first]).toEqual([
      CANVAS_WIDTH / 2 + (star?.plane.x ?? 0),
      CANVAS_HEIGHT / 2 + (star?.plane.y ?? 0),
      star?.size,
      0,
      TAU,
    ]);
  });

  it('should draw the scatter view at the scatter positions', () => {
    const { pen, arc } = createPen();

    drawScene(pen, scene, { view: SCATTER.value, boost: 1 });

    expect(arc.mock.calls[first]).toEqual([
      CANVAS_WIDTH / 2 + (star?.scatter.x ?? 0),
      CANVAS_HEIGHT / 2 + (star?.scatter.y ?? 0),
      star?.size,
      0,
      TAU,
    ]);
  });

  it('should draw the signature view at the signature positions, larger', () => {
    const { pen, arc } = createPen();

    drawScene(pen, scene, { view: SIGNATURE.value, boost: 1 });

    expect(arc.mock.calls[first]).toEqual([
      CANVAS_WIDTH / 2 + (star?.signature.x ?? 0),
      CANVAS_HEIGHT / 2 + (star?.signature.y ?? 0),
      (star?.size ?? 0) * 1.28,
      0,
      TAU,
    ]);
  });

  it('should enlarge dots most on the plane when the screen is narrow', () => {
    const { pen, arc } = createPen();

    drawScene(pen, scene, { view: PLANE.value, boost: 1.24 });

    expect(arc.mock.calls[first]?.[2]).toBeCloseTo((star?.size ?? 0) * 1.24);
  });

  it('should not enlarge dots far from the plane when the screen is narrow', () => {
    const { pen, arc } = createPen();

    drawScene(pen, scene, { view: SCATTER.value, boost: 1.24 });

    expect(arc.mock.calls[first]?.[2]).toBeCloseTo(star?.size ?? 0);
  });
});
