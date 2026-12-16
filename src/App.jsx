import Nav from './components/Nav'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import About from './components/About'
import Experience from './components/Experience'
import Work from './components/Work'
import Recognition from './components/Recognition'
import Contact from './components/Contact'

export default function App() {
  return (
    <>
      <a href="#about" className="skip-link">Skip to content</a>
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <About />
        <Experience />
        <Work />
        <Recognition />
      </main>
      <Contact />
    </>
  )
}
