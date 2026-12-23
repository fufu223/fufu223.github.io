import { useState } from 'react'
import { GitFork } from 'lucide-react'
import type { ProjectListProps } from './FeaturedSection'

const categories = { ALL: '全部', AI: 'AI', TOOL: '工具', UI: '前端与桌面' }

export function RepoIndex({ projects, onSelect }: ProjectListProps) {
  const [group, setGroup] = useState('ALL')
  const [forks, setForks] = useState(false)
  const visible = projects.filter(p => (forks || !p.fork) && (group === 'ALL' ? !p.featured : p.group === group))
  return (
    <section id="index" className="chapter" aria-labelledby="index-title">
      <div className="flex items-center justify-between">
        <h2 id="index-title"><span>02</span>开源目录<small>INDEX</small></h2>
        <button className="btn fork" aria-pressed={forks} onClick={() => setForks(!forks)}><GitFork size={14} />含 FORK</button>
      </div>
      <div className="categories flex font-mono" role="group" aria-label="项目分类">
        {Object.entries(categories).map(([key, label]) => (
          <button key={key} aria-pressed={group === key} onClick={() => setGroup(key)}>{label}</button>
        ))}
      </div>
      <ul aria-label="项目列表">
        {visible.map((project, i) => (
          <li key={`${project.type}:${project.id}`}>
            <button className="repo grid w-full items-center text-left" aria-haspopup="dialog" onClick={() => onSelect(project)}>
              <span className="caption">{String(i + 1).padStart(2, '0')}</span>
              <strong>{project.shortName}</strong>
              <span className="summary truncate">{project.description}</span>
              <span className="lang font-mono uppercase">{project.language}</span>
              <time className="caption text-right">{project.updatedAt}</time>
            </button>
          </li>
        ))}
      </ul>
      {visible.length === 0 && (
        <div className="empty">
          <p>当前分类下没有匹配的项目。</p>
          <button className="btn" onClick={() => { setGroup('ALL'); setForks(false) }}>显示全部</button>
        </div>
      )}
    </section>
  )
}
