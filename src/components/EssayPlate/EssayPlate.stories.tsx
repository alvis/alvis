import { essayPlateBySlug } from './diagrams';
import { EssayPlate } from './EssayPlate';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/EssayPlate',
  component: EssayPlate,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    slug: {
      control: 'select',
      options: Object.keys(essayPlateBySlug),
      description: 'essay slug selecting the hand-drawn diagram',
    },
    active: {
      control: 'boolean',
      description: 'flow dashed strokes and pulse nodes',
    },
    delay: {
      control: 'number',
      description: 'wait in milliseconds before drawing once visible',
    },
  },
} satisfies Meta<typeof EssayPlate>;

export default meta;

type Story = StoryObj<typeof meta>;

/** resting plate — strokes draw once and settle */
export const Resting: Story = {
  args: { slug: 'presetter-v9-configuration-with-a-memory' },
};

/** active plate — the hovered or open essay; dashes flow and nodes pulse */
export const Active: Story = {
  args: { slug: 'the-polite-agent', active: true },
};

/** unknown slug — falls back to the context-harness plate */
export const Fallback: Story = {
  args: { slug: 'unknown-essay' },
};
