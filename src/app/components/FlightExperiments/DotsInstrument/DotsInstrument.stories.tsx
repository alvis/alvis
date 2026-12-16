import { StrictMode, useState } from 'react';
import { expect, fireEvent, spyOn, waitFor } from 'storybook/test';

import { DotsInstrument } from '../DotsInstrument';
import {
  dragAcross,
  hoverOver,
  isBlank,
  pause,
  tap,
} from '../DotsInstrument.stories.helpers';
import { reduceMotion } from '../motion.stories.helpers';

import type { Decorator, Meta, StoryObj } from '@storybook/react-vite';

const BELOW_THE_FOLD = { paddingTop: '150vh', paddingBottom: '50vh' };
const NARROW_COLUMN = { width: '360px' };
const GLIDE_TIMEOUT = 3000;
const LONG_DRAG = 0.3;
const SHORT_DRAG = -0.05;
const NARROW_LIMIT_PX = 520;
const QUIET_PERIOD = 700;

const belowTheFold: Decorator = (Story) => (
  <div style={BELOW_THE_FOLD}>
    <Story />
  </div>
);

/** the dots instrument: thousands of points that read as a scatter, a folded paper plane or a signature */
const meta = {
  title: 'App/FlightExperiments/DotsInstrument',
  component: DotsInstrument,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta<typeof DotsInstrument>;

export default meta;

type Story = StoryObj<typeof meta>;

/** the dots fly in from the scatter and settle on the paper plane */
export const FliesIn: Story = {
  play: async ({ canvas }) => {
    const slider = canvas.getByRole('slider', {
      name: /drag to change your view/i,
    });

    await waitFor(
      async () =>
        expect(slider).toHaveAttribute('aria-valuetext', 'Paper plane'),
      { timeout: GLIDE_TIMEOUT },
    );
    await expect(slider).toHaveAttribute('min', '0');
    await expect(slider).toHaveAttribute('max', '200');
    await expect(
      canvas.getByRole('img', { name: /same points seen as a scatter/i }),
    ).toBeVisible();
    await expect(isBlank(canvas.getByRole<HTMLCanvasElement>('img'))).toBe(
      false,
    );
  },
};

/** a named button glides the slider to its view */
export const ChoosesAView: Story = {
  play: async ({ canvas, userEvent }) => {
    const slider = canvas.getByRole('slider');

    await userEvent.click(canvas.getByRole('button', { name: 'Signature' }));

    await waitFor(
      async () => expect(slider).toHaveAttribute('aria-valuetext', 'Signature'),
      { timeout: GLIDE_TIMEOUT },
    );
    await expect(
      canvas.getByRole('button', { name: 'Signature' }),
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(
      canvas.getByRole('button', { name: 'Paper plane' }),
    ).toHaveAttribute('aria-pressed', 'false');

    await pause(QUIET_PERIOD);

    await expect(slider).toHaveAttribute('aria-valuetext', 'Signature');
  },
};

/** choosing the view already shown changes nothing */
export const ChoosesTheCurrentView: Story = {
  decorators: [belowTheFold],
  play: async ({ canvas, userEvent }) => {
    const slider = canvas.getByRole('slider');

    await userEvent.click(canvas.getByRole('button', { name: 'Paper plane' }));

    await expect(slider).toHaveAttribute('aria-valuetext', 'Paper plane');
    await expect(
      canvas.getByRole('button', { name: 'Paper plane' }),
    ).toHaveAttribute('aria-pressed', 'true');
  },
};

/** intermediate values describe the two neighbouring projections */
export const BetweenViews: Story = {
  play: async ({ canvas }) => {
    const slider = canvas.getByRole('slider');

    await fireEvent.input(slider, { target: { value: '65' } });

    await expect(slider).toHaveAttribute(
      'aria-valuetext',
      'Between Scatter and Paper plane',
    );
  },
};

/** dragging the dots turns them, and letting go snaps to the nearest view */
export const DragsToTurn: Story = {
  beforeEach: reduceMotion,
  play: async ({ canvas, userEvent }) => {
    const slider = canvas.getByRole('slider');

    await dragAcross({ userEvent }, canvas.getByRole('img'), LONG_DRAG);

    await expect(slider).toHaveAttribute('aria-valuetext', 'Signature');
  },
};

/** a short drag falls back to the view it started from */
export const DragsBack: Story = {
  beforeEach: reduceMotion,
  play: async ({ canvas, userEvent }) => {
    const slider = canvas.getByRole('slider');

    await dragAcross({ userEvent }, canvas.getByRole('img'), SHORT_DRAG);

    await expect(slider).toHaveAttribute('aria-valuetext', 'Paper plane');
  },
};

/** tapping the dots jumps to the next view, wrapping round to the scatter */
export const TapsToAdvance: Story = {
  beforeEach: reduceMotion,
  play: async ({ canvas, userEvent }) => {
    const slider = canvas.getByRole('slider');

    await tap({ userEvent }, canvas.getByRole('img'));
    await expect(slider).toHaveAttribute('aria-valuetext', 'Signature');

    await tap({ userEvent }, canvas.getByRole('img'));
    await expect(slider).toHaveAttribute('aria-valuetext', 'Scatter');
  },
};

/** moving the pointer over the dots without pressing does not turn them */
export const IgnoresHover: Story = {
  beforeEach: reduceMotion,
  play: async ({ canvas, userEvent }) => {
    const slider = canvas.getByRole('slider');

    await hoverOver({ userEvent }, canvas.getByRole('img'));

    await expect(slider).toHaveAttribute('aria-valuetext', 'Paper plane');
  },
};

/** an abandoned drag leaves the dots where they were, even after a stray release */
export const CancelsADrag: Story = {
  beforeEach: reduceMotion,
  play: async ({ canvas }) => {
    const slider = canvas.getByRole('slider');
    const dots = canvas.getByRole('img');

    await fireEvent.pointerDown(dots, { pointerId: 1, clientX: 100 });
    await fireEvent.pointerCancel(dots, { pointerId: 1 });
    await fireEvent.pointerMove(dots, { pointerId: 1, clientX: 400 });
    await fireEvent.pointerUp(dots, { pointerId: 1, clientX: 400 });

    await expect(slider).toHaveAttribute('aria-valuetext', 'Paper plane');
  },
};

/** scrolling the dots into view flies them in from the scatter */
export const FliesInWhenScrolledIntoView: Story = {
  decorators: [belowTheFold],
  play: async ({ canvas, canvasElement }) => {
    const slider = canvas.getByRole('slider');
    await expect(slider).toHaveAttribute('aria-valuetext', 'Paper plane');

    canvasElement.scrollIntoView({ block: 'center' });

    await waitFor(
      async () => expect(slider).toHaveAttribute('aria-valuetext', 'Scatter'),
      { timeout: GLIDE_TIMEOUT },
    );
    await waitFor(
      async () =>
        expect(slider).toHaveAttribute('aria-valuetext', 'Paper plane'),
      { timeout: GLIDE_TIMEOUT },
    );
  },
};

/** using the keyboard before the dots come into view cancels the fly in */
export const KeyboardSkipsTheFlyIn: Story = {
  decorators: [belowTheFold],
  play: async ({ canvas, userEvent }) => {
    const slider = canvas.getByRole('slider');

    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await pause(QUIET_PERIOD);

    await expect(slider).toHaveFocus();
    await expect(slider).toHaveAttribute('aria-valuetext', 'Paper plane');
  },
};

/** pressing a button before the dots come into view cancels the fly in */
export const PointerSkipsTheFlyIn: Story = {
  decorators: [belowTheFold],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const slider = canvas.getByRole('slider');
    canvasElement.scrollIntoView({ block: 'center' });

    await userEvent.pointer({
      keys: '[MouseLeft>]',
      target: canvas.getByRole('button', { name: 'Paper plane' }),
    });
    await pause(QUIET_PERIOD);

    await expect(slider).toHaveAttribute('aria-valuetext', 'Paper plane');
  },
};

/** with reduced motion the dots stay on the plane when first seen */
export const ReducedMotionSkipsTheFlyIn: Story = {
  beforeEach: reduceMotion,
  play: async ({ canvas }) => {
    const slider = canvas.getByRole('slider');

    await pause(QUIET_PERIOD);

    await expect(slider).toHaveAttribute('aria-valuetext', 'Paper plane');
  },
};

/** with reduced motion a chosen view is shown at once */
export const ReducedMotionJumps: Story = {
  beforeEach: reduceMotion,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Signature' }));

    await expect(canvas.getByRole('slider')).toHaveAttribute(
      'aria-valuetext',
      'Signature',
    );
  },
};

