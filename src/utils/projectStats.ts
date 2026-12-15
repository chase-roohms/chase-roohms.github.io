import { createStatsLoader } from './stats';

export interface ProjectStats {
  githubStars?: number;
  dockerPulls?: number;
}

const loadGitHub = createStatsLoader<{
  repositories?: Record<string, { stars: number }>;
  containers?: Record<string, { download_count: number }>;
}>('github-stats.json');

const loadDockerHub = createStatsLoader<{
  repositories?: Record<string, { pull_count: number }>;
}>('dockerhub-stats.json');

export async function fetchGitHubStars(githubUrl: string): Promise<number | undefined> {
  const key = githubUrl.match(/github\.com\/([^/]+\/[^/?#]+)/)?.[1];
  if (!key) return;
  const stars = (await loadGitHub())?.repositories?.[key]?.stars;
  return typeof stars === 'number' ? stars : undefined;
}

export async function fetchDockerHubPulls(dockerUrl: string): Promise<number | undefined> {
  const key = dockerUrl.match(/hub\.docker\.com\/r\/([^/]+\/[^/?#]+)/)?.[1];
  if (!key) return;
  const pulls = (await loadDockerHub())?.repositories?.[key]?.pull_count;
  return typeof pulls === 'number' ? pulls : undefined;
}

export async function fetchGHCRPulls(ghcrUrl: string): Promise<number | undefined> {
  const key = ghcrUrl.match(/ghcr\.io\/([^/]+\/[^/?#]+)/)?.[1];
  if (!key) return;
  const pulls = (await loadGitHub())?.containers?.[key]?.download_count;
  return typeof pulls === 'number' ? pulls : undefined;
}

export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
}
