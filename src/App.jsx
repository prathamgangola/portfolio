import Nav from './components/Nav'
import Hero from './components/Hero'
import About from './components/About'
import Experience from './components/Experience'
import Work from './components/Work'
import Contact from './components/Contact'
import CaseStudy from './components/CaseStudy'
import { useRoute } from './hooks/useRoute'

export default function App() {
  const route = useRoute()
  const isCase = route.name === 'work'

  return (
    <>
      <a href={isCase ? '#top' : '#about'} className="skip-link">Skip to content</a>
      <Nav caseStudy={isCase} />
      {isCase ? (
        <CaseStudy key={route.slug} slug={route.slug} />
      ) : (
        <main>
          <Hero />
          <About />
          <Experience />
          <Work />
        </main>
      )}
      <Contact />
    </>
  )
}
