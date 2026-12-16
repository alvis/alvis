import { describe, expect, it, vi } from 'vitest';

import { CANVAS_HEIGHT, CANVAS_WIDTH } from './FlightContact.helpers';
import {
  loadSignaturePlaces,
  readSignatureFamily,
} from './FlightContact.signature.helpers';

interface SignaturePen {
  font: string;
  textAlign: string;
  textBaseline: string;
  measureText: () => { width: number };
  translate: () => void;
  rotate: () => void;
  scale: () => void;
  fillText: () => void;
  getImageData: () => { data: Uint8ClampedArray };
}

const PIXELS = CANVAS_WIDTH * CANVAS_HEIGHT;

/**
 * a pen whose offscreen bitmap has ink at the given alpha values
 * @param width measured width of the signature text
 * @param alphas alpha value of pixel 0, 1, 2 and so on; the rest is blank
 * @returns a pen that reads back the given bitmap
 */
function createPen(width: number, alphas: number[] = []): SignaturePen {
  const data = new Uint8ClampedArray(PIXELS * 4);
  alphas.forEach((alpha, pixel) => {
    data[pixel * 4 + 3] = alpha;
  });

  return {
    font: '',
    textAlign: '',
    textBaseline: '',
    measureText: () => ({ width }),
    translate: vi.fn<SignaturePen['translate']>(),
    rotate: vi.fn<SignaturePen['rotate']>(),
    scale: vi.fn<SignaturePen['scale']>(),
    fillText: vi.fn<SignaturePen['fillText']>(),
    getImageData: () => ({ data }),
  };
}

/**
 * replace `document` with one whose offscreen canvas yields the given pen
 * @param pen the pen the offscreen canvas returns, or null for none
 * @param load what loading the signature font does
 * @returns the font loader, to inspect the requested font
 */
function stubDocument(
  pen: SignaturePen | null,
  load: () => Promise<unknown>,
): ReturnType<typeof vi.fn<(font: string) => Promise<unknown>>> {
  const loader = vi.fn<(font: string) => Promise<unknown>>(load);
  vi.stubGlobal('document', {
    fonts: { load: loader },
    createElement: () => ({ getContext: () => pen }),
  });

  return loader;
}

describe('fn:readSignatureFamily', () => {
  it.each([
    ['  "Flight Signature", cursive ', '"Flight Signature", cursive'],
    ['', 'cursive'],
  ])('should read %j as %j', (declared, family) => {
    const getPropertyValue = vi.fn<(name: string) => string>(() => declared);
    vi.stubGlobal('getComputedStyle', () => ({ getPropertyValue }));

    expect(readSignatureFamily({} as Element)).toBe(family);
    expect(getPropertyValue.mock.calls).toEqual([['--flight-sign']]);
  });
});

describe('fn:loadSignaturePlaces', () => {
  it('should wait for the font at the signature size', async () => {
    const loader = stubDocument(createPen(100), async () => []);

    await loadSignaturePlaces('cursive');

    expect(loader.mock.calls).toEqual([['310px cursive']]);
  });

  it('should list every pixel the ink covers, row by row', async () => {
    stubDocument(createPen(100, [255, 0, 100, 101, 0, 255]), async () => []);

    await expect(loadSignaturePlaces('cursive')).resolves.toEqual([0, 3, 5]);
  });

  it('should still read the ink when the font fails to load', async () => {
    stubDocument(createPen(100, [255]), async () => {
      throw new Error('no font');
    });

    await expect(loadSignaturePlaces('cursive')).resolves.toEqual([0]);
  });

  it('should find no ink when the offscreen canvas has no context', async () => {
    stubDocument(null, async () => []);

    await expect(loadSignaturePlaces('cursive')).resolves.toEqual([]);
  });

  it('should find no ink when the text has no width', async () => {
    stubDocument(createPen(0, [255]), async () => []);

    await expect(loadSignaturePlaces('cursive')).resolves.toEqual([]);
  });
});
