import { expect, fireEvent, fn, spyOn } from 'storybook/test';

import { BlogShell } from '../BlogShell';
import { clickTab, focusSelectedTab, pressKey } from '../tabs.stories.helpers';

import { TopicTabs } from './TopicTabs';

import type { Meta, StoryObj } from '@storybook/react-vite';

import type { TopicTab } from '../FlightEntries/FlightEntries.helpers';

/** records what the strip asks to scroll */
const scrollTo = fn<HTMLElement['scrollTo']>();

const tabs: TopicTab[] = [
  { label: 'All', count: 3, symbol: '✳' },
  { label: 'Systems', count: 2, symbol: '✧' },
  { label: 'Product', count: 1, symbol: '⌂' },
];

/** underline tabs that filter the Flight log by topic */
const meta = {
  title: 'App/Blog/TopicTabs',
  component: TopicTabs,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <BlogShell>
        <Story />
      </BlogShell>
    ),
  ],
  args: {
    idBase: 'topic',
    panelId: 'panel',
    tabs,
    activeTopic: 'All',
    visibleCount: 3,
    onSelect: fn(),
  },
  argTypes: {
    idBase: { control: 'text', description: 'id prefix of the tab elements' },
    panelId: { control: 'text', description: 'id of the controlled panel' },
    tabs: { control: false, description: 'tabs in display order' },
    activeTopic: {
      control: 'select',
      options: tabs.map(({ label }) => label),
      description: 'label of the selected tab',
    },
    visibleCount: {
      control: { type: 'number', min: 0 },
      description: 'number of essays on show',
    },
    onSelect: { control: false, description: 'called with the picked label' },
  },
} satisfies Meta<typeof TopicTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** every topic is a tab with its zero-padded count */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('tablist', { name: 'Filter writing by topic' }),
    ).toBeVisible();
    await expect(canvas.getAllByRole('tab')).toHaveLength(tabs.length);
    await expect(canvas.getByRole('tab', { name: /^All/ })).toHaveTextContent(
      '03',
    );
  },
};

/** a second topic selected */
export const SystemsSelected: Story = {
  args: { activeTopic: 'Systems', visibleCount: 2 },
};

/** the selected tab is the only tab stop and every tab names its panel */
export const SelectedIsTheOnlyTabStop: Story = {
  args: { activeTopic: 'Systems', visibleCount: 2 },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('tab', { name: /^Systems/ })).toHaveAttribute(
      'tabindex',
      '0',
    );
    await expect(canvas.getByRole('tab', { name: /^All/ })).toHaveAttribute(
      'tabindex',
      '-1',
    );
    await expect(canvas.getByRole('tab', { name: /^Product/ })).toHaveAttribute(
      'tabindex',
      '-1',
    );
    for (const tab of canvas.getAllByRole('tab')) {
      await expect(tab).toHaveAttribute('aria-controls', 'panel');
    }
  },
};

/** a screen reader hears each essay count, singular for one */
export const CountsForScreenReaders: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('tab', { name: 'Systems 2 essays' }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('tab', { name: 'Product 1 essay' }),
    ).toBeVisible();
  },
};

/** a single piece is announced in the singular */
export const SinglePiece: Story = {
  args: { activeTopic: 'Product', visibleCount: 1 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('1 piece');
  },
};

/** several pieces are announced in the plural through a polite status */
export const AnnouncesPieces: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const status = canvas.getByRole('status');
    await expect(status).toHaveTextContent('3 pieces');
  },
};

/** clicking a tab reports its topic */
export const ClickSelects: Story = {
  play: async (context) => {
    await clickTab(context, /^Product/);
    await expect(context.args.onSelect).toHaveBeenCalledWith('Product');
  },
};

/** ArrowRight selects and focuses the next tab */
export const ArrowRightSelectsNext: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await focusSelectedTab(context);
    await pressKey(context, '{ArrowRight}');
    await expect(context.args.onSelect).toHaveBeenCalledWith('Systems');
    await expect(
      context.canvas.getByRole('tab', { name: /^Systems/ }),
    ).toHaveFocus();
  },
};

