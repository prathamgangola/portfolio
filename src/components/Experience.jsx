import { experience } from '../data/profile'
import SectionHeader from './SectionHeader'
import Reveal from './Reveal'

export default function Experience() {
  return (
    <section className="section container" id="experience">
      <SectionHeader index="02" label="Experience" aside="2023 — Now" />

      <ol className="exp">
        {experience.map((job, i) => (
          <Reveal as="li" className="exp__item grid" key={job.company} delay={i * 60}>
            <div className="exp__when mono muted">
              <span>{job.period}</span>
              <span>{job.location}</span>
            </div>
            <div className="exp__head">
              <h3 className="display exp__company">{job.company}</h3>
              <p className="serif-italic exp__role">{job.role}</p>
            </div>
            <div className="exp__body">
              <p className="body-l">{job.summary}</p>
              <ul className="ticks">
                {job.points.map((pt) => <li key={pt}>{pt}</li>)}
              </ul>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  )
}
