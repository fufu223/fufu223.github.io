import { RefreshCw, Search } from 'lucide-react'

interface Props {
  onSearch: () => void
  onSync: () => void
  syncing: boolean
}

export function Header({ onSearch, onSync, syncing }: Props) {
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl+K'
  return (
    <header>
      <nav className="shell flex h-full items-center justify-between font-mono" aria-label="主导航">
        <a href="#top" className="brand">FUFU223</a>
        <div className="nav-actions flex items-center">
          <a href="#featured"><span>01 </span>精选</a>
          <a href="#index"><span>02 </span>目录</a>
          <button className="search-trigger flex items-center" onClick={onSearch} aria-keyshortcuts="Control+k Meta+k" aria-haspopup="dialog" aria-label="检索">
            <Search size={16} /><span>检索</span><kbd>{shortcut}</kbd>
          </button>
          <button className="btn solid" onClick={onSync} disabled={syncing}>
            <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />同步
          </button>
        </div>
      </nav>
    </header>
  )
}
