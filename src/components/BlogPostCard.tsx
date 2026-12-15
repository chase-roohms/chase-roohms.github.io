import { FiEye } from 'react-icons/fi';
import Card from './Card';
import type { BlogPost } from '../utils/blogLoader';
import { formatNumber } from '../utils/projectStats';

interface BlogPostCardProps {
  post: BlogPost;
  onTopicClick?: (topic: string) => void;
}

export default function BlogPostCard({ post, onTopicClick }: BlogPostCardProps) {
  return (
    <Card
      image={post.image}
      imageSrcSet={post.imageSrcSet}
      title={post.title}
      description={post.description}
      date={post.date}
      tags={post.topics}
      onTagClick={onTopicClick}
      link={`/blog/${post.slug}/`}
      metadata={
        <>
          {post.readingTime && <span>{post.readingTime} min read</span>}
          {!!post.views && (
            <span className="inline-flex items-center gap-1.5" title="Views, updated every 6 hours">
              <FiEye aria-hidden="true" /> {formatNumber(post.views)}<span className="sr-only"> views</span>
            </span>
          )}
        </>
      }
    />
  );
}
