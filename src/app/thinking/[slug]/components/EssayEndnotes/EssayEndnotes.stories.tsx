import { expect } from 'storybook/test';

import { essays, getRelatedEssays } from '#content';

import { getStoryEssay } from '../essay.stories.fixtures';

import { EssayEndnotes } from './EssayEndnotes';

import type { Meta, StoryObj } from '@storybook/react-vite';

const presetter = getStoryEssay('presetter-v9-configuration-with-a-memory');
const harness = getStoryEssay('a-harness-in-eighty-lines');

const meta = {
  title: 'Thinking/Essay/EssayEndnotes',
  component: EssayEndnotes,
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
    tags: { control: 'object', description: 'theme tags of the essay' },
    links: { control: false, description: 'external sources' },
    related: {
      control: false,
      description: 'essays sharing a theme word with this one',
    },
  },
} satisfies Meta<typeof EssayEndnotes>;

export default meta;

type Story = StoryObj<typeof meta>;

/** themes, sources, and connected notes */
export const Default: Story = {
  args: {
    tags: presetter.tags,
    links: presetter.links,
    related: getRelatedEssays(essays, presetter.slug),
  },
};

/** no sources: the sources list is omitted */
export const WithoutSources: Story = {
  args: {
    tags: harness.tags,
    related: getRelatedEssays(essays, harness.slug),
  },
};

/** no connections: only the themes row remains */
export const WithoutConnections: Story = {
  args: { tags: ['Solitary'], related: [] },
};

/** each connected note links to its essay page */
export const LinksConnectedNotes: Story = {
  args: WithoutSources.args,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const notes = canvas.getByRole('region', { name: 'Connected notes' });
    const [first] = getRelatedEssays(essays, harness.slug);

    await expect(notes).toBeInTheDocument();
    await expect(
      canvas.getByRole('link', { name: new RegExp(first?.title ?? '') }),
    ).toHaveAttribute('href', `/thinking/${first?.slug}`);
  },
};
