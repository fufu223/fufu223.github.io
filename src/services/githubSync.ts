import { PROFILE_SNAPSHOT, PROJECTS_SNAPSHOT, type ProjectItem } from '../data/githubSnapshot'

export const snapshot = { profile: PROFILE_SNAPSHOT, projects: PROJECTS_SNAPSHOT }
export type SyncStatus = 'profile' | 'repos' | 'success' | 'limited' | 'offline' | 'failed'

interface Repo {
  name: string
  language: string | null
  description: string | null
  updated_at: string
  fork: boolean
  topics?: string[]
  archived: boolean
  has_pages?: boolean
  homepage?: string | null
}

function resolvePageUrl(repo: Repo, known?: ProjectItem): string | undefined {
  if (repo.has_pages !== true) return undefined

  const homepage = repo.homepage?.trim()
  if (homepage && /^https?:\/\//i.test(homepage) && URL.canParse(homepage)) {
    const { hostname } = new URL(homepage)
    if (!/^(www\.)?github\.com\.?$/i.test(hostname)) return homepage
  }
  if (known?.pageUrl) return known.pageUrl

  const host = `${PROFILE_SNAPSHOT.login}.github.io`
  return repo.name.toLowerCase() === host.toLowerCase()
    ? `https://${host}/`
    : `https://${host}/${encodeURIComponent(repo.name)}/`
}

function toProject(repo: Repo): ProjectItem {
  const known = PROJECTS_SNAPSHOT.find(p => p.type !== 'npm Package' && p.name === repo.name)
  const topics = [...new Set([...(known?.topics ?? []), ...(repo.topics ?? [])])]
  const tags = [repo.name, repo.language, ...topics].join(' ')
  const group = /\b(ai|agent|llm|mcp|codex)\b/i.test(tags) ? 'AI'
    : /\b(html|css|vue|react|desktop|frontend|wpf)\b/i.test(tags) ? 'UI' : 'TOOL'
  const url = `${PROFILE_SNAPSHOT.githubUrl}/${encodeURIComponent(repo.name)}`
  return {
    id: repo.name,
    name: repo.name,
    shortName: repo.name,
    type: repo.fork ? 'Fork' : 'Repository',
    group: known?.group ?? group,
    language: repo.language || known?.language || 'Multi',
    featured: known?.featured ?? false,
    fork: repo.fork,
    archived: repo.archived,
    updatedAt: repo.updated_at.slice(0, 7),
    url,
    pageUrl: resolvePageUrl(repo, known),
    cmd: `git clone ${url}.git`,
    description: known?.description || repo.description || '暂无项目简介。',
    topics,
  }
}

export async function syncGitHub(
  progress: (stage: SyncStatus) => void,
  fallback = snapshot,
) {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 12000)
  async function request(path: string) {
    const response = await fetch(`https://api.github.com/users/fufu223${path}`, {
      signal: controller.signal, cache: 'no-cache',
    })
    if (!response.ok) throw response
    return response.json()
  }

  try {
    progress('profile')
    const user = await request('')
    if (user.login !== PROFILE_SNAPSHOT.login || !Number.isInteger(user.public_repos)) {
      throw new Error('Invalid GitHub profile')
    }
    progress('repos')
    const repos: Repo[] = await request('/repos?per_page=100&sort=updated')
    if (!Array.isArray(repos) || (!repos.length && user.public_repos > 0)) {
      throw new Error('Invalid GitHub repositories')
    }
    const projects = [
      ...PROJECTS_SNAPSHOT.filter(p => p.type === 'npm Package'),
      ...repos.map(toProject),
    ]
    const profile = { ...PROFILE_SNAPSHOT, name: user.name || PROFILE_SNAPSHOT.name, publicRepos: user.public_repos }
    progress('success')
    return { profile, projects }
  } catch (error) {
    if (error instanceof Response && [403, 429].includes(error.status)) progress('limited')
    else progress(error instanceof TypeError || controller.signal.aborted ? 'offline' : 'failed')
    return fallback
  } finally {
    clearTimeout(timeout)
  }
}
