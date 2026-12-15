import { useLayoutEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import { Helmet } from 'react-helmet-async';
import { professionalProjects, personalProjects, type Project } from '../utils/projectsData';
import ProjectCard from '../components/ProjectCard';
import { ContentFilters, FilterSummary } from '../components/ContentFilters';
import { useContentFilter } from '../hooks/useContentFilter';
import { getPageTitle } from '../utils/pageTitle';

const projects = [...professionalProjects, ...personalProjects].sort((a, b) => b.fullDate.localeCompare(a.fullDate));
const perPage = 6;

interface ProjectSectionProps {
  title: string;
  pageParam: string;
  projects: Project[];
  onTopicClick: (topic: string) => void;
}

function ProjectSection({ title, pageParam, projects, onTopicClick }: ProjectSectionProps) {
  const [params, setParams] = useSearchParams();
  const heading = useRef<HTMLHeadingElement>(null);
  const pages = Math.ceil(projects.length / perPage);
  const requested = Number(params.get(pageParam));
  const page = Number.isInteger(requested) && requested > 0 && requested <= pages ? requested - 1 : 0;

  // Wait for the new page to commit so Back restores the pagination controls.
  const moveToHeading = useRef(false);
  useLayoutEffect(() => {
    if (!moveToHeading.current) return;
    moveToHeading.current = false;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: 'start' });
  }, [page]);

  if (!projects.length) return null;

  function goToPage(next: number) {
    const query = new URLSearchParams(params);
    if (next > 0) query.set(pageParam, String(next + 1));
    else query.delete(pageParam);
    moveToHeading.current = true;
    setParams(query);
  }

  return (
    <section className="mt-10 first:mt-0 md:mt-12" aria-label={`${title} projects`}>
      <h2 ref={heading} tabIndex={-1} className="section-heading mb-6 scroll-mt-4 focus:outline-none">
        {title}
        <span className="sr-only"> projects, page {page + 1} of {pages}</span>
      </h2>
      <div className="results-grid">
        {projects.slice(page * perPage, (page + 1) * perPage).map(project => (
          <ProjectCard key={project.id} project={project} onTopicClick={onTopicClick} />
        ))}
      </div>
      {pages > 1 && (
        <nav aria-label={`${title} project pages`} className="mt-10 flex items-center justify-center gap-4 border-y border-gray-800 py-5">
          <button type="button" onClick={() => goToPage(page - 1)} disabled={page === 0}
            className="icon-button border border-gray-700 disabled:cursor-not-allowed disabled:opacity-40" aria-label="Previous page">
            <FiArrowLeft size={18} aria-hidden="true" />
          </button>
          <span className="text-sm text-gray-400" aria-live="polite">
            Page {page + 1} of {pages} ({projects.length} projects)
          </span>
          <button type="button" onClick={() => goToPage(page + 1)} disabled={page === pages - 1}
            className="icon-button border border-gray-700 disabled:cursor-not-allowed disabled:opacity-40" aria-label="Next page">
            <FiArrowRight size={18} aria-hidden="true" />
          </button>
        </nav>
      )}
    </section>
  );
}

export default function Projects() {
  const filters = useContentFilter(projects);

  return (
    <>
      <Helmet>
        <title>{getPageTitle('Projects')}</title>
        <meta name="description" content="Professional and personal projects by Chase Roohms, including DevOps automation, web applications, and infrastructure solutions." />
        <meta name="author" content="Chase Roohms" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://chaseroohms.com/projects/" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:site_name" content="Chase Roohms" />
        <meta property="og:title" content="Projects - Chase Roohms" />
        <meta property="og:description" content="Professional and personal projects by Chase Roohms, including DevOps automation, web applications, and infrastructure solutions." />
        <meta property="og:image" content="https://chaseroohms.com/social-preview.webp" />
        <meta property="og:image:type" content="image/webp" />
        <meta property="og:image:alt" content="Chase Roohms - Software Engineer Portfolio" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Projects - Chase Roohms" />
        <meta name="twitter:description" content="Professional and personal projects by Chase Roohms, including DevOps automation, web applications, and infrastructure solutions." />
        <meta name="twitter:image" content="https://chaseroohms.com/social-preview.webp" />
        <link rel="canonical" href="https://chaseroohms.com/projects/" />
      </Helmet>
      <div className="section-container page-body">
        <div className="listing-header">
          <h1 className="page-title">Projects</h1>
          <ContentFilters filters={filters} itemType="project" />
        </div>
        <FilterSummary filters={filters} itemType="project" />
        <div className="mt-10 md:mt-12">
          <ProjectSection
            title="Professional"
            pageParam="page"
            projects={filters.filteredItems.filter(project => professionalProjects.includes(project))}
            onTopicClick={filters.filterFromCard}
          />
          <ProjectSection
            title="Personal"
            pageParam="personalPage"
            projects={filters.filteredItems.filter(project => personalProjects.includes(project))}
            onTopicClick={filters.filterFromCard}
          />
        </div>
      </div>
    </>
  );
}
