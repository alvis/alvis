import { expect } from 'storybook/test';

import { FeaturedWriting } from '../FeaturedWriting';
import { selectWriting } from '../Home.stories.helpers';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** a selector of curated passages that shows one reading card at a time */
const meta = {
  title: 'App/Home/FeaturedWriting',
  component: FeaturedWriting,
  tags: ['autodocs'],
  args: {
    pieces: [
      {
        slug: 'the-polite-agent',
        title: 'The Polite Agent',
        date: '27 June 2026',
        isoDate: '2026-06-27',
        quote:
          'A collaborator leaves the room slightly easier than they entered it.',
      },
      {
        slug: 'designing-tools-that-disappear-into-the-work',
        title: 'Designing Tools That Disappear',
        date: '2 May 2026',
        isoDate: '2026-05-02',
        quote: 'The light is good. The acoustics are quiet.',
      },
    ],
  },
  argTypes: {
    pieces: {
      control: 'object',
      description: 'featured writing in display order',
    },
  },
} satisfies Meta<typeof FeaturedWriting>;

export default meta;

type Story = StoryObj<typeof meta>;

/** the first passage is on the card */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('button', { name: /the polite agent/i }),
    ).toHaveAttribute('aria-pressed', 'true');
  },
};

/** without any pieces the section is absent */
export const Empty: Story = {
  args: { pieces: [] },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toBeEmptyDOMElement();
  },
};

/** choosing another piece swaps the card to its passage and essay */
export const SelectsAnotherPiece: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await selectWriting(context, /designing tools/i);

    await expect(
      context.canvas.getByRole('button', { name: /designing tools/i }),
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(
      context.canvas.getByText(/the acoustics are quiet/i),
    ).toBeVisible();
    await expect(
      context.canvas.getByRole('link', { name: /read designing tools/i }),
    ).toHaveAttribute(
      'href',
      '/blog/designing-tools-that-disappear-into-the-work',
    );
  },
};

/** the selector leads on to the whole Flight log */
export const LinksToAllWriting: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: /all writing/i }),
    ).toHaveAttribute('href', '/blog');
  },
};
