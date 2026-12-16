import { expect, waitFor } from 'storybook/test';

import {
  clickLink,
  holdFragmentNavigation,
  toggleProject,
} from '../Home.stories.helpers';
import { ProjectList } from '../ProjectList';

import type { Meta, StoryObj } from '@storybook/react-vite';

const pitches = (
  <>
    <details id="alpha">
      <summary>Alpha</summary>
      <p>Alpha pitch</p>
    </details>
    <details id="beta">
      <summary>Beta</summary>
      <p>Beta pitch</p>
    </details>
  </>
);

/**
 * starts the story as if the visitor had arrived on a fragment
 * @param fragment fragment of the address, with its `#`
 * @returns hook that moves the address before the story renders
 */
const arriveAt = (fragment: string) => (): void => {
  window.history.replaceState(null, '', fragment);
};

/** a project list that opens whichever disclosure the address or a link points at */
const meta = {
  title: 'App/Home/ProjectList',
  component: ProjectList,
  tags: ['autodocs'],
  args: { children: pitches },
  argTypes: {
    children: {
      control: false,
      description: 'server-rendered project disclosures with fragment ids',
    },
  },
  beforeEach: holdFragmentNavigation,
  render: (args) => (
    <>
      <nav aria-label="Fragments">
        <a href="#alpha">Go to Alpha</a>
        <a href="#beta">Go to Beta</a>
        <a href="#intro">Go to intro</a>
        <a href="#outside">Go to outside</a>
      </nav>
      <h2 id="intro">Intro</h2>
      <ProjectList {...args} />
      <details id="outside">
        <summary>Outside</summary>
        <p>Outside pitch</p>
      </details>
    </>
  ),
} satisfies Meta<typeof ProjectList>;

export default meta;

type Story = StoryObj<typeof meta>;

/** two closed project disclosures */
export const Default: Story = {};

/** arriving on a project's fragment opens that project only */
export const RevealsLinkedProject: Story = {
  tags: ['!dev', '!autodocs'],
  beforeEach: arriveAt('#beta'),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Beta pitch')).toBeVisible();
    await expect(canvas.getByText('Alpha pitch')).not.toBeVisible();
  },
};

/** following a link to a project opens it */
export const RevealsOnFragmentChange: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await clickLink(context, 'Go to Alpha');

    await waitFor(async () =>
      expect(context.canvas.getByText('Alpha pitch')).toBeVisible(),
    );
  },
};

/** following the link to the current fragment opens a project that was closed */
export const RevealsOnRevisit: Story = {
  tags: ['!dev', '!autodocs'],
  beforeEach: arriveAt('#alpha'),
  play: async (context) => {
    await toggleProject(context, 'Alpha');
    await expect(context.canvas.getByText('Alpha pitch')).not.toBeVisible();

    await clickLink(context, 'Go to Alpha');

    await expect(context.canvas.getByText('Alpha pitch')).toBeVisible();
  },
};

/** a modified click on the current fragment is left to the browser */
export const IgnoresModifiedClick: Story = {
  tags: ['!dev', '!autodocs'],
  beforeEach: arriveAt('#alpha'),
  play: async (context) => {
    await toggleProject(context, 'Alpha');

    await context.userEvent.keyboard('{Control>}');
    await clickLink(context, 'Go to Alpha');
    await context.userEvent.keyboard('{/Control}');

    await expect(context.canvas.getByText('Alpha pitch')).not.toBeVisible();
  },
};

/** a click that another handler already took is left alone */
export const IgnoresHandledClick: Story = {
  tags: ['!dev', '!autodocs'],
  beforeEach: arriveAt('#alpha'),
  play: async (context) => {
    await toggleProject(context, 'Alpha');
    context.canvas
      .getByRole('link', { name: 'Go to Alpha' })
      .addEventListener('click', (event) => event.preventDefault(), {
        once: true,
      });

    await clickLink(context, 'Go to Alpha');

    await expect(context.canvas.getByText('Alpha pitch')).not.toBeVisible();
  },
};

/** a fragment that names something other than a project opens nothing */
export const IgnoresFragmentsThatAreNotProjects: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await clickLink(context, 'Go to intro');

    await waitFor(async () => expect(window.location.hash).toBe('#intro'));
    await expect(context.canvas.getByText('Alpha pitch')).not.toBeVisible();
  },
};

/** a disclosure outside the list stays as the visitor left it */
export const LeavesDisclosuresOutsideTheList: Story = {
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    await clickLink(context, 'Go to outside');

    await waitFor(async () => expect(window.location.hash).toBe('#outside'));
    await expect(context.canvas.getByText('Outside pitch')).not.toBeVisible();
  },
};

/** clicks that are not on a link change nothing */
export const IgnoresClicksOutsideLinks: Story = {
  tags: ['!dev', '!autodocs'],
  beforeEach: arriveAt('#alpha'),
  play: async (context) => {
    await toggleProject(context, 'Alpha');

    await context.userEvent.click(
      context.canvas.getByRole('heading', { name: 'Intro' }),
    );
    document.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    await expect(context.canvas.getByText('Alpha pitch')).not.toBeVisible();
  },
};
