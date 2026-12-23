import { useState } from 'react'
import { ArrowUpRight, Copy, Globe, Link2, X } from 'lucide-react'
import type { ProjectItem } from '../data/githubSnapshot'
import { Dialog } from './Dialog'
import { Toast, type Notice } from './Toast'

export function ProjectDrawer({ project, onClose }: { project: ProjectItem, onClose: () => void }) {
  const [notice, setNotice] = useState<Notice>()
  const details = [
    ['主要语言', project.language],
    ['最近更新', project.updatedAt],
    [project.version ? '版本号' : '类型', project.version ?? project.type],
    ['仓库状态', project.archived ? '已归档' : project.fork ? '公开 · Fork' : '公开'],
  ]

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text)
      setNotice({ ok: true, message: `${label}已复制` })
    } catch {
      setNotice({ ok: false, message: '复制失败，请检查剪贴板权限' })
    }
  }

  return (
    <Dialog kind="drawer" onClose={onClose}>
      <div className="drawer-body">
        <div className="flex items-center justify-between">
          <span className="eyebrow">{project.type.toUpperCase()}</span>
          <button className="icon" title="关闭详情" aria-label="关闭详情" onClick={onClose}><X /></button>
        </div>
        <h2 id="drawer-title">{project.name}</h2>
        <p className="description">{project.description}</p>
        <dl className="grid grid-cols-2">
          {details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <h3>快速命令</h3>
        <div className="command flex items-start gap-2">
          <code className="flex-1">{project.cmd}</code>
          <button className="icon" title="复制命令" aria-label="复制命令" onClick={() => copy(project.cmd, '命令')}><Copy size={17} /></button>
        </div>
        {project.topics.length > 0 && <>
          <h3>TOPICS</h3>
          <ul className="topics flex flex-wrap gap-2">
            {project.topics.map(topic => <li key={topic}>{topic}</li>)}
          </ul>
        </>}
      </div>
      <div className="drawer-actions flex flex-wrap gap-3">
        {project.pageUrl && (
          <a className="btn solid drawer-page-btn" href={project.pageUrl} target="_blank" rel="noreferrer" data-action="page">
            <Globe size={16} />访问在线页面<ArrowUpRight size={16} />
          </a>
        )}
        <a className={project.pageUrl ? 'btn' : 'btn solid'} href={project.url} target="_blank" rel="noreferrer" data-action="github">
          前往 GitHub <ArrowUpRight size={16} />
        </a>
        <button className="btn" onClick={() => copy(project.url, '链接')}><Link2 size={16} />复制链接</button>
      </div>
      {notice && <Toast notice={notice} clear={() => setNotice(undefined)} />}
    </Dialog>
  )
}
