import { expect, within } from 'storybook/test';

import { essays } from '#content';

import { catalogue } from '../catalogue.stories.fixtures';
import { followLink } from '../link.stories.helpers';
import { clickTab, focusSelectedTab, pressKey } from '../tabs.stories.helpers';

import { FlightLog } from './FlightLog';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** All plus the two topics of the small catalogue */
const TAB_COUNT = 3;

/** the Flight log index: title, topic tabs and the ledger of essays */
const meta = {
  title: 'App/Blog/FlightLog',
  component: FlightLog,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { essays },
  argTypes: {
    essays: { control: false, description: 'published essays in any order' },
  },
} satisfies Meta<typeof FlightLog>;

export default meta;

type Story = StoryObj<typeof meta>;

/** every published essay, newest first */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Flight log.',
    );
    await expect(canvas.getAllByRole('listitem')).toHaveLength(essays.length);
  },
};

/** a small catalogue: rows are ordered newest first and link to /blog pages */
export const SmallCatalogue: Story = {
  args: { essays: catalogue },
  play: async ({ canvas }) => {
    const hrefs = canvas
      .getAllByRole('link', { name: /Essay/ })
      .map((link) => link.getAttribute('href'));
    await expect(hrefs).toEqual(['/blog/newer', '/blog/middle', '/blog/older']);
  },
};

/** each row link is named by its title and described by date and topic */
export const RowsAreDescribed: Story = {
  args: { essays: catalogue },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'The Newer Essay' });
    await expect(link).toHaveAccessibleDescription(
      '27 June 2026 Product · 6 min',
    );
    await expect(canvas.getByText('27 June 2026')).toHaveAttribute(
      'datetime',
      '2026-06-27',
    );
  },
};

/** the folio numbers and arrows are hidden from assistive technology */
export const HidesDecoration: Story = {
  args: { essays: catalogue },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const row = within(canvas.getByRole('link', { name: 'The Newer Essay' }));
    await expect(row.getByText('03')).toHaveAttribute('aria-hidden', 'true');
    await expect(row.getByText('↗')).toHaveAttribute('aria-hidden', 'true');
  },
};

/** the tabs count each topic and the lead row alone carries a plate */
export const TabsCountTopics: Story = {
  args: { essays: catalogue },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('tab')).toHaveLength(TAB_COUNT);
    await expect(canvas.getByRole('tab', { name: /^All/ })).toHaveTextContent(
      '03',
    );
    await expect(canvas.getByRole('status')).toHaveTextContent('3 pieces');
    await expect(canvas.getAllByRole('presentation')).toHaveLength(1);
  },
};

/** choosing a topic narrows the ledger and Home returns to All */
export const BrowseByTopic: Story = {
  play: async (context) => {
    const all = context.canvas.getByRole('tab', { name: /^All/ });
    const design = context.canvas.getByRole('tab', { name: /^Design/ });
    const panel = context.canvas.getByRole('tabpanel');
    await clickTab(context, /^Design/);
    await expect(design).toHaveAttribute('aria-selected', 'true');
    await expect(panel.querySelectorAll('li')).toHaveLength(
      essays.filter((essay) => essay.topic === 'Design').length,
    );
    await pressKey(context, '{Home}');
    await expect(all).toHaveFocus();
    await expect(panel.querySelectorAll('li')).toHaveLength(essays.length);
  },
};

/** the tabs can be driven from the keyboard alone */
export const KeyboardTabs: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await focusSelectedTab(context);
    await pressKey(context, '{ArrowLeft}');
    await expect(context.canvas.getAllByRole('tab').at(-1)).toHaveAttribute(
      'aria-selected',
      'true',
    );
  },
};

/** the way back leads home and the profile link opens X in a new tab */
export const LinksHomeAndToX: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: /Alvis Tang/ }),
    ).toHaveAttribute('href', '/');
    const x = canvas.getByRole('link', { name: /Follow on X/ });
    await expect(x).toHaveAttribute('href', 'https://x.com/alvvst');
    await expect(x).toHaveAttribute('rel', 'noopener noreferrer');
  },
};

/** following a row opens the essay */
export const OpensEssay: Story = {
  args: { essays: catalogue },
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await expect(await followLink(context, 'The Older Essay')).toBe(true);
  },
};
