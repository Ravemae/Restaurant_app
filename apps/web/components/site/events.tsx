import Image from "next/image"
import { ArrowRight } from "lucide-react"

import { GoldButton } from "@/components/site/cta"
import { eventTypes, planEventUrl } from "@/lib/site-config"

export function Events() {
  return (
    <section id="events" className="relative isolate overflow-hidden">
      <Image
        src="/images/events-wide.jpg"
        alt="A long banquet table set with florals and candles beside the pool"
        fill
        sizes="100vw"
        className="-z-20 object-cover object-center"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-espresso/95 via-espresso/80 to-espresso/45" />

      <div className="mx-auto max-w-[1400px] px-5 py-16 lg:px-10 lg:py-20">
        <div className="max-w-lg">
          <h2 className="ch-display text-3xl text-[#f6ead6] sm:text-4xl">
            Host your next event
          </h2>

          <ul className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
            {eventTypes.map((type, i) => (
              <li
                key={type}
                className="flex items-center gap-3 text-[0.72rem] tracking-[0.12em] text-gold-soft uppercase"
              >
                {i > 0 && <span aria-hidden className="text-gold/50">&bull;</span>}
                {type}
              </li>
            ))}
          </ul>

          <p className="mt-5 max-w-md text-sm leading-relaxed text-sand/80">
            Let us make your special moments unforgettable. We cater for private
            parties, events and weddings.
          </p>

          <GoldButton
            href={planEventUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-8"
          >
            Plan your event
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
          </GoldButton>
        </div>
      </div>
    </section>
  )
}
