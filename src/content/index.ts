import { products } from './products';

export { products };
export type { ContentBlock, Essay } from './essays';
export type { EssaySection, RelatedEssay } from './navigation';
export { getAssetKey, getEssayThumbPath } from './assets';
export { essays } from './essays';
export {
  getEssayReadingStops,
  getRelatedEssays,
  getSectionAnchor,
  OPENING_ANCHOR,
  THEMES_ANCHOR,
} from './navigation';

export interface Project {
  slug: string;
  name: string;
  status: string;
  kind: string;
  summary: string;
  question: string;
  illustration?: string;
  details: string[];
  proof: Array<{ label: string; value: string }>;
  links: Array<{ href: string; label: string }>;
}

export const projects: [Project, ...Project[]] = [
  {
    slug: 'contexta',
    illustration: '/images/flight/on-the-context-harness.webp',
    name: products.contexta.name,
    status: 'Building',
    kind: 'Memory for AI',
    summary:
      'On Monday we agreed on a price. On Friday we changed it. When an AI teammate reads both sets of notes, I want it to know which price to quote, who changed it and why.',
    question: 'Which decision still stands?',
    details: [
      'Designing memory structures that separate facts, preferences, decisions, tasks, and unresolved assumptions.',
      'Exploring interfaces that let people see why an agent believes something before they let it act.',
      'Building toward agent workflows where context survives across meetings, documents, tools, and time.',
    ],
    proof: [
      {
        label: 'Who it’s for',
        value:
          'Teams whose customer decisions are scattered across meetings, documents and messages.',
      },
      {
        label: 'Where it stands',
        value:
          'I’m building a memory that lets a teammate check the source and see what changed.',
      },
      {
        label: 'What I’d like to try',
        value:
          'Follow one brief all the way to a decision and trace it back to the evidence.',
      },
    ],
    links: [
      { href: products.contexta.url, label: products.contexta.visit },
      {
        href: 'mailto:alvis@hilbert.space?subject=Contexta%20design%20partner',
        label: 'Try it with your team',
      },
    ],
  },
  {
    slug: 'amino-ai',
    illustration: '/images/flight/the-polite-agent.webp',
    name: products.amino.name,
    status: 'Exploring',
    kind: 'AI teammates',
    summary:
      'Imagine a customer asks for a refund. I’d like a teammate to check the policy and prepare the payment. If the amount is above the limit we agreed, I want the final click.',
    question: 'When should a teammate ask?',
    details: [
      'Mapping what a virtual employee must know before it can responsibly perform a role.',
      'Testing workflow primitives for delegation, review, escalation, and memory.',
      'Studying how teams can gain leverage without turning every craft into a queue of automated tasks.',
    ],
    proof: [
      {
        label: 'Who it’s for',
        value:
          'People who want to hand off a recurring task while keeping a say in the exceptions.',
      },
      {
        label: 'Where it stands',
        value:
          'I’m testing what a teammate should remember, when to pause and how to report back.',
      },
      {
        label: 'What I’d like to try',
        value:
          'Give a teammate a complete job and see where a person still has to step in.',
      },
    ],
    links: [
      { href: products.amino.url, label: products.amino.visit },
      {
        href: 'mailto:alvis@hilbert.space?subject=Amino.ai',
        label: 'Ask about Amino.ai',
      },
    ],
  },
  {
    slug: 'work-for-future',
    illustration: '/images/flight/context-layer-is-the-product.webp',
    name: products.future.name,
    status: 'Researching',
    kind: 'Career discovery',
    summary:
      'Suppose you want cleaner rivers. You might write software, organise volunteers or study water quality. I want you to be able to start with the river and work backwards to a job.',
    question: 'What if you chose the problem first?',
    details: [
      'Writing about the tension between automation and purpose.',
      'Collecting patterns for career systems that help people compound taste, skill, and agency.',
      'Looking for product shapes that make long-term contribution easier to see and coordinate.',
    ],
    proof: [
      {
        label: 'Who it’s for',
        value:
          'Anyone who knows what they care about but doesn’t know what job to search for.',
      },
      {
        label: 'Where it stands',
        value:
          'I’m studying how people choose work and how that choice changes as more tasks become automated.',
      },
      {
        label: 'What I’d like to try',
        value:
          'Help someone compare two real roles by the difference they could make in each.',
      },
    ],
    links: [
      { href: products.future.url, label: products.future.visit },
      {
        href: 'mailto:alvis@hilbert.space?subject=Work%20for%20Future',
        label: 'Collaborate',
      },
    ],
  },
  {
    slug: 'presetter',
    illustration:
      '/images/flight/presetter-v9-configuration-with-a-memory.webp',
    name: products.presetter.name,
    status: 'Shipped',
    kind: 'Open source',
    summary:
      'I kept copying the same settings from one TypeScript project to another. Six months later I could remember the exception, but rarely the reason. Presetter gives those shared decisions a home.',
    question: 'Why did we set it up that way?',
    details: [
      'Version 9 gives the preset ecosystem one public namespace and a stricter modern baseline.',
      'Runtime, Storybook, and monorepo presets turn repeated setup into explicit composition.',
      'Provenance-backed publishing and resumable releases treat the delivery system as part of the product.',
    ],
    proof: [
      {
        label: 'Who it’s for',
        value:
          'Teams that want to share TypeScript settings across repositories without copying them.',
      },
      {
        label: 'Where it stands',
        value:
          'Version 9 ships with a command-line tool, presets and a migration guide.',
      },
      {
        label: 'What I’d like to try',
        value:
          'Make it easy to review exactly which decisions an upgrade changes.',
      },
    ],
    links: [
      { href: products.presetter.url, label: products.presetter.visit },
      {
        href: 'https://github.com/alvis/presetter',
        label: 'Explore the repository',
      },
      {
        href: '/blog/presetter-v9-configuration-with-a-memory',
        label: 'Read the v9 field note',
      },
    ],
  },
  {
    slug: 'field-notes',
    illustration: '/images/flight/why-agent-demos-break-in-production.webp',
    name: 'Field Notes',
    status: 'Publishing',
    kind: 'Essays, diagrams, and prototypes',
    summary:
      'Writing is where I find the gaps in an idea. The Flight log is my public notebook of essays, diagrams and small experiments with code.',
    question: 'Can I explain it to someone else?',
    details: [
      'Short essays on agent reliability, context systems, and product taste.',
      'Visual diagrams for ideas that are easier to understand spatially than verbally.',
      'Small prototypes that test whether an idea changes how people think or work.',
    ],
    proof: [
      {
        label: 'Who it’s for',
        value:
          'People who like seeing the reasoning behind a piece of software.',
      },
      {
        label: 'Where it stands',
        value:
          'Essays on building AI teammates, designing tools and maintaining open source.',
      },
      {
        label: 'What I’d like to try',
        value:
          'Find more ways to let readers try an idea for themselves, like the paper plane experiment.',
      },
    ],
    links: [{ href: '/blog', label: 'Read essays' }],
  },
];

// The question opens the Now entry and doubles as the note beside the portrait.
export const currentQuestion =
  'How much should an AI teammate decide on its own?';

export const currentFocus = [
  {
    label: 'Building',
    body: 'In Contexta I’m following one decision from a meeting into a document and on to the task it changes. I want to be able to trace the whole journey backwards.',
    href: '/work#project-contexta',
    link: 'Inside Contexta',
  },
  {
    label: 'Testing',
    body: 'At Amino.ai I’m interested in the pause before an agent acts. A draft can wait. A payment might need approval. How does a teammate learn the difference?',
    href: '/work#project-amino-ai',
    link: 'Meet Amino',
  },
  {
    label: 'Writing',
    body: 'If a tool gives you an hour back, who gets to decide what fills it? That’s the question behind my notes on work and automation.',
    href: '/blog',
    link: 'Read the Flight log',
  },
  {
    label: 'Learning',
    body: 'I keep coming back to complexity science and the design of teams. I’m curious about how a small change in the way two people work together scales across a company.',
    href: '/#random',
    link: 'Visit Random Studio',
  },
];
