import { expect, userEvent, within } from 'storybook/test';

import { projects } from '#content';

import { ProjectTabs } from './ProjectTabs';

import type { Meta, StoryObj } from '@storybook/react-vite';

// type Story is co-located with the meta below per Storybook idiom; the
// meta object is the canonical anchor and `StoryObj<typeof meta>` derives
// from it, so the type alias lives next to its source of truth.

const meta = {
  title: 'Filters/ProjectTabs/Interaction',
  component: ProjectTabs,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ProjectTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * Clicking a project tab in the index navigates the in-page anchor
 * to the corresponding detail article. This verifies the selector nav
 * exposes accessible links and that each renders an article with the
 * matching slug-derived id.
 */
export const FiltersByTab: Story = {
  args: { projects },
  render: (args) => (
    <div className="bg-(--color-paper) p-10">
      <ProjectTabs {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const target = projects[1]!;
    const selector = canvas.getByRole('navigation', {
      name: 'Project selector',
    });

    await expect(selector).toBeInTheDocument();

    const tab = within(selector).getByRole('link', {
      name: new RegExp(target.name),
    });
    await expect(tab).toHaveAttribute('href', `#project-${target.slug}`);

    // Keep native fragment navigation from unloading the browser test frame.
    // Resolve the clicked link against the actual rendered article below.
    tab.addEventListener('click', (event) => event.preventDefault(), {
      once: true,
    });
    await userEvent.click(tab);

    const article = canvasElement.querySelector<HTMLElement>(
      tab.getAttribute('href') ?? '',
    );
    await expect(article).not.toBeNull();
    const notes = within(article!);
    const toggle = notes.getByText(/project notes/i);
    await expect(notes.getAllByRole('definition')[0]).not.toBeVisible();
    await userEvent.click(toggle);
    await expect(notes.getAllByRole('definition')[0]).toBeVisible();
    await userEvent.click(toggle);
    await expect(notes.getAllByRole('definition')[0]).not.toBeVisible();
    for (const project of projects) {
      for (const { href, label } of project.links) {
        await expect(canvas.getByRole('link', { name: label })).toHaveAttribute(
          'href',
          href,
        );
      }
    }
    await expect(article?.tagName.toLowerCase()).toBe('article');
  },
};
