import { expect, waitFor } from 'storybook/test';

import { FlightHero } from './FlightHero';

import type { Meta, StoryObj } from '@storybook/react-vite';

const DOTS_TURN_TIMEOUT_MS = 3000;

/** the homepage opening: remixable name, watercolour portrait with a sketch underlay, dots that become a plane and a signature */
const meta = {
  title: 'Components/FlightHero',
  component: FlightHero,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div
        style={{
          background: 'var(--flight-paper)',
          color: 'var(--flight-ink)',
          minHeight: '100vh',
          paddingTop: 70,
        }}>
        <Story />
      </div>
    ),
  ],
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
  args: { 'aria-label': 'Introduction' },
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

/** the heading keeps its plain reading while the letters are dressed */
export const HeadingReadsPlainly: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('heading', { level: 1, name: 'Hi, I’m Alvis.' }),
    ).toBeVisible();
  },
};

/** remixing the name dresses the letters in other faces */
export const RemixChangesLetters: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const readFaces = (): string[] =>
      [...canvasElement.querySelectorAll('b[data-face]')].map(
        (letter) => letter.getAttribute('data-face') ?? '',
      );
    const before = readFaces();

    await userEvent.click(
      canvas.getByRole('button', { name: /remix my name/i }),
    );

    await expect(readFaces()).not.toEqual(before);
  },
};

/** the sketch toggle presses and releases */
export const SketchToggles: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole('button', { name: /sketch/i });

    await expect(toggle).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  },
};

/** the keyboard turns the dots into the next shape and the name follows */
export const DotsTurnWithKeyboard: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const dots = canvas.getByRole('button', { name: /dots drawn as/i });
    const before = dots.getAttribute('aria-label');

    dots.focus();
    await userEvent.keyboard('{ArrowRight}');

    await waitFor(
      async () => expect(dots.getAttribute('aria-label')).not.toBe(before),
      { timeout: DOTS_TURN_TIMEOUT_MS },
    );
  },
};
