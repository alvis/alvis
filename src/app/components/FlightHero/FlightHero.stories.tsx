import { expect, waitFor } from 'storybook/test';

import { FlightHero } from './FlightHero';
import {
  findDots,
  remixName,
  toggleSketch,
} from './FlightHero.stories.helpers';
import {
  prepare,
  withPaper,
  preferReducedMotion,
} from './FlightHero.stories.setup';

import type { Meta, StoryObj } from '@storybook/react-vite';

const LANDMARK = 'Introduction';
const REMIX_LIMIT = 8;
const PLANE = /dots drawn as a paper plane/i;
/** the homepage opening: remixable name, watercolour portrait with a sketch underlay, dots that become a plane and a signature */
const meta = {
  title: 'App/FlightHero',
  component: FlightHero,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  decorators: [withPaper],
  beforeEach: prepare,
  argTypes: {
    'className': {
      control: 'text',
      description: 'extra class for the section, beside the hero’s own',
    },
    'aria-label': {
      control: 'text',
      description: 'names the section as a landmark when the page wants one',
    },
  },
} satisfies Meta<typeof FlightHero>;

export default meta;

type Story = StoryObj<typeof meta>;

/** the full hero at the width of the viewer's window */
export const Default: Story = {};

/** the section named as a landmark by its consumer */
export const Landmark: Story = {
  args: { 'aria-label': LANDMARK },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('region', { name: LANDMARK }),
    ).toBeInTheDocument();
  },
};

/** for visitors who asked for less motion, the dots rest as the plane and nothing leans */
export const ReducedMotion: Story = {
  beforeEach: () => {
    preferReducedMotion(true);
  },
  play: async ({ canvas }) => {
    await expect(findDots(canvas)).toHaveAccessibleName(PLANE);
  },
};

/** the section keeps the consumer's class beside its own */
export const ConsumerClassAdded: Story = {
  tags: ['!dev', '!autodocs'],
  args: { 'aria-label': LANDMARK, 'className': 'consumer' },
  play: async ({ canvas }) => {
    const section = canvas.getByRole('region', { name: LANDMARK });

    await expect(section).toHaveClass('consumer');
    await expect(section.classList).toHaveLength(2);
  },
};

/** without a consumer class the section carries only its own */
export const NoClassInvented: Story = {
  tags: ['!dev', '!autodocs'],
  args: { 'aria-label': LANDMARK },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('region', { name: LANDMARK }).classList,
    ).toHaveLength(1);
  },
};

/** the page has a single heading */
export const SingleHeading: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  },
};

/** the heading keeps its plain reading while the letters are dressed */
export const HeadingReadsPlainly: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('heading', { level: 1, name: 'Hi, I’m Alvis.' }),
    ).toBeVisible();
  },
};

/** the dressed letters are decoration for assistive technology */
export const LettersAreDecorative: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector('b[data-face]')?.closest('[aria-hidden]'),
    ).toHaveAttribute('aria-hidden', 'true');
  },
};

/** the story call to action points at the home page's story anchor */
export const StoryLinkTargetsAnchor: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: /my story/i }),
    ).toHaveAttribute('href', '/#story');
  },
};

/** the X link opens a new tab without leaking the opener */
export const SocialLinkOpensNewTab: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: /follow me on x/i });

    await expect(link).toHaveAttribute('href', 'https://x.com/alvvst');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  },
};

/** the X link says it opens in a new tab */
export const SocialLinkAnnouncesNewTab: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: /x \(opens in a new tab\)/i }),
    ).toBeVisible();
  },
};

/** the hero links the two ventures it names */
export const VentureLinks: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: 'Amino.ai' }),
    ).toHaveAttribute('href', 'https://amino.ai/');
    await expect(
      canvas.getByRole('link', { name: 'Work for Future' }),
    ).toHaveAttribute('href', '#future');
  },
};

/** the watercolour portrait is described */
export const PortraitIsDescribed: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('img', { name: /watercolour portrait of alvis tang/i }),
    ).toBeVisible();
  },
};

/** the sketch layer is decoration */
export const SketchLayerIsDecorative: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector('img[src*="portrait-sketch"]'),
    ).toHaveAttribute('alt', '');
  },
};

/** both canvases stay out of the accessibility tree */
export const CanvasesAreHidden: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const canvases = [...canvasElement.querySelectorAll('canvas')];

    await expect(canvases).toHaveLength(2);
    await expect(
      canvases.every(
        (element) => element.getAttribute('aria-hidden') === 'true',
      ),
    ).toBe(true);
  },
};

/** the hero embeds no frame and ships no script */
export const EmbedsNothingActive: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('iframe, script')).toHaveLength(
      0,
    );
  },
};

/** remixing the name dresses the letters in other faces */
export const RemixChangesLetters: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    const readFaces = (): string[] =>
      [...context.canvasElement.querySelectorAll('b[data-face]')].map(
        (letter) => letter.getAttribute('data-face') ?? '',
      );
    const before = readFaces();

    await remixName(context);

    await expect(readFaces()).not.toEqual(before);
  },
};

/** a remix never leaves the heading wider than its column */
export const RemixKeepsNameInColumn: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    const title = context.canvas.getByRole('heading', { level: 1 });

    // one remix after another, each checked once the name has been refitted
    await Array.from({ length: REMIX_LIMIT }).reduce<Promise<void>>(
      async (previous) => {
        await previous;
        await remixName(context);
        await waitFor(async () =>
          expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth + 1),
        );
      },
      Promise.resolve(),
    );
  },
};

/** the sketch toggle presses and releases */
export const SketchToggles: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    const toggle = context.canvas.getByRole('button', { name: /sketch/i });

    await expect(toggle).toHaveAttribute('aria-pressed', 'false');

    await toggleSketch(context);
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');

    await toggleSketch(context);
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  },
};

/** The handwritten thought on the portrait leads to the full Now entry. */
export const CurrentThought: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    const note = canvas.getByRole('link', { name: /what i’m up to now/i });
    await expect(note).toBeVisible();
    await expect(note).toHaveAttribute('href', '/now');
  },
};