/** ArrowLeft from the first tab wraps to the last */
export const ArrowLeftWraps: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await focusSelectedTab(context);
    await pressKey(context, '{ArrowLeft}');
    await expect(context.args.onSelect).toHaveBeenCalledWith('Product');
    await expect(
      context.canvas.getByRole('tab', { name: /^Product/ }),
    ).toHaveFocus();
  },
};

/** ArrowRight from the last tab wraps to the first */
export const ArrowRightWraps: Story = {
  args: { activeTopic: 'Product', visibleCount: 1 },
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await focusSelectedTab(context);
    await pressKey(context, '{ArrowRight}');
    await expect(context.args.onSelect).toHaveBeenCalledWith('All');
  },
};

/** End jumps to the last tab */
export const EndSelectsLast: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await focusSelectedTab(context);
    await pressKey(context, '{End}');
    await expect(context.args.onSelect).toHaveBeenCalledWith('Product');
  },
};

/** Home jumps to the first tab */
export const HomeSelectsFirst: Story = {
  args: { activeTopic: 'Product', visibleCount: 1 },
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await focusSelectedTab(context);
    await pressKey(context, '{Home}');
    await expect(context.args.onSelect).toHaveBeenCalledWith('All');
  },
};

/** a key that does not move the selection leaves it alone */
export const IgnoresOtherKeys: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await focusSelectedTab(context);
    await pressKey(context, 'a');
    await expect(context.args.onSelect).not.toHaveBeenCalled();
  },
};

/** a strip with no tab ignores the movement keys */
export const NoTabs: Story = {
  args: { tabs: [], activeTopic: 'All', visibleCount: 0 },
  tags: ['!dev', '!autodocs'],
  play: async ({ args, canvas }) => {
    await fireEvent.keyDown(canvas.getByRole('tablist'), { key: 'Home' });
    await expect(args.onSelect).not.toHaveBeenCalled();
    await expect(canvas.getByRole('status')).toHaveTextContent('0 pieces');
  },
};

/** a narrow strip scrolls the selected tab into view, smoothly by default */
export const ScrollsSelectedTabIntoView: Story = {
  args: { activeTopic: 'Product', visibleCount: 1 },
  decorators: [
    (Story) => (
      <div style={{ width: 160 }}>
        <Story />
      </div>
    ),
  ],
  beforeEach: () => {
    spyOn(HTMLElement.prototype, 'scrollTo').mockImplementation(scrollTo);
  },
  tags: ['!dev', '!autodocs'],
  play: async () => {
    await expect(scrollTo).toHaveBeenCalledWith(
      expect.objectContaining({ behavior: 'smooth' }),
    );
  },
};

/** a reader who prefers reduced motion gets an instant jump instead */
export const ScrollsInstantlyWhenMotionIsReduced: Story = {
  ...ScrollsSelectedTabIntoView,
  beforeEach: () => {
    spyOn(HTMLElement.prototype, 'scrollTo').mockImplementation(scrollTo);
    spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
    } as MediaQueryList);
  },
  play: async () => {
    await expect(scrollTo).toHaveBeenCalledWith(
      expect.objectContaining({ behavior: 'auto' }),
    );
  },
};

/** a strip that fits leaves the scroll position alone */
export const LeavesFittingStripAlone: Story = {
  decorators: [
    (Story) => (
      <div style={{ width: 1200 }}>
        <style>{'[role="tablist"] { min-width: 600px; }'}</style>
        <Story />
      </div>
    ),
  ],
  beforeEach: () => {
    spyOn(HTMLElement.prototype, 'scrollTo').mockImplementation(scrollTo);
  },
  tags: ['!dev', '!autodocs'],
  play: async () => {
    await expect(scrollTo).not.toHaveBeenCalled();
  },
};
