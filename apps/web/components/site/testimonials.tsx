"use client"

import type { CSSProperties } from "react"
import { useCallback, useEffect, useRef, useState } from "react"

import { cn } from "@workspace/ui/lib/utils"
import { PalmBackdrop, Stars } from "@/components/site/brand"
import { CarouselButton } from "@/components/site/cta"
import { testimonials } from "@/lib/site-config"

/** How long a review rests before the track slides on. */
const AUTOPLAY_MS = 4500
/** Must match the transition on `.ch-slider-track`. */
const SLIDE_MS = 650

export function Testimonials() {
  const total = testimonials.length

  // The track holds two copies of the list. `index` counts cards from the
  // left, 0…total; at `total` the track sits on the duplicate copy, which
  // looks identical to 0 — so we snap back there with the transition off and
  // the loop never shows a seam or a rewind.
  const [index, setIndex] = useState(0)
  const [animate, setAnimate] = useState(true)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)
  const snapping = useRef(false)

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReduced(query.matches)
    sync()
    query.addEventListener("change", sync)
    return () => query.removeEventListener("change", sync)
  }, [])

  // One step right. Never past the duplicate copy: `total` is the parking
  // spot the snap-back below resets from, so taps during those few hundred
  // milliseconds are absorbed instead of running off the end of the track.
  const next = useCallback(
    () => setIndex((i) => (i >= total ? total : i + 1)),
    [total]
  )

  // Auto-advance, unless the guest is reading (hover/focus), the tab is in the
  // background, or they have asked for reduced motion.
  useEffect(() => {
    if (paused || reduced) return
    const id = window.setInterval(() => {
      if (!document.hidden) next()
    }, AUTOPLAY_MS)
    return () => window.clearInterval(id)
  }, [paused, reduced, next])

  // Reached the duplicate copy: wait out the slide, then jump back silently.
  useEffect(() => {
    if (index !== total) return
    const id = window.setTimeout(() => {
      setAnimate(false)
      setIndex(0)
    }, SLIDE_MS)
    return () => window.clearTimeout(id)
  }, [index, total])

  // Re-arm the transition on the frame after a silent jump has painted.
  useEffect(() => {
    if (animate) return
    const id = requestAnimationFrame(() => setAnimate(true))
    return () => cancelAnimationFrame(id)
  }, [animate])

  /**
   * Re-enter from the duplicate copy — which sits exactly where card 0 does —
   * with the transition switched off, then slide from there to `to`. That is
   * what makes "previous" from the first card, and any jump made while the
   * track is parked on the copy, move the short way round.
   */
  const jump = useCallback(
    (to: number) => {
      snapping.current = true
      setAnimate(false)
      setIndex(total)
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setAnimate(true)
          setIndex(to)
          snapping.current = false
        })
      )
    },
    [total]
  )

  const prev = useCallback(() => {
    if (snapping.current) return
    if (index > 0) setIndex(index - 1)
    else jump(total - 1)
  }, [index, jump, total])

  const goTo = useCallback(
    (to: number) => {
      if (snapping.current) return
      if (index >= total) jump(to)
      else setIndex(to)
    },
    [index, jump, total]
  )

  const active = index % total
  const cards = [...testimonials, ...testimonials]

  return (
    <section
      className="ch-section-y relative isolate overflow-hidden bg-sand"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <PalmBackdrop />

      <div className="ch-container px-5 lg:px-10">
        <div className="text-center">
          <p className="ch-eyebrow text-ink-soft">What our guests say</p>
          <h2 className="ch-fs-lg mt-3 font-display font-bold text-ink">
            Real People. Real Experiences.
          </h2>
        </div>

        <div className="mt-10 flex items-center gap-4 sm:mt-12 lg:gap-6">
          <CarouselButton
            direction="prev"
            onClick={prev}
            className="hidden lg:grid"
          />

          <div
            // The -mx-2 pairs with each card's px-2 so the outer cards line up
            // with the section gutter while the gaps stay even.
            className="-mx-2 min-w-0 flex-1 overflow-hidden"
            aria-roledescription="carousel"
            aria-label="Guest reviews"
          >
            <ul
              className="ch-slider-track"
              data-animate={animate ? "true" : "false"}
              style={{ "--ch-i": index } as CSSProperties}
            >
              {cards.map((item, i) => (
                <li
                  key={`${i < total ? "a" : "b"}-${item.name}`}
                  className="ch-slider-item px-2"
                  // Only the first copy is read out; the rest is duplication.
                  aria-hidden={i >= total || undefined}
                >
                  <figure className="flex h-full flex-col items-center rounded-xl bg-card px-5 py-7 text-center ring-1 ring-ink/8 sm:px-6 sm:py-8">
                    <Stars />
                    <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink-soft">
                      &ldquo;{item.quote}&rdquo;
                    </blockquote>
                    <figcaption className="mt-5">
                      <p className="font-display text-sm font-bold text-ink">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-[0.66rem] text-ink-soft/70">
                        {item.note}
                      </p>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>

          <CarouselButton
            direction="next"
            onClick={next}
            className="hidden lg:grid"
          />
        </div>

        <div className="mt-8 flex items-center justify-center gap-4">
          <CarouselButton direction="prev" onClick={prev} className="lg:hidden" />
          <div className="flex gap-2">
            {testimonials.map((item, i) => (
              <button
                key={item.name}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show review ${i + 1}`}
                aria-current={i === active}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === active ? "w-5 bg-gold-deep" : "w-1.5 bg-ink/20"
                )}
              />
            ))}
          </div>
          <CarouselButton direction="next" onClick={next} className="lg:hidden" />
        </div>
      </div>
    </section>
  )
}
