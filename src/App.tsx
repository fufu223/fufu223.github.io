import { useEffect, useRef, useState } from 'react'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { FeaturedSection } from './components/FeaturedSection'
import { RepoIndex } from './components/RepoIndex'
import { CommandPalette } from './components/CommandPalette'
import { ProjectDrawer } from './components/ProjectDrawer'
import { SyncIsland } from './components/SyncIsland'
import { snapshot, syncGitHub, type SyncStatus } from './services/githubSync'
import type { ProjectItem } from './data/githubSnapshot'

export default function App() {
  const [{ profile, projects }, setData] = useState(snapshot)
  const [overlay, setOverlay] = useState<ProjectItem | 'search' | null>(null)
  const [status, setStatus] = useState<SyncStatus>()
  const [showIsland, setShowIsland] = useState(false)
  const syncing = status === 'profile' || status === 'repos'
  const trigger = useRef<HTMLElement | null>(null)

  function open(next: 'search' | ProjectItem) {
    if (!overlay && document.activeElement instanceof HTMLElement) trigger.current = document.activeElement
    setOverlay(next)
  }

  useEffect(() => {
    if (!overlay) {
      trigger.current?.focus({ preventScroll: true })
      trigger.current = null
    }
    function shortcut(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (overlay === 'search') setOverlay(null)
        else open('search')
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [overlay])

  async function sync() {
    setShowIsland(true)
    setData(await syncGitHub(setStatus, { profile, projects }))
  }

  useEffect(() => {
    if (!showIsland || syncing) return
    const timer = setTimeout(() => setShowIsland(false), status === 'success' ? 3200 : 5500)
    return () => clearTimeout(timer)
  }, [showIsland, syncing, status])

  return (
    <>
      <Header onSearch={() => open('search')} onSync={sync} syncing={syncing} />
      <main className="shell">
        <Hero profile={profile} />
        <FeaturedSection projects={projects} onSelect={open} />
        <RepoIndex projects={projects} onSelect={open} />
      </main>
      <footer className="site-footer shell" aria-label="页脚">
        <span>FUFU223</span>
        <span>OPEN SOURCE · GITHUB.COM/FUFU223</span>
      </footer>
      {showIsland && status && <SyncIsland status={status} onClose={() => setShowIsland(false)} />}
      {overlay === 'search'
        ? <CommandPalette projects={projects} onSelect={open} onClose={() => setOverlay(null)} />
        : overlay && <ProjectDrawer project={overlay} onClose={() => setOverlay(null)} />}
    </>
  )
}
