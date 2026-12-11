import { expect, fn } from 'storybook/test';

import { essays } from '#content';

import { listCategoryTabs } from '../EssayLedger/EssayLedger.helpers';

import { CategoryTabs } from './CategoryTabs';

import type { Meta, StoryObj } from '@storybook/react-vite';

const tabs = listCategoryTabs(essays);

/** underline tablist filtering the essay ledger, with a sliding accent marker */
const meta = {
  title: 'App/Thinking/CategoryTabs',
  component: CategoryTabs,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="ledger site-shell py-10">
        <Story />
      </div>
    ),
  ],
  args: {
    idBase: 'story',
    panelId: 'story-panel',
    tabs,
    activeCategory: 'All',
    onSelect: fn(),
  },
  argTypes: {
    idBase: {
      control: 'text',
      description: 'id prefix for the tab elements',
    },
    panelId: {
      control: 'text',
      description: 'id of the tab panel every tab controls',
    },
    tabs: { control: false, description: 'tabs in display order' },
    activeCategory: {
      control: 'select',
      options: tabs.map(({ label }) => label),
      description: 'label of the selected tab',
    },
    onSelect: {
      control: false,
      description: 'called with the label of the tab the reader picks',
    },
  },
} satisfies Meta<typeof CategoryTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** every essay — the first tab carries the marker */
export const AllSelected: Story = {};

/** a narrower category selected — the marker and dot sit under it */
export const CategorySelected: Story = {
  args: { activeCategory: 'Systems' },
};

/** narrow strip — tabs scroll sideways under a fade, selected tab centred */
export const Overflowing: Story = {
  args: { activeCategory: 'Product' },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
};

/** clicking a tab reports its label */
export const ClickSelectsTab: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('tab', { name: /Agents/ }));

    await expect(args.onSelect).toHaveBeenCalledWith('Agents');
  },
};

/** arrow keys move the selection to the neighbouring tab, wrapping at the ends */
export const ArrowKeysSelectNeighbour: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ args, canvas, userEvent }) => {
    canvas.getByRole('tab', { selected: true }).focus();
    await userEvent.keyboard('{ArrowLeft}');

    await expect(args.onSelect).toHaveBeenCalledWith(tabs.at(-1)?.label);
  },
};
