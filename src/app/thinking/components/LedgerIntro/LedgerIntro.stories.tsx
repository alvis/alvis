import { LedgerIntro } from './LedgerIntro';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** opening of the thinking page with the word-by-word headline */
const meta = {
  title: 'App/Thinking/LedgerIntro',
  component: LedgerIntro,
  tags: ['autodocs'],
} satisfies Meta<typeof LedgerIntro>;

export default meta;

type Story = StoryObj<typeof meta>;

/** eyebrow, headline, and dek */
export const Default: Story = {};
