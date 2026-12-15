import { expect } from 'storybook/test';

import { BlogArticlePage } from '../BlogArticlePage';
import {
  allowClipboard,
  clickCopy,
  refuseClipboard,
} from '../clipboard.stories.helpers';
import { followLink } from '../link.stories.helpers';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** an essay as a reader meets it: prose, figures, listings and onward links */
const meta = {
  title: 'Demos/Blog/BlogArticlePage',
  component: BlogArticlePage,
  parameters: { layout: 'fullscreen' },
  args: { slug: 'a-harness-in-eighty-lines' },
} satisfies Meta<typeof BlogArticlePage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** a reader copies the first listing, sees the harness loop and moves on to the next essay */
export const ReadWithCode: Story = {
  beforeEach: allowClipboard,
  play: async (context) => {
    const { canvas } = context;
    await expect(
      canvas.getByText('The four things a harness does'),
    ).toBeInTheDocument();
    await clickCopy(context, 'harness.py — the loop, in one breath');
    await expect(
      canvas.getByText('Copied', { selector: '[role="status"]' }),
    ).toHaveTextContent('Copied');
    await expect(await followLink(context, /Read next/)).toBe(true);
  },
};

/** the copy button reports a refused clipboard to the reader */
export const CopyRefused: Story = {
  tags: ['!dev', '!autodocs'],
  beforeEach: refuseClipboard,
  play: async (context) => {
    await clickCopy(context, 'harness.py — the loop, in one breath');
    await expect(
      context.canvas.getByText('Copy failed', { selector: '[role="status"]' }),
    ).toBeVisible();
  },
};

/** an essay with a captioned figure and external sources */
export const ReadWithFigure: Story = {
  args: { slug: 'the-polite-agent' },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('img', { name: /Five blue dots/ }),
    ).toBeVisible();
    await expect(
      canvas.getByText('A collaborator is the loop running with care.'),
    ).toBeVisible();
  },
};
