import agentLoop from '../agent-loop.webp';

import type { Essay } from '../essays';

export const thePoliteAgent: Essay = {
  slug: 'the-polite-agent',
  title: 'The Polite Agent',
  date: 'Apr 02, 2026',
  category: 'Agents',
  summary:
    'The best agents feel like collaborators, not servants. A note on tone, refusal, and the texture of usefulness.',
  topic: 'AI',
  image: '/images/flight/the-polite-agent.webp',
  imageAlt:
    'A note pinned to a locked gate points to a sunlit entrance next door.',
  readingTime: '12 min',
  tags: ['Agents', 'Tone', 'Refusal'],
  body: [
    {
      kind: 'paragraph',
      text: 'There is a quiet test I have started applying to agents, almost without meaning to. After a few minutes of working with one, I ask myself whether I feel as though I have been collaborating with something, or whether I have been managing it. The two feel different in the body before they feel different in the analysis. A collaborator leaves the room slightly easier than they entered it. A servant leaves you tired in a way you cannot quite account for.',
    },
    {
      kind: 'paragraph',
      text: 'The difference, I think, is mostly tone. Not the surface tone — most products have long since learned to be polite in the shallow sense, the sense that involves please and thank you and an apology when something fails. I mean tone in the older sense: the posture an instrument takes toward the work. Lucy Suchman, writing about machines that try to act in human situations, pointed out that the trouble is rarely intelligence. It is that the machine has no sense of the situation it is acting inside. The polite agent is the one that behaves as if the situation is real.',
    },
    {
      kind: 'paragraph',
      text: 'Part of that is refusal, and refusal is harder than it looks. The unhelpful agent refuses by reflex; the obsequious one refuses nothing, which is its own form of unhelpfulness, because it forces the user to do the refusing on its behalf. A well-mannered refusal has a shape: it acknowledges what was asked, names the reason it will not do the thing, and offers a smaller thing it can do instead. It is the difference between a door that is locked and a door that is locked with a note on it. The note is the entire interface.',
    },
    {
      kind: 'paragraph',
      text: 'I have started to think of tone as the texture of usefulness. A useful agent that grates is, over a week, less useful than a slightly less capable one that fits into the rhythm of the work. People will route around the abrasive collaborator, even if the abrasive collaborator is technically better. We are not, most of us, looking for the most capable possible assistant. We are looking for the one we can work next to without holding our breath.',
    },
    {
      kind: 'figure',
      src: agentLoop,
      alt: 'Five blue dots connected by fine lines, with three forming a loop.',
      caption: 'A collaborator is the loop running with care.',
    },
    {
      kind: 'paragraph',
      text: 'The hardest tonal move, I suspect, is the agent that knows when to be quiet. Most assistants speak when spoken to and then keep speaking; the best ones learn that a great deal of collaboration is silence that does not need to be filled. A draft left on the desk. A question asked once and not repeated. An action half-prepared, awaiting a yes. The work of the polite agent is to make the next move easy for the human, not to perform competence in the moment.',
    },
    {
      kind: 'paragraph',
      text: 'None of this is solved by a better model. It is solved by deciding, deliberately and in advance, what kind of company you are building. Tone is downstream of values; refusal is downstream of conviction; the texture of usefulness is downstream of having spent time, on purpose, thinking about what it feels like to be on the other side of the thing you have made. The polite agent is not a feature. It is a stance the system takes, encoded somewhere small, that the user will feel long before they can name.',
    },
  ],
};
