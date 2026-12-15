import { useState, useEffect, useMemo, useRef, isValidElement, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FiArrowLeft, FiArrowRight, FiCheck, FiClock, FiCopy, FiEye } from 'react-icons/fi';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import { toJsxRuntime } from 'hast-util-to-jsx-runtime';
import type { Root } from 'hast';
import type { Components } from 'react-markdown';
import 'highlight.js/styles/github-dark.css';
import { getRelatedPostsSync, getAllBlogPostsSync, type BlogPost as Post } from '../utils/blogLoader';
import { fetchBlogViews } from '../utils/blogStats';
import { getSeriesNeighbors } from '../utils/blogSeries';
import { formatDate } from '../utils/dateFormatter';
import { getPageTitle } from '../utils/pageTitle';
import { socialPreviewTags, socialPreviewUrl } from '../utils/socialPreview';
import BlogPostCard from '../components/BlogPostCard';
import ShareButtons from '../components/ShareButtons';
import ArticleImage from '../components/ArticleImage';
import ArticleOutline, { type ArticleSection } from '../components/ArticleOutline';
import { useCopy } from '../hooks/useCopy';

function CodeBlock({ children }: { children?: ReactNode }) {
  const pre = useRef<HTMLPreElement>(null);
  const { status, copy } = useCopy();
  const language = isValidElement<{ className?: string }>(children)
    ? children.props.className?.match(/language-(\S+)/)?.[1]
    : undefined;

  return (
    <div className="not-prose surface my-7 overflow-hidden rounded-xl">
      <div className="flex items-center justify-between gap-3 border-b border-gray-800 px-4">
        <span className="eyebrow">{language ?? 'Code'}</span>
        <button type="button" onClick={() => copy(pre.current?.textContent ?? '')}
          className="text-link shrink-0" aria-label="Copy code">
          {status === 'copied' ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
          <span aria-live="polite">{status === 'copied' ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      {status === 'error' && <p role="alert" className="px-4 pt-4 text-sm">Select the code to copy it manually.</p>}
      <pre
        ref={pre}
        tabIndex={0}
        className="overflow-x-auto text-sm leading-relaxed focus-visible:-outline-offset-2"
        onKeyDown={event => {
          // WebKit doesn't scroll a focused pre with the arrow keys.
          if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          const block = event.currentTarget;
          if (block.scrollWidth <= block.clientWidth) return;
          event.preventDefault();
          block.scrollBy(event.key === 'ArrowRight' ? 48 : -48, 0);
        }}
      >
        {children}
      </pre>
    </div>
  );
}

// Lazy figures can use their actual layout width. Eager covers need a size
// the preload scanner can resolve before layout.
const articleSizes = '(max-width: 54.5rem) 88vw, 48rem';

const markdownComponents: Components = {
  pre: CodeBlock,
  img({ node, alt, loading = 'lazy', ...props }) {
    const sizes = loading === 'lazy' ? `auto, ${articleSizes}` : articleSizes;
    const image = { alt: alt ?? '', loading, sizes: props.srcSet ? sizes : undefined, ...props };
    if (node?.properties['data-expandable'] !== undefined) return <ArticleImage {...image} />;
    return <img {...image} />;
  },
  a({ node: _node, href, children, ...props }) {
    const external = typeof href === 'string' && /^https?:\/\//i.test(href);
    return external ? (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>
    ) : (
      <a href={href} {...props}>{children}</a>
    );
  },
};

export interface ArticleBody {
  tree: Root;
  sections: ArticleSection[];
  hasEmbeddedCover: boolean;
}

function PostViews({ slug }: { slug: string }) {
  const [views, setViews] = useState<number>();
  useEffect(() => {
    fetchBlogViews(slug).then(setViews);
  }, [slug]);

  if (!views) return null;
  return (
    <span className="inline-flex items-center gap-1.5" title="Views, updated every 6 hours">
      <FiEye aria-hidden="true" /> {views.toLocaleString()} views
    </span>
  );
}

export default function BlogPost({ post, body }: { post: Post; body: ArticleBody }) {
  const { slug } = post;
  const seriesInfo = useMemo(() => getSeriesNeighbors(getAllBlogPostsSync(), slug), [slug]);
  const relatedPosts = useMemo(() => {
    // Skip posts already linked by the series prev/next navigation
    const linked = new Set([seriesInfo?.prev?.slug, seriesInfo?.next?.slug]);
    return getRelatedPostsSync(slug, 5).filter(p => !linked.has(p.slug)).slice(0, 2);
  }, [slug, seriesInfo]);

  // Social/structured-data image URLs must be absolute, while post frontmatter may use root-relative paths.
  const absoluteImage = post.image
    ? new URL(post.image, 'https://chaseroohms.com').href
    : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": post.title,
    "description": post.description,
    "image": absoluteImage ?? socialPreviewUrl,
    "datePublished": post.date,
    "dateModified": post.date,
    "author": {
      "@type": "Person",
      "name": post.author || "Chase Roohms",
      "url": "https://chaseroohms.com"
    },
    "publisher": {
      "@type": "Person",
      "name": "Chase Roohms",
      "url": "https://chaseroohms.com"
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `https://chaseroohms.com/blog/${post.slug}/`
    },
    "keywords": post.topics.join(", ")
  };

  return (
    <>
      <Helmet>
        <title>{getPageTitle(post.title)}</title>
        <meta name="description" content={post.description} />
        <meta name="author" content={post.author || 'Chase Roohms'} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.description} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={`https://chaseroohms.com/blog/${post.slug}/`} />
        <meta property="og:site_name" content="Chase Roohms" />
        {absoluteImage ? <meta property="og:image" content={absoluteImage} /> : socialPreviewTags}
        {post.image && <meta property="og:image:width" content={String(post.imageWidth ?? 1920)} />}
        {post.image && <meta property="og:image:height" content={String(post.imageHeight ?? 716)} />}
        <meta property="article:published_time" content={post.date} />
        <meta property="article:author" content={post.author || 'Chase Roohms'} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={post.title} />
        <meta name="twitter:description" content={post.description} />
        {absoluteImage && <meta name="twitter:image" content={absoluteImage} />}
        <link rel="canonical" href={`https://chaseroohms.com/blog/${post.slug}/`} />
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      </Helmet>
      <div className="section-container page-body article-page">
        <article>
          <header className="mb-9">
            <div className="article-actions mb-4 flex items-center justify-between gap-4">
              <Link className="text-link back-link text-gray-400" to={seriesInfo ? `/blog/#series-${seriesInfo.series.id}` : '/blog/'}>
                <FiArrowLeft aria-hidden="true" />
                {seriesInfo?.series.name ?? 'All posts'}
                {seriesInfo?.series.numbered && ` · Part ${seriesInfo.part} of ${seriesInfo.total}`}
              </Link>
              <ShareButtons
                url={`https://chaseroohms.com/blog/${post.slug}/`}
                title={post.title}
                description={post.description}
              />
            </div>
            <h1 id="introduction" tabIndex={-1} className="text-[clamp(2.25rem,5vw,4rem)] font-[650] leading-[1.06] tracking-[-.035em]">
              {post.title}
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-gray-400">
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              {post.readingTime && (
                <span className="inline-flex items-center gap-1.5">
                  <FiClock aria-hidden="true" /> {post.readingTime} min read
                </span>
              )}
              <PostViews slug={slug} />
            </div>
            <p className="my-6 text-xl leading-relaxed tracking-[-.02em] text-gray-300 sm:text-[1.375rem]">{post.description}</p>
            <div className="flex flex-wrap items-center gap-2 border-b border-gray-800 pb-5">
              {post.topics.map(topic => (
                <Link key={topic} to={`/blog/?topic=${encodeURIComponent(topic)}`} className="topic"
                  aria-label={`Filter blog posts by ${topic}`}>
                  {topic}
                </Link>
              ))}
            </div>
          </header>

          {body.sections.length > 1 && <ArticleOutline sections={body.sections} />}
          <div className="article-content">
            {post.image && !body.hasEmbeddedCover && (
              <img
                src={post.image} srcSet={post.imageSrcSet} sizes={post.imageSrcSet && articleSizes}
                alt="" fetchPriority="high" className="mb-9 aspect-[2.25] w-full rounded-xl object-cover"
              />
            )}
            <div className="prose max-w-none text-[1.0625rem] leading-[1.78] [overflow-wrap:anywhere] dark:prose-invert sm:prose-lg
              prose-headings:font-semibold prose-headings:tracking-[-.03em] prose-headings:text-gray-100
              prose-p:text-gray-200 prose-strong:text-gray-100
              prose-a:text-ivory prose-a:underline prose-a:decoration-accent/80 prose-a:underline-offset-4 hover:prose-a:text-primary-400
              prose-code:rounded prose-code:bg-gray-800/60 prose-code:px-1.5 prose-code:py-0.5 prose-code:font-normal prose-code:text-gray-200
              prose-li:text-gray-200 prose-blockquote:border-accent prose-blockquote:font-normal
              prose-img:mx-auto prose-img:h-auto prose-img:rounded-xl
              prose-figcaption:mt-2 prose-figcaption:text-center prose-figcaption:text-sm prose-figcaption:text-gray-400">
              {toJsxRuntime(body.tree, { Fragment, jsx, jsxs, components: markdownComponents, passNode: true })}
            </div>
          </div>
        </article>

        {/* Series navigation */}
        {seriesInfo && (seriesInfo.prev || seriesInfo.next) && (
          <nav aria-label={`${seriesInfo.series.name} series`} className="mt-16 pt-8 border-t border-gray-800">
            <p className="eyebrow mb-4">
              More in {seriesInfo.series.name}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {seriesInfo.prev ? (
                <Link to={`/blog/${seriesInfo.prev.slug}/`} className="group surface rounded-xl p-5 transition-colors hover:border-gray-600">
                  <span className="flex items-center gap-2 text-xs text-gray-500"><FiArrowLeft /> {seriesInfo.series.numbered ? `Part ${seriesInfo.part - 1}` : 'Previous'}</span>
                  <span className="mt-2 block font-semibold text-gray-100 group-hover:text-primary-400">{seriesInfo.prev.title}</span>
                </Link>
              ) : <span className="hidden sm:block" />}
              {seriesInfo.next && (
                <Link to={`/blog/${seriesInfo.next.slug}/`} className="group surface rounded-xl p-5 text-right transition-colors hover:border-gray-600">
                  <span className="flex items-center justify-end gap-2 text-xs text-gray-500">{seriesInfo.series.numbered ? `Part ${seriesInfo.part + 1}` : 'Next'} <FiArrowRight /></span>
                  <span className="mt-2 block font-semibold text-gray-100 group-hover:text-primary-400">{seriesInfo.next.title}</span>
                </Link>
              )}
            </div>
          </nav>
        )}

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <div className="mt-16 pt-8 border-t border-gray-800">
            <h2 className="section-heading mb-6">Related posts</h2>
            <div className="grid gap-8 sm:grid-cols-2">
              {relatedPosts.map(relatedPost => (
                <BlogPostCard
                  key={relatedPost.slug}
                  post={relatedPost}
                />
              ))}
            </div>
          </div>
        )}

        {/* Back to blog */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <Link 
            to="/blog/" 
            className="btn-secondary back-link"
          >
            <FiArrowLeft /> Back to blog
          </Link>
        </div>
      </div>
    </>
  );
}
