import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight } from 'react-icons/fi';
import { formatDateShort } from '../utils/dateFormatter';

interface CardProps {
  image?: string;
  imageSrcSet?: string;
  title: string;
  description: string;
  date: string;
  tags?: string[];
  onTagClick?: (tag: string) => void;
  link?: string;
  metadata?: ReactNode;
}

export default function Card({ image, imageSrcSet, title, description, date, tags, onTagClick, link, metadata }: CardProps) {
  const href = link?.replace(/^https?:\/\/(?:www\.)?chaseroohms\.com\//, '/');
  const external = href && /^https?:\/\//i.test(href);
  const Arrow = external ? FiArrowUpRight : FiArrowRight;
  const content = (
    <>
      {image && (
        <div className="feature-cover mb-5 aspect-[1.9]">
          <img
            src={image} srcSet={imageSrcSet} alt="" loading="lazy"
            sizes={imageSrcSet && 'auto, (max-width: 41rem) 88vw, min(44vw, 27rem)'}
          />
        </div>
      )}
      <div className="mb-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] tabular-nums text-gray-400">
        <time dateTime={date} className="mr-auto">{formatDateShort(date)}</time>
        {metadata}
      </div>
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-[1.4rem] font-semibold leading-tight transition-colors group-hover:text-primary-400">{title}</h3>
        {href && <Arrow className="mt-1 h-5 w-5 shrink-0 transition-colors group-hover:text-primary-400" aria-hidden="true" />}
      </div>
      <p className="mt-2 leading-relaxed text-gray-300">{description}</p>
    </>
  );

  return (
    <article className="flex min-w-0 flex-col">
      {href ? (
        external ? (
          <a href={href} className="group flex-1 rounded-xl" target="_blank" rel="noopener noreferrer">
            {content}
          </a>
        ) : (
          <Link to={href} className="group flex-1 rounded-xl">{content}</Link>
        )
      ) : content}
      {tags && tags.length > 0 && (
        <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
          {tags.map(tag => onTagClick ? (
            <button key={tag} className="topic" onClick={() => onTagClick(tag)} aria-label={`Filter by ${tag}`}>
              {tag}
            </button>
          ) : (
            <Link key={tag} className="topic" to={`/blog/?topic=${encodeURIComponent(tag)}`} aria-label={`Filter posts by ${tag}`}>
              {tag}
            </Link>
          ))}
        </div>
      )}
    </article>
  );
}
