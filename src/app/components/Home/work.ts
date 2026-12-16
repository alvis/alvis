import { products } from '#content';

export const work = [
  {
    id: 'amino',
    ...products.amino,
    action: 'Delegate a whole job',
    pitch: 'AI teammates with spending limits and a record of each job.',
    question: 'When should an AI stop and ask you?',
    story:
      'Give an AI teammate a job and decide what it can do on its own. For a refund, that might mean checking the policy, preparing the payment and waiting for your approval. You get a record of what happened.',
  },
  {
    id: 'contexta',
    ...products.contexta,
    action: 'Keep AI up to date',
    pitch: 'A memory for AI that shows what changed and where it came from.',
    question: 'How do you remember why a decision changed?',
    story:
      'Two documents give different answers. Which one was true on Friday? Contexta gives AI a memory you can check, with sources and a history of changes.',
  },
  {
    id: 'future',
    ...products.future,
    action: 'Find work by cause',
    pitch: 'A job search that starts with a cause you care about.',
    question: 'What if you chose a problem before a job title?',
    story:
      'Say you care about clean water. Start there and discover organisations working on it, then find a role where the skills you already have could help.',
  },
  {
    id: 'presetter',
    ...products.presetter,
    action: 'Share one setup',
    pitch: 'Shared settings for building and testing TypeScript projects.',
    question: 'Why do we keep fixing the same thing?',
    story:
      'I got tired of copying the same settings between projects. Presetter lets a team agree on how to build, check and test its TypeScript code once, then share those decisions across projects.',
  },
];
