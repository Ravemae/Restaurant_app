"use client"

import * as React from "react"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"

import { MOTION } from "@/lib/motion"

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)

export function SectionHeadlineReveal({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const ref = React.useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const heading = el.querySelector<HTMLElement>("h2")
      if (!heading) return

      const mm = gsap.matchMedia()
      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { reduce } = context.conditions ?? {}
          if (reduce) return

          const split = SplitText.create(heading, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
          })

          gsap.from(split.lines, {
            yPercent: 110,
            duration: MOTION.duration.scene,
            ease: MOTION.ease.out,
            stagger: MOTION.stagger.item,
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              once: true,
            },
          })

          return () => {
            split.revert()
          }
        }
      )

      return () => mm.revert()
    },
    { scope: ref }
  )

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
