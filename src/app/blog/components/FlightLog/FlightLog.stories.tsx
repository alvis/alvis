import { expect, userEvent, within } from 'storybook/test';

import { essays } from '#content';

import { FlightLog } from './FlightLog';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Writing/Flight log',
  component: FlightLog,
  args: { essays },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof FlightLog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const BrowseByTopic: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const panel = within(canvas.getByRole('tabpanel'));
    const all = canvas.getByRole('tab', { name: /^All/ });
    const design = canvas.getByRole('tab', { name: /^Design/ });
    await userEvent.click(design);
    await expect(design).toHaveAttribute('aria-selected', 'true');
    await expect(panel.getAllByRole('listitem')).toHaveLength(
      essays.filter((essay) => essay.topic === 'Design').length,
    );
    await userEvent.keyboard('{Home}');
    await expect(all).toHaveFocus();
    await expect(all).toHaveAttribute('aria-selected', 'true');
    await expect(panel.getAllByRole('listitem')).toHaveLength(essays.length);
  },
};
