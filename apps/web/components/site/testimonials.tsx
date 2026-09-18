"use client"

import { useState } from "react"

import { cn } from "@workspace/ui/lib/utils"
import { PalmDecor, Stars } from "@/components/site/brand"
import { CarouselButton } from "@/components/site/cta"
import { testimonials } from "@/lib/site-config"

export function Testimonials() {
  // `start` is the index of the leftmost visible card; three show at a time on
  // desktop, and the list wraps around in both directions.
  const [start, setStart] = useState(0)
  const total = testimonials.length

  const move = (dir: 1 | -1) => setStart((s) => (s + dir + total) % total)

  const visible = [0, 1, 2].map((offset) => ({
    ...testimonials[(start + offset) % total]!,
    key: (start + offset) % total,
  }))

  return (
    <section className="relative isolate overflow-hidden bg-sand py-20 lg:py-24">
      <PalmDecor className="absolute -bottom-20 -left-24 w-[300px] text-ink/[0.05]" />
      <PalmDecor
        flip
        className="absolute -top-20 -right-24 w-[300px] text-ink/[0.05]"
      />

      <div className="mx-auto max-w-[1400px] px-5 lg:px-10">
        <div className="text-center">
          <p className="ch-eyebrow text-ink-soft">What our guests say</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">
            Real People. Real Experiences.
          </h2>
        </div>

        <div className="mt-12 flex items-center gap-4 lg:gap-6">
          <CarouselButton
            direction="prev"
            onClick={() => move(-1)}
            className="hidden lg:grid"
          />

          <ul className="grid flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item, i) => (
              <li
                key={item.key}
                className={cn(
                  // Only the first card shows below sm; two below lg.
                  i === 1 && "hidden sm:block",
                  i === 2 && "hidden lg:block"
                )}
              >
                <figure className="flex h-full flex-col items-center rounded-xl bg-card px-6 py-8 text-center ring-1 ring-ink/8">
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

          <CarouselButton
            direction="next"
            onClick={() => move(1)}
            className="hidden lg:grid"
          />
        </div>

        <div className="mt-8 flex items-center justify-center gap-4">
          <CarouselButton direction="prev" onClick={() => move(-1)} className="lg:hidden" />
          <div className="flex gap-2">
            {testimonials.map((item, i) => (
              <button
                key={item.name}
                type="button"
                onClick={() => setStart(i)}
                aria-label={`Show review ${i + 1}`}
                aria-current={i === start}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === start ? "w-5 bg-gold-deep" : "w-1.5 bg-ink/20"
                )}
              />
            ))}
          </div>
          <CarouselButton direction="next" onClick={() => move(1)} className="lg:hidden" />
        </div>
      </div>
    </section>
  )
}
