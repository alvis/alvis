import { getStoryEssay } from '../essay.stories.fixtures';

import { LeadFigure } from './LeadFigure';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Thinking/Essay/LeadFigure',
  component: LeadFigure,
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
    essay: {
      control: false,
      description: 'essay whose lead image, alt text, and plate are shown',
    },
  },
} satisfies Meta<typeof LeadFigure>;

export default meta;

type Story = StoryObj<typeof meta>;

/** webp lead image shown at full size under the plate */
export const Default: Story = {
  args: { essay: getStoryEssay('on-the-context-harness') },
};

/** png lead image swapped for its webp thumbnail */
export const PngLead: Story = {
  args: { essay: getStoryEssay('context-layer-is-the-product') },
};
