import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight } from 'react-icons/fi';

interface FeatureCardProps {
  href: string;
  external?: boolean;
  cover?: ReactNode;
  wide?: boolean;
  category?: string;
  title: string;
  description: string;
  footer: ReactNode;
  action: string;
}

export default function FeatureCard({
  href, external, cover, wide, category, title, description, footer, action,
}: FeatureCardProps) {
  const Heading = wide ? 'h2' : 'h3';
  const Arrow = external ? FiArrowUpRight : FiArrowRight;
  const layout = wide ? 'lg:grid lg:grid-cols-[1.08fr_1fr] lg:items-center lg:gap-12' : '';
  const className = `group flex flex-col gap-6 rounded-xl ${layout}`;
  const content = (
    <>
      {cover && (
        <div className={`feature-cover ${wide ? 'lg:aspect-[1.72]' : ''}`}>
          {cover}
        </div>
      )}
      <div className="flex flex-1 flex-col items-start">
        {category && <p className="eyebrow mb-2.5">{category}</p>}
        <Heading className={`font-semibold leading-[1.12] transition-colors group-hover:text-primary-400 ${wide ? 'text-3xl sm:text-4xl lg:text-[2.625rem]' : 'text-[1.6875rem] lg:text-3xl'}`}>
          {title}
        </Heading>
        <p className={`mt-3 leading-relaxed text-gray-300 ${wide ? 'md:text-lg' : 'lg:text-[1.0625rem]'}`}>{description}</p>
        <div className="mt-auto flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-5 text-sm text-gray-400">
          <span className="flex flex-wrap items-center gap-x-4 gap-y-2">{footer}</span>
          <span className="flex items-center gap-2 font-semibold text-gray-100 transition-colors group-hover:text-primary-400">
            {action}
            <Arrow size={17} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </>
  );

  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {content}
    </a>
  ) : (
    <Link to={href} className={className}>{content}</Link>
  );
}
