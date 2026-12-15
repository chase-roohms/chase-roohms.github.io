import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import RssButton from '../components/RssButton';
import { getAllBlogPosts, getAllBlogPostsSync, type BlogPost } from '../utils/blogLoader';
import BlogPostCard from '../components/BlogPostCard';
import { ContentFilters, FilterSummary } from '../components/ContentFilters';
import { useContentFilter } from '../hooks/useContentFilter';
import { getPageTitle } from '../utils/pageTitle';
import { groupPostsBySeries, type SeriesGroup } from '../utils/blogSeries';
import FeaturedPost from '../components/FeaturedPost';
import { formatDateShort } from '../utils/dateFormatter';

function SeriesPostRow({ post, part, isLatest }: { post: BlogPost; part?: number; isLatest: boolean }) {
  return (
    <Link
      to={`/blog/${post.slug}/`}
      className="group -mx-[12px] flex gap-x-3 rounded-lg px-[12px] py-3 transition-colors hover:bg-gray-800/60"
    >
      {part !== undefined && (
        <span className="w-6 shrink-0 font-mono text-sm leading-7 tabular-nums text-primary-400">
          {String(part).padStart(2, '0')}
        </span>
      )}
      <span className="min-w-0 flex-1 sm:flex sm:items-baseline sm:justify-between sm:gap-6">
        <span className="min-w-0">
          <span className="block text-lg font-semibold leading-7 tracking-tight text-gray-100 transition-colors group-hover:text-primary-400">
            {post.title}
          </span>
          <span className="mt-1 hidden text-[0.9375rem] text-gray-400 sm:block">{post.description}</span>
        </span>
        <span className="mt-1 block whitespace-nowrap text-[0.8125rem] tabular-nums text-gray-400 sm:mt-0">
          {isLatest ? <span className="font-semibold text-primary-400">New</span> : formatDateShort(post.date)}
        </span>
      </span>
    </Link>
  );
}

function PostSeries({ group, latestSlug }: { group: SeriesGroup; latestSlug?: string }) {
  const { series, posts: seriesPosts } = group;
  const List = series.numbered ? 'ol' : 'ul';
  return (
    <section
      id={`series-${series.id}`}
      tabIndex={-1}
      aria-labelledby={`series-${series.id}-title`}
      className="blog-series"
    >
      <div>
        <h2 id={`series-${series.id}-title`} className="section-heading">
          {series.name}
        </h2>
        <p className="mt-3 leading-relaxed text-gray-400">{series.description}</p>
        <p className="eyebrow mt-3">
          {seriesPosts.length} {seriesPosts.length === 1 ? 'post' : 'posts'}
        </p>
      </div>
      <List>
        {seriesPosts.map((post, i) => (
          <li key={post.slug}>
            <SeriesPostRow
              post={post}
              part={series.numbered ? i + 1 : undefined}
              isLatest={post.slug === latestSlug}
            />
          </li>
        ))}
      </List>
    </section>
  );
}

export default function Blog() {
  const [posts, setPosts] = useState<BlogPost[]>(() => getAllBlogPostsSync());
  const filters = useContentFilter(posts);
  const { filteredItems: filteredPosts, isFiltering } = filters;

  useEffect(() => {
    getAllBlogPosts().then(loadedPosts => {
      setPosts(loadedPosts);
    });
  }, []);

  const latestPost = posts[0];
  const seriesGroups = useMemo(() => groupPostsBySeries(posts), [posts]);

  return (
    <>
      <Helmet>
        <title>{getPageTitle('Blog')}</title>
        <meta name="description" content="Technical articles, tutorials, and thoughts on DevOps, automation, and software development by Chase Roohms." />
        <meta name="author" content="Chase Roohms" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://chaseroohms.com/blog/" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:site_name" content="Chase Roohms" />
        <meta property="og:title" content="Blog - Chase Roohms" />
        <meta property="og:description" content="Technical articles, tutorials, and thoughts on DevOps, automation, and software development by Chase Roohms." />
        <meta property="og:image" content="https://chaseroohms.com/social-preview.webp" />
        <meta property="og:image:type" content="image/webp" />
        <meta property="og:image:alt" content="Chase Roohms - Software Engineer Portfolio" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Blog - Chase Roohms" />
        <meta name="twitter:description" content="Technical articles, tutorials, and thoughts on DevOps, automation, and software development by Chase Roohms." />
        <meta name="twitter:image" content="https://chaseroohms.com/social-preview.webp" />
        <link rel="canonical" href="https://chaseroohms.com/blog/" />
        <link rel="alternate" type="application/rss+xml" title="Chase Roohms - Blog RSS Feed" href="https://chaseroohms.com/blog-rss.xml" />
      </Helmet>
      <div className="section-container page-body">
        <div className="listing-header">
          <div className="flex items-center justify-between gap-5">
            <h1 className="page-title">Blog</h1>
            <RssButton />
          </div>
          <ContentFilters filters={filters} itemType="post" />
        </div>
        <FilterSummary filters={filters} itemType="post" />
        {latestPost && !isFiltering && (
          <div className="py-10 lg:py-12">
            <FeaturedPost post={latestPost} wide />
          </div>
        )}

        {isFiltering ? (
          <div className="results-grid mt-8">
            <h2 className="sr-only">Filtered posts</h2>
            {filteredPosts.map(post => (
              <BlogPostCard key={post.slug} post={post} onTopicClick={filters.filterFromCard} />
            ))}
          </div>
        ) : (
          <div className="border-b border-gray-800">
            {seriesGroups.map(group => (
              <PostSeries key={group.series.id} group={group} latestSlug={latestPost?.slug} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
