import { fetchAllBlogViews } from './blogStats';

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  description: string;
  topics: string[];
  series?: string;
  icon?: string;
  author?: string;
  image?: string;
  imageSrcSet?: string;
  imageWidth?: number;
  imageHeight?: number;
  readingTime?: number;
  views?: number;
}

export const postSummaries = import.meta.glob<BlogPost>('../content/blog/*.md', {
  query: '?blog=summary',
  import: 'default',
  eager: true,
});
const posts = Object.values(postSummaries).sort((a, b) => b.date.localeCompare(a.date));

export function getAllBlogPostsSync(): BlogPost[] {
  return posts;
}

export async function getAllBlogPosts(): Promise<BlogPost[]> {
  const viewsMap = await fetchAllBlogViews();
  return posts.map(post => ({ ...post, views: viewsMap.get(post.slug) }));
}

// Get related posts based on shared topics (excluding the current post)
export function getRelatedPostsSync(currentSlug: string, limit: number = 3): BlogPost[] {
  const allPosts = getAllBlogPostsSync();
  const currentPost = allPosts.find(post => post.slug === currentSlug);
  
  if (!currentPost) return [];
  
  const postsWithScore = allPosts
    .filter(post => post.slug !== currentSlug)
    .map(post => {
      const sharedTopics = post.topics.filter(topic => currentPost.topics.includes(topic));
      return {
        post,
        score: sharedTopics.length,
      };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(b.post.date).getTime() - new Date(a.post.date).getTime();
    });
  
  return postsWithScore.slice(0, limit).map(item => item.post);
}

export async function getRelatedPosts(currentSlug: string, limit: number = 3): Promise<BlogPost[]> {
  return getRelatedPostsSync(currentSlug, limit);
}
