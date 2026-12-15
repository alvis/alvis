import { expect } from 'storybook/test';

import { ProjectBar } from '../ProjectBar';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** the work bar that jumps to each selected project */
const meta = {
  title: 'App/Home/ProjectBar',
  component: ProjectBar,
  tags: ['autodocs'],
} satisfies Meta<typeof ProjectBar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** one link for each selected project */
export const Default: Story = {};

/** every link jumps to its project pitch, in the order the pitches appear */
export const LinksToEveryProject: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getAllByRole('link').map((link) => link.getAttribute('href')),
    ).toEqual(['#amino', '#contexta', '#future', '#presetter']);
  },
};
