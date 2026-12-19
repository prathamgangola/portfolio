import { profile, education, stack, certifications } from '../data/profile'
import Reveal from './Reveal'

export default function About() {
  return (
    <section className="section container" id="about">
      <Reveal as="h2" className="section-title display">
        A bit <span className="serif-italic">about</span> me
      </Reveal>

      <div className="grid-12 about">
        <Reveal className="about__label">
          <p className="mono muted">Currently</p>
          <p>Specialist, HCLTech</p>
          <p className="mono muted mt-s">Education</p>
          <p>{education.degree}</p>
          <p className="muted">{education.school}</p>
          <p className="mono muted mt-s">Stack</p>
          <p>{stack.join(' · ')}</p>
          <p className="mono muted mt-s">Certifications</p>
          {certifications.map((c) => (
            <p key={c.name}>
              {c.name}
              <span className="muted"> - {c.issuer}, {c.issued}</span>
            </p>
          ))}
        </Reveal>

        <div className="about__body">
          {profile.about.map((p, i) => (
            <Reveal as="p" key={i} delay={i * 80} className={i === 0 ? 'statement' : 'body-l muted-strong'}>
              {p}
            </Reveal>
          ))}
        </div>
      </div>

    </section>
  )
}
