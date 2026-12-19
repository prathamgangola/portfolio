import { useState } from 'react'
import { profile } from '../data/profile'
import ThemeToggle from './ThemeToggle'
import { useScrollProgress } from '../hooks/useScrollProgress'

const links = [
  { href: '#about', label: 'About' },
  { href: '#experience', label: 'Experience' },
  { href: '#work', label: 'Work' },
  { href: '#contact', label: 'Contact' },
]

export default function Nav({ caseStudy = false }) {
  const { progress, scrolled } = useScrollProgress()
  const [open, setOpen] = useState(false)

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''} ${open ? 'nav--open' : ''}`}>
      <div className="nav__bar container">
        <a href={caseStudy ? '#work' : '#top'} className="nav__logo" onClick={() => setOpen(false)} aria-label="Back to top">
          <span className="serif-italic">{profile.initials.toLowerCase()}</span>
          <span className="mono nav__logo-name">{profile.shortName}</span>
        </a>

        <nav className="nav__links" aria-label="Primary">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="link-roll" onClick={() => setOpen(false)}>
              <span data-text={l.label}>{l.label}</span>
            </a>
          ))}
        </nav>

        <div className="nav__actions">
        <ThemeToggle />
        <button
          className="nav__toggle mono"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
        </div>
      </div>

      <div id="mobile-menu" className="nav__sheet" hidden={!open}>
        {links.map((l, i) => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
            <span className="mono">0{i + 1}</span>
            <span className="display">{l.label}</span>
          </a>
        ))}
      </div>

      <div className="nav__progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
    </header>
  )
}
