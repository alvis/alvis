import type { Essay } from '../essays';

export const designingToolsThatDisappearIntoTheWork: Essay = {
  slug: 'designing-tools-that-disappear-into-the-work',
  title: 'Designing Tools That Disappear Into the Work',
  date: 'Apr 16, 2025',
  category: 'Product',
  summary:
    'The best tools reduce friction, preserve human taste, and make the work itself more visible than the interface around it.',
  topic: 'Design',
  image: '/images/flight/designing-tools-that-disappear-into-the-work.webp',
  imageAlt:
    'In the shade of a wide roof, a designer draws at a desk overlooking the water.',
  readingTime: '6 min',
  tags: ['Design', 'Craft', 'Tools', 'Context'],
  body: [
    {
      kind: 'paragraph',
      text: 'A tool disappears when it stops asking to be admired. It becomes part of the rhythm of the work: a pencil, a notebook margin, a command palette, a shared phrase that compresses a complicated decision into something a team can move with. The measure of the tool is not how clever it looks at rest. It is how much of the real work becomes visible when you pick it up.',
    },
    {
      kind: 'paragraph',
      text: 'Many AI interfaces do the opposite. They pull attention toward the system. They make the user manage prompts, inspect verbose traces, retry brittle outputs, and perform confidence they do not feel. The interface becomes another job. The work the person actually came to do recedes behind the choreography of operating the assistant.',
    },
    {
      kind: 'paragraph',
      text: 'A disappearing tool does not mean an invisible one. It means the surface is honest about where it belongs. It reveals state when state matters. It shows provenance when trust is needed. It gives the user a handle when judgment is required. Then it gets out of the way. The hard part is calibrating that rhythm so the system speaks at the right volume, and stays quiet the rest of the time.',
    },
    {
      kind: 'paragraph',
      text: 'The design challenge is to protect human agency while increasing leverage. That means building workflows where AI can prepare, compare, remember, and execute, but where the person still feels authorship over the direction. The system should make someone more themselves at higher resolution, not flatten their voice into a generic competence that any team could have produced. Leverage without authorship is just borrowed taste, and borrowed taste does not survive contact with a hard decision.',
    },
    {
      kind: 'paragraph',
      text: 'This is part of what I am trying to build with Contexta. The aspiration is not a chat surface that performs intelligence. It is a quiet substrate that holds the context of a real working life — decisions, drafts, half-formed assumptions, people, promises — and offers them back at the moment they are needed. The interface should feel less like a product and more like a well-kept studio: things arrive when you reach for them, the tools have a place, and yesterday is still legible when you walk back in. The output of that kind of system is not a flood of suggestions. It is a faster path from intention to a result the person can actually defend.',
    },
    {
      kind: 'paragraph',
      text: 'A disappearing tool also has to be honest about failure. When the underlying model is unsure, the surface should say so without theatre. When an action depends on a brittle inference, it should defer to the human instead of inventing certainty. Calmness is not the absence of friction; it is friction placed at the moments where attention actually protects the work. The interfaces I trust are the ones that resist when they should, and disappear when they should, and never confuse the two.',
    },
    {
      kind: 'paragraph',
      text: 'I keep returning to architecture as a metaphor. A good building does not disappear because it is absent. It disappears because it supports life without constantly explaining itself. The light is good. The acoustics are quiet. The doors open the way you expected. The best software for future work should have that same confidence: present, considered, almost unnoticed, and exactly there when the work begins.',
    },
  ],
};
