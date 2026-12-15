import { expect } from 'storybook/test';

import { BlogShell } from '../BlogShell';
import { followLink } from '../link.stories.helpers';

import { FlightEntry } from './FlightEntry';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** one row of the Flight log */
const meta = {
  title: 'App/Blog/FlightEntry',
  component: FlightEntry,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <BlogShell>
        <Story />
      </BlogShell>
    ),
  ],
  args: {
    isLead: false,
    entry: {
      slug: 'the-polite-agent',
      href: '/blog/the-polite-agent',
      title: 'The Polite Agent',
      number: '07',
      date: '2 April 2026',
      isoDate: '2026-04-02',
      topic: 'AI',
      readingTime: '12 min',
      image: '/images/flight/the-polite-agent.webp',
    },
  },
  argTypes: {
    entry: { control: 'object', description: 'the row to show' },
    isLead: {
      control: 'boolean',
      description: 'whether the row opens the list with its plate',
    },
  },
} satisfies Meta<typeof FlightEntry>;

export default meta;

type Story = StoryObj<typeof meta>;

/** the compact line every row but the first takes */
export const Short: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: 'The Polite Agent' }),
    ).toHaveAttribute('href', '/blog/the-polite-agent');
    await expect(canvas.queryByRole('presentation')).toBeNull();
  },
};

/** the lead row shows the watercolour plate beside a large title */
export const Lead: Story = {
  args: { isLead: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('presentation')).toHaveAttribute(
      'src',
      expect.stringContaining('the-polite-agent'),
    );
    await expect(
      canvas.getByRole('heading', { name: 'The Polite Agent' }),
    ).toBeVisible();
  },
};

/** the row is one link named by its title and described by date and topic */
export const NamedByTitleDescribedByDate: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'The Polite Agent' });
    await expect(link).toHaveAccessibleDescription('2 April 2026 AI · 12 min');
    await expect(canvas.getByText('2 April 2026')).toHaveAttribute(
      'datetime',
      '2026-04-02',
    );
  },
};

/** the folio number and the arrow stay out of the accessible name */
export const HidesDecoration: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByText('07')).toHaveAttribute('aria-hidden', 'true');
    await expect(canvas.getByText('↗')).toHaveAttribute('aria-hidden', 'true');
  },
};

/** following the row navigates to the essay */
export const NavigatesToEssay: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await expect(await followLink(context, 'The Polite Agent')).toBe(true);
  },
};
