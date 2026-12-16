import { useEffect, useState } from 'react'

/** Returns page scroll progress 0..1 and whether the user has scrolled past `offset`. */
export function useScrollProgress(offset = 40) {
  const [state, setState] = useState({ progress: 0, scrolled: false })

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      setState({ progress: max > 0 ? window.scrollY / max : 0, scrolled: window.scrollY > offset })
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [offset])

  return state
}
