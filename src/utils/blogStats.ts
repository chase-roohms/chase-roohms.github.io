import { createStatsLoader } from './stats';

export interface BlogStats {
  views?: number;
}

const loadBlog = createStatsLoader<{
  blog_posts?: Record<string, { page_views: number }>;
}>('google-analytics-stats.json');

export async function fetchBlogViews(slug: string): Promise<number | undefined> {
  const views = (await loadBlog())?.blog_posts?.[`/blog/${slug}/`]?.page_views;
  return typeof views === 'number' ? views : undefined;
}

export async function fetchAllBlogViews(): Promise<Map<string, number>> {
  const views = new Map<string, number>();
  const posts = (await loadBlog())?.blog_posts;
  for (const [path, data] of Object.entries(posts ?? {})) {
    const slug = path.match(/^\/blog\/([^/]+)\/$/)?.[1];
    if (slug && typeof data?.page_views === 'number') {
      views.set(slug, data.page_views);
    }
  }
  return views;
}
