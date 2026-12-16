import '@fortawesome/fontawesome-svg-core/styles.css';

import '../styles/globals.css';
import '../styles/flight.css';

import { StrictMode } from 'react';

import { Landing } from '#layouts/Landing';

import type { Metadata } from 'next';
import type { FC, PropsWithChildren } from 'react';

export const metadata: Metadata = {
  metadataBase: new URL('https://alvis.im'),
  title: 'Alvis Tang — Founder, writer and maker of paper planes',
  description:
    'I’m Alvis, a founder building AI teammates at Amino.ai. I write about software, people and what we do with the time we save.',
  keywords: [
    'AI agents',
    'context engineering',
    'future of work',
    'Alvis Tang',
  ],
  authors: [{ name: 'Alvis Tang', url: 'https://alvis.im' }],
  creator: 'Alvis HT Tang',
  icons: {
    icon: '/images/icons/favicon.png',
  },
  openGraph: {
    title: 'Alvis Tang — Founder, writer and maker of paper planes',
    description:
      'Notes from building Amino.ai, Contexta, Work for Future and Presetter, and finding patterns in chance.',
    type: 'website',
    url: '/',
  },
};

const RootLayout: FC<PropsWithChildren> = ({ children }) => (
  <StrictMode>
    <html data-scroll-behavior="smooth" data-theme="codex" lang="en">
      <head>
        <link
          as="font"
          crossOrigin="anonymous"
          href="/fonts/flight/dmsans.woff2"
          rel="preload"
          type="font/woff2"
        />
        <link
          as="font"
          crossOrigin="anonymous"
          href="/fonts/flight/inter.woff2"
          rel="preload"
          type="font/woff2"
        />
      </head>
      <body id="top">
        <Landing>{children}</Landing>
      </body>
    </html>
  </StrictMode>
);

export default RootLayout;
