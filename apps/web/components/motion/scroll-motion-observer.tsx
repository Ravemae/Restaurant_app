"use client"

import * as React from "react"
import { usePathname } from "next/navigation"

const REVEAL_SELECTOR = [
  "main article",
  "main h2",
  "main section:not(:first-child)",
  "#dish-kinds a",
].join(", ")

export function ScrollMotionObserver() {
  const pathname = usePathname()

  React.useEffect(() => {
    if (typeof window === "undefined") return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return
    }

    const targets = Array.from(
      document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR)
    )
    if (targets.length === 0) return

    const observer = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const el = entry.target as HTMLElement
          el.classList.add("reveal-visible")
          obs.unobserve(el)
        }
      },
      {
        threshold: 0.06,
        rootMargin: "0px 0px -28px 0px",
      }
    )

    const vh = window.innerHeight || 800
    let staggerIndex = 0
    for (const el of targets) {
      const rect = el.getBoundingClientRect()
      if (rect.top < vh * 0.96) {
        el.classList.add("reveal-visible")
        continue
      }
      el.classList.add("reveal-ready")
      if (el.tagName === "ARTICLE" || el.tagName === "A") {
        el.style.transitionDelay = `${(staggerIndex % 7) * 95}ms`
        staggerIndex += 1
      }
      observer.observe(el)
    }

    return () => {
      observer.disconnect()
    }
  }, [pathname])

  return null
}
