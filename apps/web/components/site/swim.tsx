import Image from "next/image"

import imgSwimPool from "@public/images/swim-pool.jpg"
import { ArrowRight } from "lucide-react"

import { GoldButton } from "@/components/site/cta"
import { reserveUrl, swimFeatures } from "@/lib/site-config"

export function Swim() {
  return (
    <section id="swim" className="relative isolate overflow-hidden">
      <Image
        src={imgSwimPool}
        alt="The Clubhouse outdoor pool lit blue at night, with the restaurant, thatched bar and gym around it"
        fill
        sizes="100vw"
        className="-z-20 object-cover object-center"
      />

      {/* The pool sits centre-right in the frame, so the copy is anchored
          bottom-left behind a scrim that leaves the water visible. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-espresso/95 via-espresso/45 to-espresso/20" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-espresso/85 via-espresso/25 to-transparent" />

      <div className="ch-container flex min-h-[480px] items-end px-5 py-14 sm:py-16 lg:min-h-[560px] lg:px-10 lg:py-20">
        <div className="max-w-lg">
          <p className="ch-eyebrow text-gold-soft">The pool</p>

          <h2 className="ch-display ch-fs-lg mt-3 text-[#f6ead6]">
            Swim. Lounge.
            <br />
            Unwind.
          </h2>

          <p className="mt-5 max-w-md text-sm leading-relaxed text-sand/85">
            The pool sits at the heart of The Clubhouse, framed by palms with the
            restaurant on one side and the gym on the other. Swim through the
            afternoon, then stay for dinner at the water&apos;s edge.
          </p>

          <ul className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
            {swimFeatures.map((feature, i, list) => (
              <li
                key={feature}
                className="flex items-center gap-3 text-[0.72rem] tracking-[0.12em] text-gold-soft uppercase"
              >
                {feature}
                {/* Separator trails its own item, so a wrapped line never
                    begins with a stray bullet. */}
                {i < list.length - 1 && (
                  <span aria-hidden className="text-gold/50">&bull;</span>
                )}
              </li>
            ))}
          </ul>

          <GoldButton
            href={reserveUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-8"
          >
            Reserve a table
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
          </GoldButton>
        </div>
      </div>
    </section>
  )
}
