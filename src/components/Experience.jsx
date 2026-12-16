import { experience, projects } from '../data/profile'
import Reveal from './Reveal'

/** Career timeline: one card per employer, linking out to the projects shipped there. */
export default function Experience() {
  return (
    <section className="section container" id="experience">
      <Reveal as="h2" className="section-title display">
        Where I’ve <span className="serif-italic">worked</span>
      </Reveal>

      <ol className="exp">
        {experience.map((job, i) => {
          const shipped = projects.filter((p) => p.org === job.company)
          return (
            <Reveal as="li" className="exp__item" key={job.company} delay={i * 80}>
              <span className="exp__dot" aria-hidden="true" />
              <div className="exp__meta mono muted">
                <span>{job.period}</span>
                <span>{job.location}</span>
              </div>
              <h3 className="display exp__company">{job.company}</h3>
              <p className="serif-italic exp__role">{job.role}</p>
              <p className="exp__summary">{job.summary}</p>

              <div className="exp__projects">
                <span className="mono muted exp__label">Worked on</span>
                <ul>
                  {shipped.map((p) => (
                    <li key={p.id}>
                      <a href="#work" className="exp__link">
                        <span className="mono exp__id">{p.id}</span>
                        <span>{p.title}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {job.note && <p className="mono exp__note">★ {job.note}</p>}
            </Reveal>
          )
        })}
      </ol>
    </section>
  )
}
