import { createRef } from 'react';
import { expect } from 'storybook/test';

import { FlightSky } from '../FlightSky';
import { CROWD_SIZE, simulateFlights } from '../RandomStudio.helpers';
import { INITIAL_RUN } from '../RandomStudio.run.helpers';

import type { Meta, StoryObj } from '@storybook/react-vite';

const CROWD_SEED = 11;
const PARK_MILLER = { multiplier: 16807, modulus: 2147483647 };
const TRAILS = 'svg[aria-hidden="true"] > g:nth-of-type(1)';
const LANDINGS = 'svg[aria-hidden="true"] > g:nth-of-type(2)';
const DART = 'svg[aria-hidden="true"] > g:nth-of-type(3)';
const CROWD = simulateFlights(CROWD_SIZE, seeded(CROWD_SEED));

/**
 * a small deterministic generator, so the crowd is the same on every render
 * @param seed starting value
 * @returns a random source in `[0, 1)`
 */
function seeded(seed: number): () => number {
  const state = { value: seed };

  return () => {
    state.value = (state.value * PARK_MILLER.multiplier) % PARK_MILLER.modulus;

    return (state.value - 1) / (PARK_MILLER.modulus - 1);
  };
}

/** the sky the planes fly through: dot grid, ground, trails, landings and plane */
const meta = {
  title: 'App/FlightExperiments/FlightSky',
  component: FlightSky,
  render: ({ run }) => (
    <FlightSky
      dart={createRef()}
      landings={createRef()}
      run={run}
      trails={createRef()}
    />
  ),
  tags: ['autodocs'],
  args: {
    run: INITIAL_RUN,
    trails: { current: null },
    landings: { current: null },
    dart: { current: null },
  },
  argTypes: {
    run: { control: false, description: 'the run to draw' },
    trails: { control: false, description: 'receives the animated trails' },
    landings: { control: false, description: 'receives the animated landings' },
    dart: { control: false, description: 'receives the animated plane' },
  },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof FlightSky>;

export default meta;

type Story = StoryObj<typeof meta>;

/** the quiet first flight, with its plane frozen mid air */
export const Resting: Story = {
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('svg')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    await expect(canvasElement.querySelectorAll(`${TRAILS} path`)).toHaveLength(
      1,
    );
    await expect(canvasElement.querySelector(`${TRAILS} path`)).toHaveAttribute(
      'stroke-dasharray',
      '.012 .014',
    );
    await expect(
      canvasElement.querySelector(`${LANDINGS} circle`),
    ).toHaveAttribute('fill', '#b24c29');
    await expect(canvasElement.querySelector(DART)).toHaveAttribute(
      'opacity',
      '1',
    );
  },
};

/** a single plane in the air, its trail not yet drawn */
export const SingleInFlight: Story = {
  args: { run: { ...INITIAL_RUN, id: 1, initial: false, settled: false } },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector(`${TRAILS} path`)).toHaveAttribute(
      'stroke-dasharray',
      '0 1.1',
    );
    await expect(
      canvasElement.querySelector(`${LANDINGS} circle`),
    ).toHaveAttribute('opacity', '0');
    await expect(canvasElement.querySelector(DART)).toHaveAttribute(
      'opacity',
      '0',
    );
  },
};

/** a single plane that has landed, its dotted trail and landing shown */
export const SingleLanded: Story = {
  args: { run: { ...INITIAL_RUN, id: 1, initial: false } },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector(`${TRAILS} path`)).toHaveAttribute(
      'stroke-dasharray',
      '.012 .014',
    );
    await expect(
      canvasElement.querySelector(`${LANDINGS} circle`),
    ).toHaveAttribute('opacity', '1');
    await expect(canvasElement.querySelector(DART)).toHaveAttribute(
      'opacity',
      '0',
    );
  },
};

/** a hundred planes in the air, every trail still undrawn */
export const CrowdInFlight: Story = {
  args: {
    run: {
      ...INITIAL_RUN,
      id: 1,
      count: CROWD_SIZE,
      flights: CROWD,
      initial: false,
      settled: false,
    },
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll(`${TRAILS} path`)).toHaveLength(
      CROWD_SIZE,
    );
    await expect(canvasElement.querySelector(`${TRAILS} path`)).toHaveAttribute(
      'stroke-dasharray',
      '0 1.1',
    );
    await expect(
      canvasElement.querySelector(`${LANDINGS} circle`),
    ).toHaveAttribute('opacity', '0');
  },
};

/** a hundred landings, every fifth a lighter orange */
export const CrowdLanded: Story = {
  args: {
    run: {
      ...INITIAL_RUN,
      id: 1,
      count: CROWD_SIZE,
      flights: CROWD,
      initial: false,
    },
  },
  play: async ({ canvasElement }) => {
    const fills = Array.from(
      canvasElement.querySelectorAll(`${LANDINGS} circle`),
      (landing) => landing.getAttribute('fill'),
    );

    await expect(canvasElement.querySelector(`${TRAILS} path`)).toHaveAttribute(
      'stroke-dasharray',
      '1 1.1',
    );
    await expect(fills).toHaveLength(CROWD_SIZE);
    await expect(new Set(fills)).toEqual(new Set(['#ad4a29', '#cc7241']));
    await expect(fills[1]).toBe('#cc7241');
  },
};

/** a run without flights draws the sky with no trails, landings or plane pose */
export const NoFlights: Story = {
  args: { run: { ...INITIAL_RUN, flights: [] } },
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll(`${TRAILS} path`)).toHaveLength(
      0,
    );
    await expect(canvasElement.querySelector(DART)).not.toHaveAttribute(
      'transform',
    );
  },
};
