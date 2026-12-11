import { expect, waitFor } from 'storybook/test';

import { getEssayReadingStops } from '#content';

import { getStoryEssay } from '../essay.stories.fixtures';
import { EssayEndnotes } from '../EssayEndnotes';
import { EssayProse } from '../EssayProse';

import { ReadingLedger } from './ReadingLedger';

import type { Meta, StoryObj } from '@storybook/react-vite';

const sectioned = getStoryEssay('presetter-v9-configuration-with-a-memory');
const unsectioned = getStoryEssay('context-layer-is-the-product');

const meta = {
  title: 'Thinking/Essay/ReadingLedger',
  component: ReadingLedger,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  argTypes: {
    slug: {
      control: 'text',
      description: 'essay slug selecting the rail plate',
    },
    figureCaption: {
      control: 'text',
      description: 'engraved caption under the rail plate',
    },
    stops: { control: false, description: 'rail stops in reading order' },
    children: { control: false, description: 'essay column content' },
  },
} satisfies Meta<typeof ReadingLedger>;

export default meta;

type Story = StoryObj<typeof meta>;

/** wide screens show the rail; narrow screens show the sticky progress bar */
export const Default: Story = {
  args: {
    slug: sectioned.slug,
    figureCaption: 'Fig. 1 — decisions that ship',
    stops: getEssayReadingStops(sectioned),
    children: (
      <>
        <EssayProse blocks={sectioned.body} />
        <EssayEndnotes related={[]} tags={sectioned.tags} />
      </>
    ),
  },
};

/** an essay without headings keeps only the opening and themes stops */
export const WithoutSections: Story = {
  args: {
    slug: unsectioned.slug,
    figureCaption: 'Fig. 2 — context as infrastructure',
    stops: getEssayReadingStops(unsectioned),
    children: (
      <>
        <EssayProse blocks={unsectioned.body} />
        <EssayEndnotes related={[]} tags={unsectioned.tags} />
      </>
    ),
  },
};

/** at the top of the page the opening stop is the current location */
export const MarksOpeningAsCurrent: Story = {
  args: Default.args,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const opening = canvas.getByRole('link', { name: 'Opening', hidden: true });

    await expect(opening).toHaveAttribute('aria-current', 'location');
    await expect(opening).toHaveAttribute('href', '#opening');
  },
};

/** scrolling a section up to the reading line moves the current location off the opening */
export const FollowsScrollIntoSections: Story = {
  args: Default.args,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    const view = canvasElement.ownerDocument.defaultView ?? window;
    const opening = canvas.getByRole('link', { name: 'Opening', hidden: true });
    const section = canvasElement.querySelector('[data-section]');

    view.scrollTo({
      top: (section?.getBoundingClientRect().top ?? 0) + view.scrollY,
      behavior: 'instant',
    });

    await waitFor(
      async () => expect(opening).not.toHaveAttribute('aria-current'),
      { timeout: 3000 },
    );
  },
};
