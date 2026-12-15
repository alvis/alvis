import { BlogArticlePage } from '../components/BlogArticlePage';

import type { EssayRouteProps } from '../blog.metadata';

export {
  getEssayParams as generateStaticParams,
  getRouteMetadata as generateMetadata,
} from '../blog.metadata';

/**
 * Forward the route to its server-rendered article.
 * @param props asynchronous route inputs
 * @param props.params URL slug from Next
 * @returns the matching published essay
 */
export default async function BlogEssayPage({
  params,
}: EssayRouteProps): Promise<React.JSX.Element> {
  return <BlogArticlePage slug={(await params).slug} />;
}
