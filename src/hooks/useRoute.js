import { useEffect, useState } from 'react'

/**
 * Minimal hash router (no dependency, works on any static host).
 *   #/work/<slug>  → case-study page for that project
 *   anything else  → home (plain "#about" style anchors keep working)
 */
function parse() {
  const m = window.location.hash.match(/^#\/work\/([\w-]+)\/?$/)
  return m ? { name: 'work', slug: m[1] } : { name: 'home' }
}

export function workHref(slug) {
  return `#/work/${slug}`
}

export function useRoute() {
  const [route, setRoute] = useState(parse)

  useEffect(() => {
    const onChange = () => setRoute(parse())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  // After the route renders: case studies start at the top; going home honours
  // an anchor ("#work") if one was requested, else returns to the top.
  useEffect(() => {
    if (route.name === 'work') {
      window.scrollTo(0, 0)
      return
    }
    const id = window.location.hash.slice(1)
    const el = id && !id.startsWith('/') ? document.getElementById(id) : null
    if (el) el.scrollIntoView()
  }, [route.name, route.slug])

  return route
}
