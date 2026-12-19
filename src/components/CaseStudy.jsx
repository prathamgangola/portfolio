import { Suspense } from 'react'
import { projects } from '../data/profile'
import { prototypes } from '@/projects'
import { workHref } from '../hooks/useRoute'
import Reveal from './Reveal'

/** Meta-bar cell; skipped entirely when the value hasn't been written yet. */
function Fact({ label, children }) {
  if (!children) return null
  return (
    <div className="case__fact">
      <dt className="mono muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

/** Narrative block; skipped when empty so unwritten sections never render as blanks. */
function Block({ label, children }) {
  if (!children) return null
  return (
    <Reveal as="section" className="case__block grid-12">
      <h2 className="mono case__label">{label}</h2>
      <div className="case__body">{children}</div>
    </Reveal>
  )
}

/** One page per project, laid out like a short PRD: problem, role, prototype, approach, outcome. */
export default function CaseStudy({ slug }) {
  const index = projects.findIndex((p) => (p.slug ?? p.prototype) === slug)
  const project = projects[index]

  if (!project) {
    return (
      <main className="section container case">
        <h1 className="display case__title">Project not <span className="serif-italic">found</span></h1>
        <a className="pill" href="#work">Back to work</a>
      </main>
    )
  }

  const cs = project.caseStudy ?? {}
  const Prototype = prototypes[project.prototype]
  const next = projects[(index + 1) % projects.length]

  return (
    <main className="case container" id="top">
      <a className="mono link-underline case__back" href="#work">← All work</a>

      <header className="case__head">
        <p className="mono muted">{project.id} · {project.org} · {project.period}</p>
        <h1 className="display case__title">{project.title}</h1>
        <p className="statement-s case__lede">{project.lede}</p>
        <div className="tags">
          {project.tags.map((t) => <span className="tag mono" key={t}>{t}</span>)}
        </div>
        {project.links?.length > 0 && (
          <div className="case__links">
            {project.links.map((l) => (
              <a key={l.href} className="pill pill--ghost" href={l.href} target="_blank" rel="noreferrer">
                {l.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        )}
      </header>

      <dl className="case__facts">
        <Fact label="Team">{cs.team}</Fact>
        <Fact label="Duration">{cs.duration ?? project.period}</Fact>
        <Fact label="Stack">{cs.stack?.join(' · ')}</Fact>
      </dl>

      <Block label="Problem statement">{cs.problem && <p className="statement-s">{cs.problem}</p>}</Block>
      <Block label="My role">
        {cs.role && <p className="statement-s">{cs.role}</p>}
        {cs.ownership?.length > 0 && <ul className="ticks">{cs.ownership.map((o) => <li key={o}>{o}</li>)}</ul>}
      </Block>

      {Prototype && (
        <Reveal as="section" className="case__proto" aria-label="Interactive prototype">
          <h2 className="mono case__label">Prototype · try it</h2>
          <div className="lab case__lab">
            <Suspense fallback={<p className="mono muted" role="status">Loading prototype…</p>}>
              <Prototype tab={project.tab} />
            </Suspense>
          </div>
        </Reveal>
      )}

      <Block label="How I solved it">
        {cs.approach?.length > 0 && (
          <ol className="case__steps">
            {cs.approach.map((s) => (
              <li key={s.title}>
                <h3 className="display">{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        )}
      </Block>
      <Block label="Trade-offs & decisions">
        {cs.decisions?.length > 0 && <ul className="ticks">{cs.decisions.map((d) => <li key={d}>{d}</li>)}</ul>}
      </Block>
      <Block label="Outcome">{cs.outcome && <p className="statement-s">{cs.outcome}</p>}</Block>

      <nav className="case__next" aria-label="Next project">
        <a href={workHref(next.slug ?? next.prototype)}>
          <span className="mono muted">Next project</span>
          <span className="display">{next.title} <span aria-hidden="true">→</span></span>
        </a>
      </nav>
    </main>
  )
}
