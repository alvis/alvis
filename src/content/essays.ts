import { aHarnessInEightyLines } from './articles/a-harness-in-eighty-lines';
import { contextLayerIsTheProduct } from './articles/context-layer-is-the-product';
import { designingToolsThatDisappearIntoTheWork } from './articles/designing-tools-that-disappear-into-the-work';
import { onTheContextHarness } from './articles/on-the-context-harness';
import { presetterV9ConfigurationWithAMemory } from './articles/presetter-v9-configuration-with-a-memory';
import { thePoliteAgent } from './articles/the-polite-agent';
import { whyAgentDemosBreakInProduction } from './articles/why-agent-demos-break-in-production';

import type { StaticImageData } from 'next/image';

/**
 * structural unit of an essay body. discriminated union so future block kinds
 * (heading, pull quote, code listing, figure) can be added without breaking
 * existing renderers
 */
export type ContentBlock =
  | { kind: 'paragraph'; text: string }
  | { kind: 'heading'; level: 2; text: string; emphasis?: string }
  | { kind: 'pull'; text: string }
  | { kind: 'code'; language: string; caption: string; source: string }
  | { kind: 'figure'; src: StaticImageData; alt: string; caption?: string };

export interface Essay {
  slug: string;
  title: string;
  date: string;
  category: string;
  /** Broad shelf in the Flight log. The original category remains a related-reading signal. */
  topic?: 'AI' | 'Building' | 'Design' | 'Life';
  summary: string;
  image: string;
  imageAlt: string;
  readingTime: string;
  tags: string[];
  links?: Array<{ href: string; label: string }>;
  body: ContentBlock[];
}

export const essays: Essay[] = [
  presetterV9ConfigurationWithAMemory,
  contextLayerIsTheProduct,
  whyAgentDemosBreakInProduction,
  designingToolsThatDisappearIntoTheWork,
  onTheContextHarness,
  aHarnessInEightyLines,
  thePoliteAgent,
].sort((left, right) => Date.parse(right.date) - Date.parse(left.date));
