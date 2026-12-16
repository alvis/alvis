import { expect, waitFor } from 'storybook/test';

import {
  adjustSun,
  clickLink,
  holdFragmentNavigation,
  selectWriting,
  toggleProject,
} from './Home.stories.helpers';
import { Journal } from './Journal';
import { ProjectBar } from './ProjectBar';
import { Projects } from './Projects';
import { Scenery } from './Scenery';
import { Story } from './Story';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** time of day that puts the sun low on the left, early in the morning */
const EARLY_MORNING = 20;

/** the homepage sections below the hero, in reading order */
const meta = {
  title: 'Demos/App/Home',
  tags: ['autodocs'],
  beforeEach: holdFragmentNavigation,
  render: () => (
    <>
      <ProjectBar />
      <Scenery scene="harbour" />
      <Journal />
      <Story />
      <Projects />
      <Scenery scene="inlet" />
    </>
  ),
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/** the work bar, the writing, the story and the projects as a visitor meets them */
export const Default: Story = {};

/** the work bar and the personal story both lead to project pitches that exist */
export const ConnectsBarAndStoryToPitches: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    const pitches = ['amino', 'contexta', 'future', 'presetter'];

    await expect(
      canvas
        .getByRole('navigation', { name: 'Selected projects' })
        .querySelectorAll('a'),
    ).toHaveLength(pitches.length);
    await expect(
      [...canvasElement.querySelectorAll('nav a')].map((link) =>
        link.getAttribute('href'),
      ),
    ).toEqual(pitches.map((id) => '#' + id));
    await expect(
      [...canvasElement.querySelectorAll('details[id]')].map(
        (details) => details.id,
      ),
    ).toEqual(pitches);
    await expect(
      canvas.getByRole('img', { name: /two friends talking over lunch/i }),
    ).toBeVisible();
  },
};

/** the bar opens one pitch after another, and opens a closed pitch again */
export const NavigatesToProjectsRepeatedly: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    const aminoPitch = context.canvas.getByText(/give an ai teammate a job/i);
    const presetterPitch = context.canvas.getByText(
      /tired of copying the same settings/i,
    );

    await clickLink(context, /^Amino\.ai/);
    await waitFor(async () => expect(aminoPitch).toBeVisible());

    await toggleProject(context, 'Amino.ai');
    await expect(aminoPitch).not.toBeVisible();

    await clickLink(context, /^Amino\.ai/);
    await expect(aminoPitch).toBeVisible();

    await clickLink(context, /^Presetter/);
    await waitFor(async () => expect(presetterPitch).toBeVisible());
    await expect(aminoPitch).toBeVisible();
  },
};

/** the story hands the reader to the Work for Future pitch */
export const StoryOpensFuturePitch: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await clickLink(context, 'Work for Future');

    await waitFor(async () =>
      expect(context.canvas.getByText(/clean water/i)).toBeVisible(),
    );
  },
};

/** the sun sets by keyboard focus and change, and each scene keeps its own sun */
export const AdjustsSunByKeyboard: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await adjustSun(context, 'harbour', EARLY_MORNING);

    await expect(
      context.canvas.getByRole('slider', {
        name: 'Move the sun over the harbour',
      }),
    ).toHaveValue('20');
    await expect(
      context.canvas.getByRole('slider', {
        name: 'Move the sun over the inlet',
      }),
    ).toHaveValue('37');
  },
};

/** choosing a writing brings its passage and essay link onto the card */
export const SelectsWriting: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await selectWriting(context, /configuration should have a memory/i);

    await expect(
      context.canvas.getByRole('link', {
        name: /read configuration should have a memory/i,
      }),
    ).toHaveAttribute('href', '/blog/presetter-v9-configuration-with-a-memory');
  },
};
