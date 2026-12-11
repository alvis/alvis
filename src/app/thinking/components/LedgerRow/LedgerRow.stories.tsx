import { fn } from 'storybook/test';

import { essays } from '#content';

import { toLedgerEntries } from '../EssayLedger/EssayLedger.helpers';

import { LedgerRow } from './LedgerRow';

import type { Meta, StoryObj } from '@storybook/react-vite';

const [entry] = toLedgerEntries(essays);

/** one line of the essay ledger */
const meta = {
  title: 'App/Thinking/LedgerRow',
  component: LedgerRow,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="ledger site-shell py-10">
        <Story />
      </div>
    ),
  ],
  args: {
    entry: entry!,
    isMatch: true,
    isFirstOfYear: true,
    isHot: false,
    isDimmed: false,
    onActivate: fn(),
  },
  argTypes: {
    entry: { control: false, description: 'essay presented by the row' },
    isMatch: {
      control: 'boolean',
      description: 'whether the row is in the selected category',
    },
    isFirstOfYear: {
      control: 'boolean',
      description: 'whether the row shows its year',
    },
    isHot: {
      control: 'boolean',
      description: 'whether the row is hovered or focused',
    },
    isDimmed: {
      control: 'boolean',
      description: 'whether another row is hot',
    },
    onActivate: {
      control: false,
      description: 'called with the slug when the row is hovered or focused',
    },
  },
} satisfies Meta<typeof LedgerRow>;

export default meta;

type Story = StoryObj<typeof meta>;

/** resting row, opening its year */
export const Resting: Story = {};

/** hot row — title shifts, arrow draws, underline sweeps, summary opens */
export const Hot: Story = {
  args: { isHot: true },
};

/** another row is hot */
export const Dimmed: Story = {
  args: { isDimmed: true },
};

/** later row of the same year — the year is hidden */
export const ContinuingYear: Story = {
  args: { isFirstOfYear: false },
};

/** outside the selected category — collapsed and inert */
export const Collapsed: Story = {
  args: { isMatch: false },
};
