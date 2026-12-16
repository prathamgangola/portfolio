import { profile, education, stack } from '../data/profile'
import SectionHeader from './SectionHeader'
import Reveal from './Reveal'

export default function About() {
  return (
    <section className="section container" id="about">
      <SectionHeader index="01" label="About" aside="Index / Profile" />

      <div className="grid about">
        <Reveal className="about__label">
          <p className="mono muted">Currently</p>
          <p>Specialist, HCLTech</p>
          <p className="mono muted mt-s">Education</p>
          <p>{education.degree}</p>
          <p className="muted">{education.school}</p>
          <p className="mono muted mt-s">Stack</p>
          <p>{stack.join(' · ')}</p>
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
