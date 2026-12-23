import { X } from 'lucide-react'
import type { SyncStatus } from '../services/githubSync'
import { PROFILE_SNAPSHOT } from '../data/githubSnapshot'

const messages = {
  profile: '正在获取 GitHub 档案…',
  repos: '正在更新公开仓库…',
  success: '已同步最新数据',
  limited: '检测到 GitHub API 限流，已保留当前数据',
  offline: '无法连接 GitHub，已保留当前数据',
  failed: 'GitHub 数据暂不可用，已保留当前数据',
}

export function SyncIsland({ status, onClose }: { status: SyncStatus, onClose: () => void }) {
  return (
    <aside className="island flex items-center gap-3" data-status={status}>
      <img src={PROFILE_SNAPSHOT.avatarUrl} alt="" width="32" height="32" />
      <p className="flex-1" role="status">{messages[status]}</p>
      <button className="icon" title="关闭同步提示" aria-label="关闭同步提示" onClick={onClose}><X size={17} /></button>
    </aside>
  )
}
