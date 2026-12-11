/** stroke role of a plate primitive, mapped to the `plate-*` diagram classes */
export type PlateTone = 'ink' | 'signal' | 'accent' | 'olive' | 'node';

/** one primitive of a hand-drawn essay plate, in a 200×150 viewBox */
export type PlateShape =
  | { kind: 'path'; tone: PlateTone; d: string }
  | { kind: 'circle'; tone: PlateTone; cx: number; cy: number; r: number }
  | {
      kind: 'ellipse';
      tone: PlateTone;
      cx: number;
      cy: number;
      rx: number;
      ry: number;
    }
  | {
      kind: 'rect';
      tone: PlateTone;
      x: number;
      y: number;
      width: number;
      height: number;
    };

/** essay plate: diagram plus the engraved caption and margin note */
export interface EssayPlateEntry {
  /** engraved caption phrase, rendered after the figure number */
  caption: string;
  /** handwritten margin note */
  note: string;
  /** hand-drawn diagram primitives */
  shapes: readonly PlateShape[];
}

/** hand-drawn plates keyed by essay slug; coordinates in a 200×150 viewBox */
export const essayPlateBySlug: Record<string, EssayPlateEntry> = {
  'presetter-v9-configuration-with-a-memory': {
    caption: 'decisions that ship',
    note: 'write it once',
    shapes: [
      { kind: 'rect', tone: 'ink', x: 44, y: 72, width: 78, height: 46 },
      { kind: 'rect', tone: 'ink', x: 56, y: 56, width: 78, height: 46 },
      { kind: 'rect', tone: 'accent', x: 68, y: 40, width: 78, height: 46 },
      { kind: 'path', tone: 'signal', d: 'M146,86 C168,92 176,108 178,126' },
      { kind: 'path', tone: 'signal', d: 'M122,118 C124,130 120,138 112,142' },
      { kind: 'path', tone: 'signal', d: 'M44,104 C34,114 26,124 22,134' },
      { kind: 'circle', tone: 'node', cx: 107, cy: 63, r: 4 },
      { kind: 'circle', tone: 'node', cx: 178, cy: 126, r: 2.5 },
      { kind: 'circle', tone: 'node', cx: 112, cy: 142, r: 2.5 },
      { kind: 'circle', tone: 'node', cx: 22, cy: 134, r: 2.5 },
    ],
  },
  'on-the-context-harness': {
    caption: 'the apparatus around the model',
    note: 'a place to stand',
    shapes: [
      { kind: 'circle', tone: 'ink', cx: 100, cy: 75, r: 58 },
      { kind: 'circle', tone: 'signal', cx: 100, cy: 75, r: 34 },
      { kind: 'path', tone: 'ink', d: 'M124.0,99.0 L134.6,109.6' },
      { kind: 'circle', tone: 'accent', cx: 141, cy: 116, r: 9 },
      { kind: 'path', tone: 'ink', d: 'M76.0,99.0 L65.4,109.6' },
      { kind: 'circle', tone: 'accent', cx: 59, cy: 116, r: 9 },
      { kind: 'path', tone: 'ink', d: 'M76.0,51.0 L65.4,40.4' },
      { kind: 'circle', tone: 'accent', cx: 59, cy: 34, r: 9 },
      { kind: 'path', tone: 'ink', d: 'M124.0,51.0 L134.6,40.4' },
      { kind: 'circle', tone: 'accent', cx: 141, cy: 34, r: 9 },
      { kind: 'circle', tone: 'node', cx: 100, cy: 75, r: 4 },
    ],
  },
  'a-harness-in-eighty-lines': {
    caption: 'the loop, in one breath',
    note: 'four things wearing a coat',
    shapes: [
      { kind: 'path', tone: 'ink', d: 'M62,44.0 h34' },
      { kind: 'path', tone: 'ink', d: 'M71,50.4 h42' },
      { kind: 'path', tone: 'ink', d: 'M71,56.8 h24' },
      { kind: 'path', tone: 'ink', d: 'M80,63.2 h57' },
      { kind: 'path', tone: 'ink', d: 'M80,69.6 h39' },
      { kind: 'path', tone: 'ink', d: 'M89,76.0 h22' },
      { kind: 'path', tone: 'ink', d: 'M89,82.4 h47' },
      { kind: 'path', tone: 'ink', d: 'M80,88.8 h52' },
      { kind: 'path', tone: 'ink', d: 'M71,95.2 h26' },
      { kind: 'path', tone: 'ink', d: 'M71,101.6 h20' },
      { kind: 'path', tone: 'ink', d: 'M62,108.0 h55' },
      {
        kind: 'path',
        tone: 'accent',
        d: 'M52,118 C22,92 34,36 100,28 C156,22 182,60 170,100',
      },
      { kind: 'path', tone: 'accent', d: 'M177,88 L170,100 L159,93' },
      { kind: 'circle', tone: 'node', cx: 52, cy: 118, r: 4 },
      { kind: 'circle', tone: 'node', cx: 100, cy: 28, r: 2.5 },
    ],
  },
  'the-polite-agent': {
    caption: 'speak, defer, or ask',
    note: 'tone is downstream of values',
    shapes: [
      { kind: 'path', tone: 'ink', d: 'M22,76 C44,76 60,76 79,75' },
      { kind: 'circle', tone: 'signal', cx: 92, cy: 74, r: 13 },
      { kind: 'path', tone: 'accent', d: 'M105,70 C132,60 150,42 176,30' },
      { kind: 'path', tone: 'signal', d: 'M105,74 C132,75 152,77 178,75' },
      { kind: 'path', tone: 'olive', d: 'M105,79 C130,90 146,106 170,120' },
      { kind: 'circle', tone: 'node', cx: 22, cy: 76, r: 4 },
      { kind: 'circle', tone: 'node', cx: 92, cy: 74, r: 2.5 },
      { kind: 'circle', tone: 'node', cx: 176, cy: 30, r: 2.5 },
      { kind: 'circle', tone: 'node', cx: 178, cy: 75, r: 2.5 },
      { kind: 'circle', tone: 'node', cx: 170, cy: 120, r: 2.5 },
    ],
  },
  'context-layer-is-the-product': {
    caption: 'context as infrastructure',
    note: 'it compounds',
    shapes: [
      { kind: 'ellipse', tone: 'ink', cx: 100, cy: 110, rx: 52, ry: 15 },
      { kind: 'ellipse', tone: 'ink', cx: 100, cy: 88, rx: 56, ry: 15 },
      { kind: 'ellipse', tone: 'ink', cx: 100, cy: 66, rx: 60, ry: 15 },
      { kind: 'ellipse', tone: 'accent', cx: 100, cy: 44, rx: 64, ry: 15 },
      { kind: 'path', tone: 'signal', d: 'M100,16 L100,136' },
      { kind: 'circle', tone: 'node', cx: 100, cy: 44, r: 4 },
      { kind: 'circle', tone: 'node', cx: 36, cy: 44, r: 2.5 },
      { kind: 'circle', tone: 'node', cx: 164, cy: 44, r: 2.5 },
      { kind: 'circle', tone: 'node', cx: 100, cy: 136, r: 2.5 },
    ],
  },
  'why-agent-demos-break-in-production': {
    caption: 'where the demo ends',
    note: 'when not to act',
    shapes: [
      { kind: 'path', tone: 'ink', d: 'M20,108 C48,104 76,74 104,64' },
      { kind: 'path', tone: 'signal', d: 'M104,20 L104,132' },
      { kind: 'path', tone: 'accent', d: 'M104,64 C128,56 152,42 180,30' },
      { kind: 'path', tone: 'signal', d: 'M104,64 C130,68 154,84 178,102' },
      { kind: 'path', tone: 'olive', d: 'M104,64 C124,78 138,102 148,122' },
      {
        kind: 'path',
        tone: 'accent',
        d: 'M142,116 L154,128 M154,116 L142,128',
      },
      { kind: 'circle', tone: 'node', cx: 20, cy: 108, r: 4 },
      { kind: 'circle', tone: 'node', cx: 104, cy: 64, r: 2.5 },
      { kind: 'circle', tone: 'node', cx: 180, cy: 30, r: 2.5 },
      { kind: 'circle', tone: 'node', cx: 178, cy: 102, r: 2.5 },
    ],
  },
  'designing-tools-that-disappear-into-the-work': {
    caption: 'the interface recedes',
    note: 'the work stays visible',
    shapes: [
      { kind: 'rect', tone: 'signal', x: 26, y: 18, width: 148, height: 114 },
      { kind: 'rect', tone: 'signal', x: 48, y: 34, width: 104, height: 82 },
      { kind: 'rect', tone: 'ink', x: 70, y: 50, width: 60, height: 50 },
      { kind: 'circle', tone: 'accent', cx: 100, cy: 75, r: 13 },
      { kind: 'circle', tone: 'node', cx: 100, cy: 75, r: 4 },
      { kind: 'circle', tone: 'node', cx: 174, cy: 18, r: 2.5 },
      { kind: 'circle', tone: 'node', cx: 26, cy: 132, r: 2.5 },
    ],
  },
};

const fallbackPlate: EssayPlateEntry = {
  caption: 'the apparatus around the model',
  note: 'a place to stand',
  shapes: essayPlateBySlug['on-the-context-harness']?.shapes ?? [],
};

/**
 * resolve the plate for an essay, falling back to the context-harness plate
 * @param slug identifier of the essay whose plate is wanted
 * @returns diagram, caption, and margin note for the essay
 */
export function getEssayPlate(slug: string): EssayPlateEntry {
  return essayPlateBySlug[slug] ?? fallbackPlate;
}
