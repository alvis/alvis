import { FlightFooter } from './components/FlightFooter';
import { FlightHeader } from './components/FlightHeader';

import type { FC, PropsWithChildren } from 'react';

export type LandingProps = PropsWithChildren;

export const Landing: FC<LandingProps> = ({ children }) => (
  <>
    <a className="skip-link" href="#main-content">
      Skip to content
    </a>
    <FlightHeader />
    {children}
    <FlightFooter />
  </>
);
