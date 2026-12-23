import { ArrowUpRight, Github } from 'lucide-react'
import type { PROFILE_SNAPSHOT } from '../data/githubSnapshot'

export function Hero({ profile }: { profile: typeof PROFILE_SNAPSHOT }) {
  return (
    <section className="hero grid items-center" aria-labelledby="profile-name">
      <div>
        <p className="eyebrow">PORTFOLIO · GITHUB.COM/{profile.login.toUpperCase()}</p>
        <h1 id="profile-name">{profile.name}</h1>
        <p className="bio">{profile.bio}</p>
        <div className="flex gap-3">
          <a className="btn solid" href={profile.packageUrl} target="_blank" rel="noreferrer">NPM 核心包 <ArrowUpRight size={17} /></a>
          <a className="btn" href={profile.githubUrl} target="_blank" rel="noreferrer"><Github size={16} /> GITHUB</a>
        </div>
      </div>
      <div className="profile font-mono">
        <img src={profile.avatarUrl} width="84" height="84" alt={`${profile.login} 的 GitHub 头像`} />
        <div>
          <strong>@{profile.login.toUpperCase()}</strong>
          <p>{profile.publicRepos} PUBLIC REPOS</p>
          <p>{profile.packagesCount} NPM PACKAGE</p>
        </div>
      </div>
    </section>
  )
}
