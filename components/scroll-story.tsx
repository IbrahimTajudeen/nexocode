"use client"

import { useEffect, useState } from "react"
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion"

const chapters = [
  { id: "hero", label: "Introduction" },
  { id: "about", label: "About" },
  { id: "skills", label: "Expertise" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Selected work" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
]

export default function ScrollStory() {
  const [activeChapter, setActiveChapter] = useState(chapters[0].id)
  const { scrollYProgress } = useScroll()
  const prefersReducedMotion = useReducedMotion()
  const activeIndex = chapters.findIndex((chapter) => chapter.id === activeChapter)
  const currentChapter = chapters[activeIndex] ?? chapters[0]
  const progress = useSpring(scrollYProgress, {
    stiffness: prefersReducedMotion ? 1000 : 100,
    damping: prefersReducedMotion ? 100 : 30,
    restDelta: 0.001,
  })

  useEffect(() => {
    const sections = chapters
      .map(({ id }) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null)

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

        if (visibleSections[0]) {
          setActiveChapter(visibleSections[0].target.id)
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.1, 0.25, 0.5] }
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-[60] h-0.5 bg-border/50" aria-hidden="true">
        <motion.div
          className="h-full origin-left bg-primary"
          style={{ scaleX: progress }}
        />
      </div>

      <nav
        aria-label="Page chapters"
        className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 lg:block"
      >
        <div className="rounded-full border border-border/70 bg-background/75 p-2 shadow-lg backdrop-blur-md">
          <div className="flex flex-col gap-2">
            {chapters.map((chapter, index) => {
              const isActive = activeChapter === chapter.id

              return (
                <a
                  key={chapter.id}
                  href={`#${chapter.id}`}
                  aria-label={`${index + 1}. ${chapter.label}`}
                  aria-current={isActive ? "location" : undefined}
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-mono transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary/80 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {String(index + 1).padStart(2, "0")}
                </a>
              )
            })}
          </div>
        </div>
        <motion.span
          aria-hidden="true"
          initial={{ opacity: 0, x: 6 }}
          animate={{ opacity: 1, x: 0, top: 24 + activeIndex * 40 }}
          transition={{
            type: "spring",
            stiffness: prefersReducedMotion ? 1000 : 300,
            damping: prefersReducedMotion ? 100 : 30,
          }}
          className="pointer-events-none absolute right-full mr-3 -translate-y-1/2 whitespace-nowrap px-2 text-[10px] font-medium text-primary drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]"
        >
          {currentChapter.label}
        </motion.span>
      </nav>

      <a
        href={`#${currentChapter.id}`}
        aria-label={`Current chapter ${activeIndex + 1} of ${chapters.length}: ${currentChapter.label}`}
        className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border/70 bg-background/85 px-3 py-2 text-[10px] font-medium text-foreground shadow-lg backdrop-blur-md lg:hidden"
      >
        <span className="font-mono text-primary">
          {String(activeIndex + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}
        </span>
        <span className="h-3 w-px bg-border" aria-hidden="true" />
        <span>{currentChapter.label}</span>
      </a>
    </>
  )
}
