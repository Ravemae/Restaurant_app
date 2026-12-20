"use client"

import * as React from "react"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"

import { MOTION } from "@/lib/motion"

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)

const INTRO_SESSION_KEY = "hero_intro_played_v1"

export function HeroSceneClient({
  children,
}: {
  children: React.ReactNode
}) {
  const scopeRef = React.useRef<HTMLElement>(null)
  const [paused, setPaused] = React.useState(false)

  // Pause idle plate float when hero is offscreen or tab is hidden.
  React.useEffect(() => {
    const el = scopeRef.current
    if (!el) return

    let inView = true
    const sync = () => setPaused(!inView || document.hidden)

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) {
          inView = entry.isIntersecting
          sync()
        }
      },
      { threshold: 0.05 }
    )

    observer.observe(el)
    document.addEventListener("visibilitychange", sync)
    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", sync)
    }
  }, [])

  useGSAP(
    () => {
      const root = scopeRef.current
      if (!root) return

      let alreadyPlayed = false
      try {
        alreadyPlayed = window.sessionStorage.getItem(INTRO_SESSION_KEY) === "1"
      } catch {
        alreadyPlayed = false
      }

      const mm = gsap.matchMedia()

      mm.add(
        {
          desktop:
            "(prefers-reduced-motion: no-preference) and (min-width: 1024px)",
          mobile:
            "(prefers-reduced-motion: no-preference) and (max-width: 1023px)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { desktop, reduce } = context.conditions ?? {}
          const headline = root.querySelector<HTMLElement>("[data-hero-headline]")
          const subitems = root.querySelectorAll<HTMLElement>("[data-hero-sub]")
          const table = root.querySelector<HTMLElement>("[data-hero-table]")
          const plates = root.querySelectorAll<HTMLElement>("[data-hero-plate]")

          if (reduce || alreadyPlayed) {
            gsap.set([table, ...Array.from(plates), ...Array.from(subitems)], {
              clearProps: "transform,opacity",
            })
            return
          }

          let split: SplitText | undefined
          const tl = gsap.timeline({
            defaults: { ease: MOTION.ease.out },
            onComplete: () => {
              try {
                window.sessionStorage.setItem(INTRO_SESSION_KEY, "1")
              } catch {
                // Ignore storage errors in private browsing.
              }
            },
          })

          if (headline) {
            split = SplitText.create(headline, {
              type: "lines",
              mask: "lines",
              autoSplit: true,
            })
            tl.from(
              split.lines,
              {
                yPercent: 110,
                duration: MOTION.duration.scene,
                stagger: MOTION.stagger.item,
              },
              0.2
            )
          }

          if (subitems.length > 0) {
            tl.from(
              subitems,
              {
                opacity: 0,
                y: desktop ? MOTION.distance.small : 13,
                duration: MOTION.duration.slow,
                stagger: MOTION.stagger.word,
              },
              0.45
            )
          }

          if (table) {
            tl.from(
              table,
              {
                xPercent: desktop ? 18 : 10,
                yPercent: desktop ? -8 : 6,
                opacity: 0,
                duration: MOTION.duration.scene,
              },
              0.1
            )
          }

          if (plates.length > 0) {
            tl.from(
              plates,
              {
                scale: 1.15,
                opacity: 0,
                duration: MOTION.duration.base,
                ease: MOTION.ease.pop,
                stagger: desktop ? MOTION.stagger.item : MOTION.stagger.word,
              },
              0.45
            )
          }

          // Desktop-only scroll parallax on the table and plates.
          if (desktop && table) {
            gsap.to(table, {
              yPercent: -10,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: "top top",
                end: "bottom top",
                scrub: true,
              },
            })
          }

          return () => {
            split?.revert()
          }
        }
      )

      return () => {
        mm.revert()
      }
    },
    { scope: scopeRef }
  )

  return (
    <section
      ref={scopeRef}
      id="top"
      data-hero-paused={paused ? "true" : undefined}
      className="relative isolate flex min-h-[100svh] flex-col justify-center overflow-hidden bg-cream-200 pt-fib-13u pb-fib-8u dark:bg-green-950"
    >
      {children}
    </section>
  )
}
