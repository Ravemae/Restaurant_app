import Image from "next/image"

import imgHeroPoolside from "@public/images/hero-poolside.jpg"
import { ArrowRight, MapPin } from "lucide-react"

import { WhatsAppIcon } from "@/components/site/brand"
import { GoldButton, OutlineButton } from "@/components/site/cta"
import { reserveUrl, site } from "@/lib/site-config"

export function Hero() {
  return (
    <section
      id="top"
      className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden"
    >
      <Image
        src={imgHeroPoolside}
        alt="The Clubhouse poolside restaurant lit up at dusk, framed by palm trees"
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover object-center"
      />

      {/* Two overlays: a left-to-right wash to hold the copy, and a bottom
          gradient so the location bar stays readable over the water. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/45 to-black/15" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-56 bg-gradient-to-t from-black/85 to-transparent" />

      <div className="ch-container px-5 pt-28 pb-7 sm:pt-32 sm:pb-8 lg:px-10 lg:pb-10">
        <div className="max-w-2xl">
          <p className="ch-eyebrow text-gold-soft">{site.name}</p>

          <h1 className="ch-display mt-4 text-[clamp(2.75rem,9vw,5.5rem)] text-white">
            Where
            <br />
            You Belong
          </h1>

          <div className="mt-5 flex items-center gap-4">
            <p className="font-display text-lg font-medium text-gold-soft sm:text-xl">
              Dine. Unwind. Train. Celebrate.
            </p>
            <span className="hidden h-px w-20 bg-gold-soft/50 sm:block" />
          </div>

          <p className="mt-5 max-w-md text-sm leading-relaxed text-white/85 sm:text-base">
            Great food. Signature drinks. A fully equipped gym. Poolside dining.
            Unforgettable moments.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8">
            <GoldButton href="#menu">
              Explore the menu
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
            </GoldButton>
            <OutlineButton
              href={reserveUrl}
              target="_blank"
              rel="noreferrer noopener"
            >
              <WhatsAppIcon />
              Reserve a table
            </OutlineButton>
          </div>
        </div>

        <div className="mt-9 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-white/15 pt-5 sm:mt-12">
          <a
            href={site.mapsUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-2 text-xs tracking-[0.12em] text-white/85 uppercase transition-colors hover:text-gold-soft"
          >
            <MapPin className="size-3.5 text-gold" />
            {site.location}
          </a>
          <p className="ch-eyebrow text-[0.62rem] text-white/70">
            {site.strapline}
          </p>
        </div>
      </div>
    </section>
  )
}
