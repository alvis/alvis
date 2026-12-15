import { expect, fireEvent, waitFor } from 'storybook/test';

import { FlightContact } from '../FlightContact';

import type { Meta, StoryObj } from '@storybook/react-vite';

/** closing section: social links and the interactive dots instrument */
const meta = {
  title: 'App/FlightExperiments/FlightContact',
  component: FlightContact,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof FlightContact>;

export default meta;

type Story = StoryObj<typeof meta>;

/** social links, e-mail and the way back to the top */
export const ExploreFromHome: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('navigation', { name: 'More from Alvis' }),
    ).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'About' })).toHaveAttribute(
      'href',
      '/about',
    );
    await expect(canvas.getByRole('link', { name: 'Now' })).toHaveAttribute(
      'href',
      '/now',
    );
    await expect(
      canvas.getByRole('link', { name: 'Projects' }),
    ).toHaveAttribute('href', '/work');
    await expect(canvas.getByRole('link', { name: 'Blog' })).toHaveAttribute(
      'href',
      '/blog',
    );
  },
};

export const Links: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(canvasElement.querySelector('footer#contact')).not.toBeNull();
    await expect(
      canvas.getByRole('link', { name: 'Follow me on X' }),
    ).toHaveAttribute('href', 'https://x.com/alvvst');
    await expect(
      canvas.getByRole('link', { name: /linkedin/i }),
    ).toHaveAttribute('href', 'https://www.linkedin.com/in/alvistang');
    await expect(canvas.getByRole('link', { name: /github/i })).toHaveAttribute(
      'href',
      'https://github.com/alvis',
    );
    await expect(
      canvas.getByRole('link', { name: /alvis@hilbert.space/i }),
    ).toHaveAttribute('href', 'mailto:alvis@hilbert.space');
    await expect(
      canvas.getByRole('link', { name: /back to top/i }),
    ).toHaveAttribute('href', '#top');
  },
};

/** the buttons move the slider and announce the view they chose */
export const ChooseAView: Story = {
  play: async ({ canvas, userEvent }) => {
    const slider = canvas.getByRole('slider', {
      name: /drag to change your view/i,
    });

    // the dots fly in from the scatter when first seen
    await waitFor(
      async () =>
        expect(slider).toHaveAttribute('aria-valuetext', 'Paper plane'),
      { timeout: 3000 },
    );
    await expect(
      canvas.getByRole('button', { name: 'Paper plane' }),
    ).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(canvas.getByRole('button', { name: 'Signature' }));

    await waitFor(
      async () => expect(slider).toHaveAttribute('aria-valuetext', 'Signature'),
      { timeout: 3000 },
    );
    await expect(
      canvas.getByRole('button', { name: 'Signature' }),
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(
      canvas.getByRole('button', { name: 'Paper plane' }),
    ).toHaveAttribute('aria-pressed', 'false');
  },
};

/** intermediate values describe the two neighbouring projections */
export const BetweenViews: Story = {
  play: async ({ canvas }) => {
    const slider = canvas.getByRole('slider');
    slider.focus();

    await fireEvent.input(slider, { target: { value: '65' } });

    await expect(slider).toHaveAttribute(
      'aria-valuetext',
      'Between Scatter and Paper plane',
    );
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
