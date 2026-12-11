import { essays } from '#content';

import { getStoryEssay } from '../essay.stories.fixtures';

import { EssayArticle } from './EssayArticle';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Thinking/Essay/EssayArticle',
  component: EssayArticle,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  args: { essays },
  argTypes: {
    essay: { control: false, description: 'essay to render' },
    essays: {
      control: false,
      description:
        'every published essay in catalog order, for numbering and connections',
    },
  },
} satisfies Meta<typeof EssayArticle>;

export default meta;

type Story = StoryObj<typeof meta>;

/** sectioned essay with sources: rail stops, code listing, and source links */
export const Default: Story = {
  args: { essay: getStoryEssay('presetter-v9-configuration-with-a-memory') },
};

/** the harness essay carries the animated loop figure after its first listing */
export const WithHarnessLoop: Story = {
  args: { essay: getStoryEssay('a-harness-in-eighty-lines') },
};

/** an inline watercolor figure in the middle of the prose */
export const WithFigure: Story = {
  args: { essay: getStoryEssay('the-polite-agent') },
};

/** no section headings: the rail holds only the opening and themes stops */
export const WithoutSections: Story = {
  args: { essay: getStoryEssay('context-layer-is-the-product') },
};
