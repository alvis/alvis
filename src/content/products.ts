/** Shared public identities. The short homepage pitch and long work brief serve different readers. */
export const products = {
  amino: { name: 'Amino.ai', url: 'https://amino.ai/', visit: 'Meet Amino' },
  contexta: {
    name: 'Contexta',
    url: 'https://contexta.ai/',
    visit: 'Explore Contexta',
  },
  future: {
    name: 'Work for Future',
    url: 'https://workforfuture.io/',
    visit: 'Find a cause',
  },
  presetter: {
    name: 'Presetter',
    url: 'https://presetter.dev/',
    visit: 'Try Presetter',
  },
} as const;
