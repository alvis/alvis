import { getIndexMetadata } from './blog.metadata';
import { BlogIndexPage } from './components/BlogIndexPage';

import type { Metadata } from 'next';
import type { FC } from 'react';

export const metadata: Metadata = getIndexMetadata();

/** Flight log index: every essay, newest first, filtered by topic */
export default (function BlogPage() {
  return <BlogIndexPage />;
} satisfies FC);
