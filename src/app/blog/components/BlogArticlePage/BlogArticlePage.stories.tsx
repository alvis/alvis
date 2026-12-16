import { expect } from 'storybook/test';

import { essays } from '#content';

import { BlogArticlePage } from './BlogArticlePage';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** one essay page, shared by `/blog/[slug]` and its `/thinking/[slug]` alias */
const meta = {
  title: 'App/Blog/BlogArticlePage',
  component: BlogArticlePage,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { slug: 'the-polite-agent' },
  argTypes: {
    slug: {
      control: 'select',
      options: essays.map(({ slug }) => slug),
      description: 'essay slug from the route',
    },
  },
} satisfies Meta<typeof BlogArticlePage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** a known slug renders its essay inside the main landmark */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('main')).toHaveAttribute(
      'id',
      'main-content',
    );
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(
      'The Polite Agent',
    );
  },
};

/** an unknown slug hands over to the not-found page */
export const UnknownSlug: Story = {
  args: { slug: 'missing' },
  tags: ['!dev', '!autodocs'],
  render: () => <p>Nothing renders for an unknown essay.</p>,
  play: async ({ args }) => {
    await expect(() => {
      void BlogArticlePage(args);
    }).toThrow(/404/);
  },
};
