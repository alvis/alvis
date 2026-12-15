import { StrictMode } from 'react';

import { FlightFooter, FlightHeader } from '#components/FlightShell';

import type { FC, PropsWithChildren } from 'react';

export const Landing: FC<PropsWithChildren> = ({ children }) => (
  <StrictMode>
    <html data-scroll-behavior="smooth" data-theme="codex" lang="en">
      <body id="top">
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
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <FlightHeader />
        {children}
        <FlightFooter />
      </body>
    </html>
  </StrictMode>
);
