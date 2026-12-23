import { ArrowUpRight } from 'lucide-react'
import type { ProjectItem } from '../data/githubSnapshot'

export interface ProjectListProps {
  projects: ProjectItem[]
  onSelect: (project: ProjectItem) => void
}

export function FeaturedSection({ projects, onSelect }: ProjectListProps) {
  return (
    <section id="featured" className="chapter" aria-labelledby="featured-title">
      <h2 id="featured-title"><span>01</span>精选交付<small>FEATURED</small></h2>
      <div className="gallery grid">
        {projects.filter(p => p.featured).map((project, index) => (
          <button key={project.id} onClick={() => onSelect(project)} className="work text-left" aria-haspopup="dialog">
            <span className="caption flex items-center justify-between">
              01.{index + 1} · {project.type.toUpperCase()}<ArrowUpRight size={20} />
            </span>
            <strong>{project.name}</strong>
            <span className="description">{project.description}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
