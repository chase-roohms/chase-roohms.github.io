import Card from './Card';
import ProjectStats from './ProjectStats';
import type { Project } from '../utils/projectsData';

interface ProjectCardProps {
  project: Project;
  onTopicClick: (topic: string) => void;
}

export default function ProjectCard({ project, onTopicClick }: ProjectCardProps) {
  return (
    <Card
      image={project.image}
      title={project.title}
      description={project.description}
      date={project.fullDate}
      tags={project.tech}
      onTagClick={onTopicClick}
      link={project.link}
      metadata={<ProjectStats project={project} compact />}
    />
  );
}
