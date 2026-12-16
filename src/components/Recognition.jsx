import { recognition } from '../data/profile'
import SectionHeader from './SectionHeader'
import Reveal from './Reveal'

export default function Recognition() {
  return (
    <section className="section section--ink" id="recognition">
      <div className="container">
        <SectionHeader index="04" label="Recognition" aside="Awards & Certifications" />
        <Reveal as="h2" className="section-title display">
          A record of <span className="serif-italic">showing up</span>
        </Reveal>

        <ul className="table">
          {recognition.map((r, i) => (
            <Reveal as="li" className="table__row" key={r.title} delay={i * 50}>
              <span className="mono table__year">{r.year}</span>
              <span className="table__title">{r.title}</span>
              <span className="table__org muted">{r.org}</span>
              <span className="table__note muted">{r.note}</span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
