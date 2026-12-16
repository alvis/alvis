import { expect, waitFor } from 'storybook/test';

import { BlogShell } from '../BlogShell';
import {
  allowClipboard,
  clickCopy,
  clipboard,
  copyWithKeyboard,
  refuseClipboard,
} from '../clipboard.stories.helpers';

import { CopyableCode } from './CopyableCode';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** characters of a line too long for the column */
const LONG_LINE_LENGTH = 240;

const source = `export default {\n  presets: ['@acme/preset'],\n};`;

/** a captioned code listing with a copy button */
const meta = {
  title: 'App/Blog/CopyableCode',
  component: CopyableCode,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <BlogShell>
        <Story />
      </BlogShell>
    ),
  ],
  args: {
    id: 'code-0',
    language: 'typescript',
    caption: 'config.ts — one stack',
    source,
  },
  argTypes: {
    id: {
      control: 'text',
      description: 'unique id of the listing in the page',
    },
    language: { control: 'text', description: 'programming language' },
    caption: { control: 'text', description: 'file name and purpose' },
    source: { control: 'text', description: 'verbatim program text' },
  },
} satisfies Meta<typeof CopyableCode>;

export default meta;

type Story = StoryObj<typeof meta>;

/** the listing keeps its text verbatim under a caption and a Copy button */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('config.ts — one stack')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Copy' })).toBeVisible();
    await expect(
      canvas.getByRole('region', { name: 'config.ts — one stack' }),
    ).toHaveTextContent(/presets: \['@acme\/preset'\]/);
  },
};

/** the listing can be reached and scrolled from the keyboard */
export const ListingIsFocusable: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('region')).toHaveFocus();
  },
};

/** a long line scrolls sideways instead of wrapping */
export const LongLine: Story = {
  args: { source: `const line = '${'x'.repeat(LONG_LINE_LENGTH)}';` },
};

/** copying writes the listing to the clipboard and confirms politely */
export const Copied: Story = {
  beforeEach: allowClipboard,
  play: async (context) => {
    await clickCopy(context);
    await expect(
      context.canvas.getByRole('button', { name: 'Copied' }),
    ).toHaveAttribute('data-status', 'copied');
    await expect(context.canvas.getByRole('status')).toHaveTextContent(
      'Copied',
    );
    await expect(clipboard.writeText).toHaveBeenCalledWith(source);
  },
};

/** a browser that refuses the clipboard is reported, not hidden */
export const CopyFailed: Story = {
  beforeEach: refuseClipboard,
  play: async (context) => {
    await clickCopy(context);
    await expect(
      context.canvas.getByRole('button', { name: 'Copy failed' }),
    ).toHaveAttribute('data-status', 'failed');
    await expect(context.canvas.getByRole('status')).toHaveTextContent(
      'Copy failed',
    );
  },
};

/** the confirmation fades back to Copy after a moment */
export const ConfirmationResets: Story = {
  tags: ['!dev', '!autodocs'],
  beforeEach: allowClipboard,
  play: async (context) => {
    await Copied.play?.(context);
    await waitFor(
      async () =>
        expect(
          context.canvas.getByRole('button', { name: 'Copy' }),
        ).toHaveAttribute('data-status', 'idle'),
      { timeout: 3000 },
    );
    await expect(context.canvas.getByRole('status')).toBeEmptyDOMElement();
  },
};

/** copying again before the confirmation fades restarts the countdown */
export const CopiesTwice: Story = {
  tags: ['!dev', '!autodocs'],
  beforeEach: allowClipboard,
  play: async (context) => {
    await clickCopy(context);
    await clickCopy(context);
    await expect(clipboard.writeText).toHaveBeenCalledTimes(2);
    await expect(context.canvas.getByRole('status')).toHaveTextContent(
      'Copied',
    );
  },
};

/** Enter on the focused Copy button copies too */
export const CopiesFromKeyboard: Story = {
  tags: ['!dev', '!autodocs'],
  beforeEach: allowClipboard,
  play: async (context) => {
    await copyWithKeyboard(context);
    await expect(clipboard.writeText).toHaveBeenCalledWith(source);
    await expect(context.canvas.getByRole('status')).toHaveTextContent(
      'Copied',
    );
  },
};
