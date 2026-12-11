import { expect, waitFor } from 'storybook/test';

import { essays } from '#content';

import { EssayLedger } from './EssayLedger';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** the filterable essay ledger with its sticky preview window */
const meta = {
  title: 'App/Thinking/EssayLedger',
  component: EssayLedger,
  tags: ['autodocs'],
  args: { essays },
  argTypes: {
    essays: {
      control: false,
      description: 'essays to list, newest first',
    },
  },
} satisfies Meta<typeof EssayLedger>;

export default meta;

type Story = StoryObj<typeof meta>;

/** every essay listed; hover a row to open its summary and preview */
export const Default: Story = {};

/** no essays — only the `All` tab and an empty ledger */
export const Empty: Story = {
  args: { essays: [] },
};

/** picking a category collapses the other rows and updates the caption */
export const FiltersByCategory: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const expected = essays.filter(({ category }) => category === 'Systems');
    const tab = canvas.getByRole('tab', { name: /Systems/ });

    await userEvent.click(tab);

    await expect(tab).toHaveAttribute('aria-selected', 'true');
    await expect(
      canvasElement.querySelectorAll('.ledger-row[data-match]'),
    ).toHaveLength(expected.length);
    // NOTE: the count line fades in through scroll reveal
    await waitFor(
      async () =>
        expect(
          canvas.getByText(
            `${String(expected.length).padStart(2, '0')} of ${String(essays.length).padStart(2, '0')} notes`,
          ),
        ).toBeVisible(),
      { timeout: 3000 },
    );
  },
};

/** End selects and focuses the last tab, as the tabs pattern requires */
export const EndKeyFocusesLastTab: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('tab', { selected: true }).focus();
    await userEvent.keyboard('{End}');

    const tabs = canvas.getAllByRole('tab');
    const last = tabs.at(-1);
    await expect(last).toHaveAttribute('aria-selected', 'true');
    await expect(last).toHaveFocus();
  },
};

/** scroll reveal arms every row before paint, then plays the rows in view */
export const RevealsRowsInView: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const targets = [...canvasElement.querySelectorAll('[data-reveal]')];
    const [first] = targets;

    await expect(targets.length).toBeGreaterThan(0);
    await expect(
      targets.filter((target) => !target.hasAttribute('data-reveal-armed')),
    ).toEqual([]);
    await waitFor(async () => expect(first).toHaveStyle({ opacity: '1' }), {
      timeout: 3000,
    });
  },
};
