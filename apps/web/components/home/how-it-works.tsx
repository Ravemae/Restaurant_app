"use client"

import * as React from "react"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

import {
  IsoconCart,
  IsoconMenu,
  IsoconPay,
  IsoconTrack,
} from "@workspace/ui/icons/isocons"

gsap.registerPlugin(useGSAP, ScrollTrigger)

const steps = [
  {
    step: "01",
    title: "Browse",
    description:
      "Explore 60 Nigerian dishes across staples, swallows, soups, grills, and drinks.",
    Icon: IsoconMenu,
  },
  {
    step: "02",
    title: "Add to cart",
    description:
      "Pick your swallow, protein, portion, and spice level in seconds.",
    Icon: IsoconCart,
  },
  {
    step: "03",
    title: "Pay",
    description:
      "Choose pickup, delivery, or dine-in and pay securely with Flutterwave.",
    Icon: IsoconPay,
  },
  {
    step: "04",
    title: "Track & enjoy",
    description:
      "Follow every kitchen update live until your meal arrives hot.",
    Icon: IsoconTrack,
  },
] as const

export function HowItWorks() {
  const sectionRef = React.useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const root = sectionRef.current
      if (!root) return
      const line = root.querySelector<SVGPathElement>("[data-how-line]")
      if (!line) return

      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const length = line.getTotalLength()
        gsap.set(line, { strokeDasharray: length, strokeDashoffset: length })
        gsap.to(line, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top 75%",
            end: "center 55%",
            scrub: true,
          },
        })
      })

      return () => mm.revert()
    },
    { scope: sectionRef }
  )

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="bg-sun-200 py-fib-13u text-ink dark:bg-green-950 dark:text-sun-100"
    >
      <div className="mx-auto max-w-[1240px] px-fib-2u lg:px-fib-3u">
        <div className="fib-grid items-end">
          <div className="col-span-5 lg:col-span-5">
            <p className="text-fib-13 font-bold tracking-wider text-green-700 uppercase dark:text-yellow-500">
              Simple ordering
            </p>
            <h2
              id="how-it-works-heading"
              className="mt-fib-1u text-fib-55 font-bold text-ink dark:text-sun-100"
            >
              How it{" "}
              <span className="font-script-accent text-yellow-800 dark:text-yellow-500">works</span>
            </h2>
          </div>

          <p className="col-span-5 text-base text-ink-soft md:col-span-8 lg:col-span-8 dark:text-sun-200/90">
            Order multiple Nigerian dishes in under two minutes, with live
            kitchen updates from confirmation to pickup or delivery.
          </p>
        </div>

        <div className="relative mt-fib-8u">
          {/* Connecting line that draws itself on scroll (desktop) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 40"
            fill="none"
            className="pointer-events-none absolute top-11 left-[12%] hidden h-10 w-[76%] lg:block"
          >
            <path
              data-how-line=""
              d="M 0 20 Q 250 2 500 20 T 1000 20"
              stroke="var(--green-700)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>

          <ol className="relative grid gap-fib-3u sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ step, title, description, Icon }) => (
              <li
                key={step}
                className="group flex flex-col gap-fib-2u rounded-lg border border-line bg-sun-50 p-fib-3u shadow-warm-sm dark:border-green-700/40 dark:bg-card"
              >
                <div className="flex items-center justify-between">
                  <Icon size={89} />
                  <span className="font-display text-fib-21 font-bold text-green-700 dark:text-yellow-500">
                    {step}
                  </span>
                </div>
                <h3 className="text-fib-21 font-bold text-foreground">{title}</h3>
                <p className="text-fib-13 text-muted-foreground">{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
