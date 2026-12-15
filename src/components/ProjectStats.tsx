import { useEffect, useState } from 'react';
import { FiDownload, FiStar } from 'react-icons/fi';
import { fetchGitHubStars, fetchDockerHubPulls, fetchGHCRPulls, formatNumber } from '../utils/projectStats';
import type { Project } from '../utils/projectsData';

export default function ProjectStats({ project, compact = false }: { project: Project; compact?: boolean }) {
  const [stars, setStars] = useState<number>();
  const [dockerPulls, setDockerPulls] = useState<number>();
  const [ghcrPulls, setGhcrPulls] = useState<number>();

  useEffect(() => {
    if (project.github_link) fetchGitHubStars(project.github_link).then(setStars);
    if (project.docker_link) fetchDockerHubPulls(project.docker_link).then(setDockerPulls);
    if (project.ghcr_link) fetchGHCRPulls(project.ghcr_link).then(setGhcrPulls);
  }, [project]);

  const pulls = (dockerPulls ?? 0) + (ghcrPulls ?? 0);
  const registries = [dockerPulls && 'Docker Hub', ghcrPulls && 'GHCR.io'].filter(Boolean).join(' and ');

  return (
    <>
      {stars !== undefined && stars > 0 && (
        <span className="inline-flex items-center gap-1.5" title={`${stars.toLocaleString()} GitHub stars`}>
          <FiStar aria-hidden="true" />
          {compact ? formatNumber(stars) : stars.toLocaleString()}
          <span className={compact ? 'sr-only' : ''}>stars</span>
        </span>
      )}
      {pulls > 0 && (
        <span className="inline-flex items-center gap-1.5" title={`${pulls.toLocaleString()} ${registries} pulls`}>
          <FiDownload aria-hidden="true" />
          {formatNumber(pulls)}
          <span className={compact ? 'sr-only' : ''}>pulls</span>
        </span>
      )}
    </>
  );
}
