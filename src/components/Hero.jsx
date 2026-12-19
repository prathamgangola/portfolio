import { profile } from '../data/profile'

export default function Hero() {
  return (
    <section className="hero container" id="top">
      <div className="hero__top mono">
        <span>{profile.role}</span>
        {profile.available && (
          <span className="hero__status">
            <i className="dot" aria-hidden="true" /> Open to conversations
          </span>
        )}
      </div>

      <h1 className="hero__title display" aria-label={profile.headline.join(' ')}>
        {profile.headline.map((line, i) => (
          <span className="line-mask" key={line} aria-hidden="true">
            <span
              className={`line ${i % 2 === 1 ? 'serif-italic' : ''}`}
              style={{ '--i': i }}
            >
              {line}
            </span>
          </span>
        ))}
      </h1>

      <div className="hero__foot">
        <div className="hero__intro">
          <p className="lede">{profile.intro}</p>
          <a className="pill pill--ghost hero__cta" href={`${import.meta.env.BASE_URL}${profile.resume.file}`} download>
            <span>{profile.resume.label}</span>
            <span aria-hidden="true">↓</span>
          </a>
        </div>
        <a href="#work" className="hero__scroll mono" aria-label="Scroll to selected work">
          <span>Selected work</span>
          <span className="hero__arrow" aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
  )
}
