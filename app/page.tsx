import Navigation from "@/components/sections/navigation"
import Hero from "@/components/sections/hero"
import About from "@/components/sections/about"
import Skills from "@/components/sections/skills"
import Experience from "@/components/sections/experience"
import Projects from "@/components/sections/projects"
import Education from "@/components/sections/education"
import Contact from "@/components/sections/contact"
import Footer from "@/components/sections/footer"
import GalaxyBackground from "@/components/galaxy-background"
import ScrollStory from "@/components/scroll-story"

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground relative">
      <GalaxyBackground />
      <ScrollStory />
      <Navigation />
      <Hero />
      <About />
      <Skills />
      <Experience />
      <Projects />
      <Education />
      <Contact />
      <Footer />
    </main>
  )
}
