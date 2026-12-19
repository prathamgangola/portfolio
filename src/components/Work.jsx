import { useState } from 'react'
import { projects } from '../data/profile'
import Reveal from './Reveal'
import PrototypeDialog from './PrototypeDialog'
import { workHref } from '../hooks/useRoute'

/** Index-style project list. Each row expands as an accordion to reveal details. */
export default function Work() {
  const [openId, setOpenId] = useState(projects[0].id)

  return (
    <section className="section container" id="work">
      <Reveal as="h2" className="section-title display">
        Things I’ve <span className="serif-italic">built</span>
      </Reveal>

      <ul className="work">
        {projects.map((p) => {
          const open = openId === p.id
          return (
            <li key={p.id} className={`work__row ${open ? 'is-open' : ''}`}>
              <button
                className="work__summary"
                aria-expanded={open}
                aria-controls={`work-${p.id}`}
                onClick={() => setOpenId(open ? null : p.id)}
              >
                <span className="mono work__id">{p.id}</span>
                <span className="work__title display">{p.title}</span>
                <span className="mono muted work__org">{p.org}</span>
                <span className="mono muted work__period">{p.period}</span>
                <span className="work__icon" aria-hidden="true" />
              </button>

              <div className="work__panel" id={`work-${p.id}`} role="region" aria-label={p.title}>
                <div className="work__panel-inner">
                  <div className="work__detail grid-12">
                    <div className="work__lede">
                      <p className="statement-s">{p.lede}</p>
                      <div className="tags">
                        {p.tags.map((t) => <span className="tag mono" key={t}>{t}</span>)}
                      </div>
                      <div className="work__demo">
                        <a className="pill" href={workHref(p.slug ?? p.prototype)} aria-label={`Read the ${p.title} case study`}>
                          Case study <span aria-hidden="true">→</span>
                        </a>
                        <PrototypeDialog project={p} />
                        {p.links?.map((l) => (
                          <a key={l.href} className="pill pill--ghost" href={l.href} target="_blank" rel="noreferrer">
                            {l.label} <span aria-hidden="true">↗</span>
                          </a>
                        ))}
                      </div>
                    </div>
                    <ul className="ticks work__points">
                      {p.points.map((pt) => <li key={pt}>{pt}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
