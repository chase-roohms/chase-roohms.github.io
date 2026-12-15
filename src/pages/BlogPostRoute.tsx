import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FiArrowLeft } from 'react-icons/fi';
import { postSummaries } from '../utils/blogLoader';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { getPageTitle } from '../utils/pageTitle';
import type { ArticleBody } from './BlogPost';

const bodies = import.meta.glob<ArticleBody>('../content/blog/*.md', {
  query: '?blog=body',
  import: 'default',
});

// Match by source path because a post's public slug can differ from its filename.
// Start both requests together and keep the other articles out of this visit.
const articles = new Map(Object.entries(postSummaries).map(([path, post]) => {
  const Article = lazyWithRetry(async () => {
    const [{ default: BlogPost }, body] = await Promise.all([import('./BlogPost'), bodies[path]()]);
    return { default: () => <BlogPost post={post} body={body} /> };
  });
  return [post.slug, <Article key={post.slug} />];
}));

export default function BlogPostRoute() {
  const { slug } = useParams();
  const article = slug && articles.get(slug);
  if (article) return article;

  return (
    <div className="section-container page-body flex min-h-[65vh] flex-col items-center justify-center text-center">
      <Helmet>
        <title>{getPageTitle('Post Not Found')}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <h1 className="page-title">Post Not Found</h1>
      <p className="my-6 text-lg text-gray-300">This article may have moved or the link may be incorrect.</p>
      <Link to="/blog/" className="btn-primary back-link">
        <FiArrowLeft aria-hidden="true" /> Back to blog
      </Link>
    </div>
  );
}
