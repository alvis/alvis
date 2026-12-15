import { expect } from 'storybook/test';

import agentLoop from '../../../../content/agent-loop.webp';
import { BlogShell } from '../BlogShell';
import {
  allowClipboard,
  clickCopy,
  clipboard,
} from '../clipboard.stories.helpers';

import { ArticleBody } from './ArticleBody';

import type { Meta, StoryObj } from '@storybook/react-vite';

import type { ContentBlock } from '#content';

const opening: ContentBlock = {
  kind: 'paragraph',
  text: 'Every essay opens somewhere.',
};
const listing: ContentBlock = {
  kind: 'code',
  language: 'typescript',
  caption: 'config.ts — one stack',
  source: 'export default {};',
};
const figure: ContentBlock = {
  kind: 'figure',
  src: agentLoop,
  alt: 'Five blue dots connected by fine lines.',
  caption: 'A collaborator is the loop running with care.',
};
const prose: ContentBlock[] = [
  opening,
  {
    kind: 'heading',
    level: 2,
    text: 'Memory is a product',
    emphasis: 'product',
  },
  { kind: 'heading', level: 2, text: 'Plain heading' },
  { kind: 'pull', text: 'Fewer unexplained decisions.' },
  listing,
  { kind: 'paragraph', text: 'A second paragraph.' },
];

/** the essay prose in the Horizon voice */
const meta = {
  title: 'App/Blog/ArticleBody',
  component: ArticleBody,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <BlogShell>
        <Story />
      </BlogShell>
    ),
  ],
  args: { blocks: prose },
  argTypes: {
    blocks: { control: false, description: 'ordered content blocks' },
    showHarness: {
      control: 'boolean',
      description: 'show the interactive model loop after the first listing',
    },
  },
} satisfies Meta<typeof ArticleBody>;

export default meta;

type Story = StoryObj<typeof meta>;

/** drop-cap opening, headings, a pull quote and a code listing */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('heading', { level: 2 })).toHaveLength(2);
    await expect(
      canvas.getByText('Fewer unexplained decisions.'),
    ).toBeVisible();
    await expect(canvas.getByText('export default {};')).toBeVisible();
  },
};

/** section headings carry the ids other parts of the site link to */
export const NumbersSectionHeadings: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const [first, second] = canvas.getAllByRole('heading', { level: 2 });
    await expect(first).toHaveAttribute('id', 'section-1');
    await expect(second).toHaveAttribute('id', 'section-2');
  },
};

/** the emphasised words of a heading are italicised, others stay plain */
export const EmphasisesHeadingWords: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByText('product', { selector: 'em' })).toBeVisible();
    await expect(
      canvas
        .getByRole('heading', { name: 'Plain heading' })
        .querySelector('em'),
    ).toBeNull();
  },
};

/** emphasis that is not part of the heading text is ignored */
export const IgnoresEmphasisNotInHeading: Story = {
  args: {
    blocks: [
      { kind: 'heading', level: 2, text: 'Plain words', emphasis: 'absent' },
    ],
  },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const heading = canvas.getByRole('heading', { name: 'Plain words' });
    await expect(heading.querySelector('em')).toBeNull();
  },
};

/** only the first paragraph takes the opening style */
export const SetsOpeningParagraphApart: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const first = canvas.getByText('Every essay opens somewhere.');
    const second = canvas.getByText('A second paragraph.');
    await expect(first.className).not.toBe('');
    await expect(second.className).toBe('');
  },
};

/** a pull quote is a blockquote */
export const PullQuote: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('blockquote')).toHaveTextContent(
      'Fewer unexplained decisions.',
    );
  },
};

/** the listing is a focusable, labelled region with a copy button */
export const CodeListing: Story = {
  tags: ['!dev', '!autodocs'],
  beforeEach: allowClipboard,
  play: async (context) => {
    await expect(
      context.canvas.getByRole('region', { name: 'config.ts — one stack' }),
    ).toHaveAttribute('tabindex', '0');
    await clickCopy(context);
    await expect(clipboard.writeText).toHaveBeenCalledWith(
      'export default {};',
    );
  },
};

/** a figure with its caption */
export const FigureWithCaption: Story = {
  args: { blocks: [opening, figure] },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('img', {
        name: 'Five blue dots connected by fine lines.',
      }),
    ).toBeVisible();
    await expect(
      canvas.getByText('A collaborator is the loop running with care.'),
    ).toBeVisible();
  },
};

/** a figure without a caption shows the picture alone */
export const FigureWithoutCaption: Story = {
  args: { blocks: [opening, { ...figure, caption: undefined }] },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('img', {
        name: 'Five blue dots connected by fine lines.',
      }),
    ).toBeVisible();
    await expect(
      canvas.queryByText('A collaborator is the loop running with care.'),
    ).toBeNull();
  },
};

/** the model loop follows the first code listing */
export const WithHarness: Story = {
  args: { showHarness: true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText('The four things a harness does'),
    ).toBeInTheDocument();
  },
};

/** without the flag no loop is shown */
export const WithoutHarness: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.queryByText('The four things a harness does'),
    ).toBeNull();
  },
};

/** an essay with no code listing never shows the loop */
export const HarnessNeedsListing: Story = {
  args: { blocks: [opening], showHarness: true },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.queryByText('The four things a harness does'),
    ).toBeNull();
  },
};
