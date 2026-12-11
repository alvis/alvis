import { getStoryEssay } from '../essay.stories.fixtures';

import { EssayHeader } from './EssayHeader';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Thinking/Essay/EssayHeader',
  component: EssayHeader,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  argTypes: {
    essay: {
      control: false,
      description:
        'essay whose category, title, summary, date, and reading time are shown',
    },
    number: { control: 'text', description: 'two-digit catalog number' },
  },
} satisfies Meta<typeof EssayHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

/** short title: words rise one by one and end on a full stop */
export const Default: Story = {
  args: { essay: getStoryEssay('a-harness-in-eighty-lines'), number: '06' },
};

/** long title wrapping across lines */
export const LongTitle: Story = {
  args: {
    essay: getStoryEssay('designing-tools-that-disappear-into-the-work'),
    number: '04',
  },
};
