import { expect } from 'storybook/test';

import { essays } from '#content';

import { BlogIndexPage } from '../BlogIndexPage';
import { followLink } from '../link.stories.helpers';
import { focusSelectedTab, pressKey } from '../tabs.stories.helpers';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** the Flight log as a reader meets it: browse by topic, then open an essay */
const meta = {
  title: 'Demos/Blog/FlightLog',
  component: BlogIndexPage,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof BlogIndexPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** a reader tabs into the topics, walks them with the arrow keys and opens an essay */
export const BrowseThenOpen: Story = {
  play: async (context) => {
    const { canvas } = context;
    await focusSelectedTab(context);
    await pressKey(context, '{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: /^AI/ })).toHaveFocus();
    await expect(canvas.getByRole('tabpanel', { name: /^AI/ })).toBeVisible();
    await expect(await followLink(context, 'The Polite Agent')).toBe(true);
  },
};

/** the full catalogue is on the page before any topic is picked */
export const ListsEveryEssay: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(essays.length);
  },
};
