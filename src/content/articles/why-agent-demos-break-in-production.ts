import type { Essay } from '../essays';

export const whyAgentDemosBreakInProduction: Essay = {
  slug: 'why-agent-demos-break-in-production',
  title: 'Why Agent Demos Break in Production',
  date: 'May 02, 2025',
  category: 'Agents',
  summary:
    'Agent demos are optimized for spectacle. Production agents need memory boundaries, verifiable action, recovery paths, and a clear theory of when not to act.',
  topic: 'AI',
  image: '/images/flight/why-agent-demos-break-in-production.webp',
  imageAlt:
    'A flyer holds a paper plane at the runway as others meet driving rain.',
  readingTime: '8 min',
  tags: ['Agents', 'Reliability', 'Provenance'],
  body: [
    {
      kind: 'paragraph',
      text: 'The demo version of an agent is a magic trick: clean context, friendly tools, no legacy mess, and a user who knows exactly what to ask. Production is different. Production is a thousand small exceptions wearing a familiar interface.',
    },
    {
      kind: 'paragraph',
      text: 'Agents break when they are allowed to act without understanding the shape of responsibility around the action. Sending an email is not hard. Knowing whether this email should be sent, what prior conversation it depends on, what promise it implies, and how to recover if the premise is wrong is the real system.',
    },
    {
      kind: 'paragraph',
      text: 'A reliable agent needs at least four layers. It needs memory that distinguishes durable facts from temporary notes. It needs tools with explicit permissions and typed failure modes. It needs guardrails that are not just refusal policies but operational constraints. And it needs feedback loops from the real world so it can notice when its model of the work is drifting.',
    },
    {
      kind: 'paragraph',
      text: 'The most important design choice is often restraint. A useful agent should know when to draft instead of send, ask instead of infer, summarize instead of decide, and stop instead of continuing a flawed chain of action. Autonomy without calibrated hesitation is just a faster way to create cleanup work.',
    },
    {
      kind: 'paragraph',
      text: 'This is why provenance matters. People need to inspect the path from evidence to recommendation to action. They need to see which source was used, which assumption was made, and which human decision closed the loop. Without that, trust becomes a mood instead of a property of the system.',
    },
    {
      kind: 'paragraph',
      text: 'I am interested in agents that make production work feel calmer: systems that remember what matters, act when it matters, and can prove why it mattered afterwards.',
    },
  ],
};
