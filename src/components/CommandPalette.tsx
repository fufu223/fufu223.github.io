import { useLayoutEffect, useMemo, useState } from 'react'
import { ArrowUpRight, Search, X } from 'lucide-react'
import Fuse from 'fuse.js'
import { Dialog } from './Dialog'
import type { ProjectListProps } from './FeaturedSection'

export function CommandPalette({ projects, onSelect, onClose }: ProjectListProps & { onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const engine = useMemo(() => new Fuse(projects, {
    keys: [{ name: 'name', weight: 2 }, 'language', 'description', 'topics'],
    threshold: 0.32, ignoreLocation: true,
  }), [projects])
  const results = query.trim() ? engine.search(query.trim()).map(hit => hit.item) : projects
  const active = Math.min(index, results.length - 1)

  useLayoutEffect(() => {
    document.getElementById(`result-${active}`)?.scrollIntoView({ block: 'nearest' })
  }, [active, query])

  return (
    <Dialog kind="palette" onClose={onClose}>
      <div className="search-field flex items-center gap-3">
        <Search size={19} />
        <label className="sr-only" id="palette-title" htmlFor="query">检索项目</label>
        <input id="query" className="min-w-0 flex-1" role="combobox" autoComplete="off"
          aria-controls="results" aria-expanded="true" aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `result-${active}` : undefined}
          placeholder="项目名、简介、语言或主题" value={query}
          onChange={e => { setQuery(e.target.value); setIndex(0) }}
          onKeyDown={e => {
            if (e.nativeEvent.isComposing || !results.length) return
            if (e.key === 'Enter') {
              // Otherwise the same Enter can activate the drawer's newly focused close button.
              e.preventDefault()
              onSelect(results[active])
            }
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              setIndex((active + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length)
            }
          }} />
        <button className="icon" title="关闭检索" aria-label="关闭检索" onClick={onClose}><X /></button>
      </div>
      <ul id="results" role="listbox" aria-label="检索结果">
        {results.map((p, i) => (
          <li key={`${p.type}:${p.id}`} id={`result-${i}`} role="option" aria-selected={i === active}
            onClick={() => onSelect(p)} className="flex cursor-pointer items-center justify-between gap-3">
            <div className="min-w-0">
              <strong>{p.name}</strong>
              <p className="truncate">{p.description}</p>
            </div>
            <ArrowUpRight size={18} />
          </li>
        ))}
      </ul>
      {!results.length && <p className="empty" role="status">没有匹配的项目。</p>}
    </Dialog>
  )
}
