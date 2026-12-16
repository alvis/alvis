import { expect } from 'storybook/test';

import { essays } from '#content';

import { BlogShell } from '../BlogShell';
import { clickTab, focusSelectedTab, pressKey } from '../tabs.stories.helpers';

import { FlightEntries } from './FlightEntries';
import { getFlightEntries, getTopicTabs } from './FlightEntries.helpers';

import type { Meta, StoryObj } from '@storybook/react-vite';

const entries = getFlightEntries(essays);
const tabs = getTopicTabs(entries);
const designCount = entries.filter(({ topic }) => topic === 'Design').length;

/** the topic tabs and the ledger of essays they filter */
const meta = {
  title: 'App/Blog/FlightEntries',
  component: FlightEntries,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <BlogShell>
        <Story />
      </BlogShell>
    ),
  ],
  args: { entries, tabs },
  argTypes: {
    entries: { control: false, description: 'every Flight log row' },
    tabs: { control: false, description: 'topic tabs, `All` first' },
  },
} satisfies Meta<typeof FlightEntries>;

export default meta;

type Story = StoryObj<typeof meta>;

/** every essay is listed under the All tab, the first row leading with its plate */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(entries.length);
    await expect(canvas.getByRole('tab', { name: /^All/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(canvas.getAllByRole('presentation')).toHaveLength(1);
  },
};

/** the panel is named after the selected tab */
export const PanelNamedByTab: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await expect(
      context.canvas.getByRole('tabpanel', { name: /^All/ }),
    ).toBeVisible();
    await clickTab(context, /^Design/);
    await expect(
      context.canvas.getByRole('tabpanel', { name: /^Design/ }),
    ).toBeVisible();
  },
};

/** picking a topic keeps only its essays and counts them */
export const FiltersByTopic: Story = {
  play: async (context) => {
    await clickTab(context, /^Design/);
    await expect(
      context.canvas.getByRole('tab', { name: /^Design/ }),
    ).toHaveAttribute('aria-selected', 'true');
    await expect(context.canvas.getAllByRole('listitem')).toHaveLength(
      designCount,
    );
    await expect(context.canvas.getByRole('status')).toHaveTextContent(
      `${designCount} piece`,
    );
  },
};

/** the first visible row of a filter takes over the plate */
export const LeadFollowsFilter: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await clickTab(context, /^Design/);
    await expect(context.canvas.getAllByRole('presentation')).toHaveLength(1);
  },
};

/** ArrowRight selects the next topic and moves the focus with it */
export const ArrowKeySelectsNextTopic: Story = {
  play: async (context) => {
    await focusSelectedTab(context);
    await pressKey(context, '{ArrowRight}');
    await expect(
      context.canvas.getByRole('tab', { name: /^AI/ }),
    ).toHaveFocus();
    await expect(
      context.canvas.getByRole('tab', { name: /^AI/ }),
    ).toHaveAttribute('aria-selected', 'true');
  },
};

/** End and Home jump between the first and last topic */
export const HomeAndEndJumpToTheEnds: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await focusSelectedTab(context);
    await pressKey(context, '{End}');
    await expect(context.canvas.getAllByRole('tab').at(-1)).toHaveFocus();
    await pressKey(context, '{Home}');
    await expect(
      context.canvas.getByRole('tab', { name: /^All/ }),
    ).toHaveFocus();
    await expect(context.canvas.getAllByRole('listitem')).toHaveLength(
      entries.length,
    );
  },
};
