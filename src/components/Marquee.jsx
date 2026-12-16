import { capabilities } from '../data/profile'

/** Infinite horizontal ticker of capabilities. Duplicated once for a seamless loop. */
export default function Marquee() {
  const items = [...capabilities, ...capabilities]
  return (
    <div className="marquee" aria-label={`Capabilities: ${capabilities.join(', ')}`}>
      <div className="marquee__track" aria-hidden="true">
        {items.map((c, i) => (
          <span className="marquee__item" key={i}>
            <span className={i % 3 === 1 ? 'serif-italic' : ''}>{c}</span>
            <span className="marquee__sep">✳</span>
          </span>
        ))}
      </div>
    </div>
  )
}
