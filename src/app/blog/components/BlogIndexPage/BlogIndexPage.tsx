import { essays } from '#content';

import { BlogShell } from '../BlogShell';
import { FlightLog } from '../FlightLog';

import type { FC } from 'react';

/**
 * the Flight log index page body, shared by `/blog` and its `/thinking` alias
 * @returns the main landmark holding the index
 */
export const BlogIndexPage: FC = () => (
  <BlogShell>
    <FlightLog essays={essays} />
  </BlogShell>
);
