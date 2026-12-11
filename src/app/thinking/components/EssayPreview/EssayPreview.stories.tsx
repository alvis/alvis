import { essays } from '#content';

import { toLedgerEntries } from '../EssayLedger/EssayLedger.helpers';

import { EssayPreview } from './EssayPreview';

import type { Meta, StoryObj } from '@storybook/react-vite';

const entries = toLedgerEntries(essays);

/** sticky preview window shown beside the ledger on wide screens */
const meta = {
  title: 'App/Thinking/EssayPreview',
  component: EssayPreview,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="ledger">
        <div className="ledger-panel site-shell justify-end py-10">
          <Story />
        </div>
      </div>
    ),
  ],
  args: { entries, active: entries[0]! },
  argTypes: {
    entries: {
      control: false,
      description: 'essays whose watercolor can be shown',
    },
    active: { control: false, description: 'essay shown in the window' },
    ref: { control: false, description: 'the moving window element' },
  },
} satisfies Meta<typeof EssayPreview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** the newest essay in the window */
export const Newest: Story = {};

/** another essay — the art crossfades and the plate redraws */
export const AnotherEssay: Story = {
  args: { active: entries[2]! },
};
