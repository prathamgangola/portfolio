import { useState } from 'react'
import { profile, YEAR } from '../data/profile'
import { useLocalTime } from '../hooks/useLocalTime'
import Reveal from './Reveal'

export default function Contact() {
  const time = useLocalTime(profile.timezone)
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  return (
    <footer className="contact section--ink" id="contact">
      <div className="container">
        <div className="section-header">
          <span className="mono">(05)</span>
          <span className="mono">Contact</span>
          <span className="mono section-header__aside">Say hello</span>
        </div>

        <Reveal as="h2" className="contact__title display">
          Let’s build <span className="serif-italic">something</span> reliable.
        </Reveal>

        <Reveal className="contact__actions" delay={100}>
          <a className="pill" href={`mailto:${profile.email}`}>
            <span>{profile.email}</span>
            <span aria-hidden="true">↗</span>
          </a>
          <button className="pill pill--ghost mono" onClick={copy} aria-live="polite">
            {copied ? 'Copied ✓' : 'Copy email'}
          </button>
        </Reveal>

        <div className="contact__grid">
          <div>
            <p className="mono muted">Elsewhere</p>
            <a className="link-underline" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          </div>
          <div>
            <p className="mono muted">Based in</p>
            <p>{profile.location}</p>
          </div>
          <div>
            <p className="mono muted">Local time</p>
            <p>{time} IST</p>
          </div>
          <div>
            <p className="mono muted">Back to</p>
            <a className="link-underline" href="#top">Top ↑</a>
          </div>
        </div>

        <div className="contact__wordmark display" aria-hidden="true">
          Pratham <span className="serif-italic">Gangola</span>
        </div>

        <div className="contact__legal mono muted">
          <span>© {YEAR} {profile.name}</span>
          <span>Designed & built with React</span>
        </div>
      </div>
    </footer>
  )
}
