import { expect, spyOn, waitFor } from 'storybook/test';

import { HarnessFigure } from './HarnessFigure';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'App/Blog/HarnessFigure',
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

/** Reduced-motion readers get the complete static illustration. */
export const Still: Story = {
  args: Default.args,
  tags: ['!dev', '!autodocs'],
  beforeEach: () => {
    const media = window.matchMedia('all');
    const mock = spyOn(window, 'matchMedia').mockReturnValue(media);

    return () => mock.mockRestore();
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('img').getAnimations({ subtree: true }),
    ).toHaveLength(0);
  },
};

/** The token counts a complete lap, then resumes on re-entry. */
export const ReturnsToView: Story = {
  args: Default.args,
  tags: ['!dev', '!autodocs'],
  parameters: { vitest: { testTimeout: 15000 } },
  play: async ({ canvas }) => {
    const figure = canvas.getByRole('img');
    await waitFor(async () => expect(figure).toHaveTextContent('turn 02'), {
      timeout: 11000,
    });
    figure.style.display = 'none';
    await waitFor(async () => expect(figure).not.toBeVisible());
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
    figure.style.removeProperty('display');
    await waitFor(async () => expect(figure).toBeVisible());
  },
};