/** on a narrow screen the dots are drawn larger */
export const NarrowScreen: Story = {
  decorators: [
    (Story) => (
      <div style={NARROW_COLUMN}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const dots = canvas.getByRole<HTMLCanvasElement>('img');

    await expect(dots.clientWidth).toBeLessThan(NARROW_LIMIT_PX);
    await expect(isBlank(dots)).toBe(false);
  },
};

/** without a drawing context the instrument still works, but draws nothing */
export const WithoutDrawingContext: Story = {
  beforeEach: () => {
    spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
      () => null,
    );
  },
  play: async ({ canvas }) => {
    const slider = canvas.getByRole('slider');

    await fireEvent.input(slider, { target: { value: '150' } });

    await expect(slider).toHaveAttribute(
      'aria-valuetext',
      'Between Paper plane and Signature',
    );
    await expect(isBlank(canvas.getByRole<HTMLCanvasElement>('img'))).toBe(
      true,
    );
  },
};

/** remounting the effects, as React does in development, leaves one instrument */
export const InStrictMode: Story = {
  decorators: [
    (Story) => (
      <StrictMode>
        <Story />
      </StrictMode>
    ),
  ],
  play: async ({ canvas }) => {
    await waitFor(
      async () =>
        expect(canvas.getByRole('slider')).toHaveAttribute(
          'aria-valuetext',
          'Paper plane',
        ),
      { timeout: GLIDE_TIMEOUT },
    );
    await expect(canvas.getAllByRole('slider')).toHaveLength(1);
  },
};

