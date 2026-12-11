import { getStoryEssay } from '../essay.stories.fixtures';
import { HarnessFigure } from '../HarnessFigure';

import { EssayProse } from './EssayProse';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Thinking/Essay/EssayProse',
  component: EssayProse,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="max-w-152">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    blocks: { control: false, description: 'ordered content blocks' },
    interlude: {
      control: false,
      description: 'figure mounted between two blocks',
    },
    interludeAfterBlock: {
      control: 'number',
      description: 'index of the block the interlude follows',
    },
  },
} satisfies Meta<typeof EssayProse>;

export default meta;

type Story = StoryObj<typeof meta>;

/** paragraphs only: the drop-cap lede and plain body */
export const Default: Story = {
  args: { blocks: getStoryEssay('context-layer-is-the-product').body },
};

/** section headings, a pull quote, and code listings */
export const WithSectionsAndCode: Story = {
  args: {
    blocks: getStoryEssay('presetter-v9-configuration-with-a-memory').body,
  },
};

/** an inline captioned figure */
export const WithFigure: Story = {
  args: { blocks: getStoryEssay('the-polite-agent').body },
};

/** an interlude figure mounted after a chosen block */
export const WithInterlude: Story = {
  args: {
    blocks: getStoryEssay('a-harness-in-eighty-lines').body,
    interlude: (
      <HarnessFigure caption="Fig. 6b — the four things a harness does" />
    ),
    interludeAfterBlock: 5,
  },
};
