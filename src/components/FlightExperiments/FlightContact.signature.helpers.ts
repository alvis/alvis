import { CANVAS_HEIGHT, CANVAS_WIDTH } from './FlightContact.helpers';

const SIGNATURE_TEXT = 'Alvis Tang';
const SIGNATURE_FONT_SIZE = 310;
const SIGNATURE_WIDTH = 958;
const SIGNATURE_TILT = -0.108;
const SIGNATURE_ORIGIN_Y = 370;
const INK_THRESHOLD = 100;
const FALLBACK_FAMILY = 'cursive';
const RGBA_STRIDE = 4;
const ALPHA_OFFSET = 3;

/**
 * the font family the page assigned to handwriting signatures
 * @param element any element that inherits the root variables
 * @returns a css font-family list
 */
export function readSignatureFamily(element: Element): string {
  const family = getComputedStyle(element)
    .getPropertyValue('--flight-sign')
    .trim();

  return family || FALLBACK_FAMILY;
}

/**
 * wait for the signature font, then find every pixel the signature covers
 * @param family css font-family list of the signature
 * @returns pixel indices covered by ink, row by row; empty when unavailable
 */
export async function loadSignaturePlaces(family: string): Promise<number[]> {
  const font = `${SIGNATURE_FONT_SIZE}px ${family}`;
  await document.fonts.load(font).catch(() => []);

  return rasteriseSignature(font);
}

/**
 * write the signature on an offscreen canvas and read back where ink landed
 * @param font css font shorthand to write with
 * @returns pixel indices covered by ink, row by row
 */
function rasteriseSignature(font: string): number[] {
  const mask = document.createElement('canvas');
  mask.width = CANVAS_WIDTH;
  mask.height = CANVAS_HEIGHT;
  const pen = mask.getContext('2d', { willReadFrequently: true });
  if (!pen) {
    return [];
  }

  pen.font = font;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  const { width } = pen.measureText(SIGNATURE_TEXT);
  if (width === 0) {
    return [];
  }

  const scale = SIGNATURE_WIDTH / width;
  pen.translate(CANVAS_WIDTH / 2, SIGNATURE_ORIGIN_Y);
  pen.rotate(SIGNATURE_TILT);
  pen.scale(scale, scale);
  pen.fillText(SIGNATURE_TEXT, 0, 0);

  const bitmap = pen.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT).data;
  const places: number[] = [];
  for (
    let offset = ALPHA_OFFSET;
    offset < bitmap.length;
    offset += RGBA_STRIDE
  ) {
    if ((bitmap[offset] ?? 0) > INK_THRESHOLD) {
      places.push((offset - ALPHA_OFFSET) / RGBA_STRIDE);
    }
  }

  return places;
}
