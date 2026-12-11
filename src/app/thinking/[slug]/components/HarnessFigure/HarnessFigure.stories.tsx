import { expect } from 'storybook/test';

import { HarnessFigure } from './HarnessFigure';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Thinking/Essay/HarnessFigure',
  component: HarnessFigure,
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
    caption: {
      control: 'text',
      description: 'engraved caption under the figure',
    },
  },
} satisfies Meta<typeof HarnessFigure>;

export default meta;

type Story = StoryObj<typeof meta>;

/** the loop draws in, then the token circles it and lights each station */
export const Default: Story = {
  args: { caption: 'Fig. 6b — the four things a harness does' },
};

/** the figure exposes one accessible image summarising the loop */
export const AnnouncesLoop: Story = {
  args: Default.args,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('img', { name: /the harness loop/i }),
    ).toBeInTheDocument();
  },
};
