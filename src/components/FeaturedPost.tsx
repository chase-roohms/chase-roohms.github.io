import type { BlogPost } from '../utils/blogLoader';
import { getSeries } from '../utils/blogSeries';
import { formatDateShort } from '../utils/dateFormatter';
import FeatureCard from './FeatureCard';

export default function FeaturedPost({ post, wide = false }: { post: BlogPost; wide?: boolean }) {
  const series = getSeries(post.series);
  const sizes = wide
    ? '(min-width: 64rem) min(44vw, 36.5rem), 88vw'
    : '(min-width: 48rem) min(42vw, 35rem), 88vw';
  return (
    <FeatureCard
      href={`/blog/${post.slug}/`}
      cover={post.image && (
        <img
          src={post.image} srcSet={post.imageSrcSet} sizes={post.imageSrcSet && sizes}
          alt="" fetchPriority={wide ? 'high' : 'auto'}
        />
      )}
      wide={wide}
      category={[wide && 'Latest post', series?.name].filter(Boolean).join(' · ')}
      title={post.title}
      description={post.description}
      footer={`${formatDateShort(post.date)}${post.readingTime ? ` · ${post.readingTime} min read` : ''}`}
      action="Read post"
    />
  );
}
