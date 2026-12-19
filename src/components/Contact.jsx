import { useEffect, useState } from 'react'
import { profile, YEAR } from '../data/profile'
import Reveal from './Reveal'

export default function Contact() {
  const [copyStatus, setCopyStatus] = useState('idle') // 'idle' | 'copied'

  // The only way back to 'idle' is this timer, and it is cancelled if we leave early.
  useEffect(() => {
    if (copyStatus !== 'copied') return
    const t = setTimeout(() => setCopyStatus('idle'), 1800)
    return () => clearTimeout(t)
  }, [copyStatus])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopyStatus('copied')
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  return (
    <footer className="contact section--ink" id="contact">
      <div className="container">
        <Reveal as="h2" className="contact__title display">
          Let’s build <span className="serif-italic">something</span> reliable.
        </Reveal>

        <Reveal className="contact__actions" delay={100}>
          <a className="pill" href={`mailto:${profile.email}`}>
            <span>{profile.email}</span>
            <span aria-hidden="true">↗</span>
          </a>
          <a className="pill pill--ghost" href={`${import.meta.env.BASE_URL}${profile.resume.file}`} download>
            <span>{profile.resume.label}</span>
            <span aria-hidden="true">↓</span>
          </a>
          <button className="pill pill--ghost mono" onClick={copy} aria-live="polite">
            {copyStatus === 'copied' ? 'Copied ✓' : 'Copy email'}
          </button>
        </Reveal>

        <div className="contact__grid">
          <div>
            <p className="mono muted">Elsewhere</p>
            <a className="link-underline" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          </div>
        </div>

        <div className="contact__legal mono muted">
          <span>© {YEAR} {profile.name}</span>
        </div>
      </div>
    </footer>
  )
}
