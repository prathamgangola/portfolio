import Reveal from './Reveal'

/** Hairline + mono index row that opens every section: (02) — Experience ........ 2023—Now */
export default function SectionHeader({ index, label, aside }) {
  return (
    <Reveal className="section-header">
      <span className="mono">({index})</span>
      <span className="mono">{label}</span>
      {aside && <span className="mono section-header__aside">{aside}</span>}
    </Reveal>
  )
}
