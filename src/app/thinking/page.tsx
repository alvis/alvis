import { getIndexMetadata } from '../blog/blog.metadata';
import { BlogIndexPage } from '../blog/components/BlogIndexPage';

import type { Metadata } from 'next';
import type { FC } from 'react';

// the canonical URL points at `/blog`; this route keeps old links working
export const metadata: Metadata = getIndexMetadata();

/** `/thinking` alias of the Flight log index */
export default (function ThinkingPage() {
  return <BlogIndexPage />;
} satisfies FC);