/** the explanation opens on demand */
export const HowTheDotsWork: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText('How the dots work'));

    await expect(
      canvas.getByText(/small example of a Hilbert space/),
    ).toBeVisible();
  },
};

/** Leaving the page while handwriting loads must not repaint the detached canvas. */
export const LeaveBeforeSignature: Story = {
  tags: ['!dev', '!autodocs'],
  beforeEach: () => {
    const font = Promise.withResolvers<FontFace[]>();
    const loader = spyOn(document.fonts, 'load').mockImplementation(
      async () => font.promise,
    );
    const release = (): void => font.resolve([]);
    window.addEventListener('fonts-ready', release, { once: true });

    return () => {
      window.removeEventListener('fonts-ready', release);
      loader.mockRestore();
    };
  },
  /** Unmount the instrument before the delayed font arrives. */
  render: function RemovableInstrument(): React.JSX.Element {
    const [mounted, setMounted] = useState(true);

    return (
      <>
        <button type="button" onClick={() => setMounted(false)}>
          Leave
        </button>
        {mounted && <DotsInstrument />}
      </>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const dots = canvas.getByRole<HTMLCanvasElement>('img');
    await waitFor(async () => expect(isBlank(dots)).toBe(false));
    await userEvent.click(canvas.getByRole('button', { name: 'Leave' }));
    const lastFrame = dots.toDataURL();
    window.dispatchEvent(new Event('fonts-ready'));
    await new Promise((resolve) => requestAnimationFrame(resolve));
    await expect(dots.toDataURL()).toBe(lastFrame);
  },
};
