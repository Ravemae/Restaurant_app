import Image from "next/image"
import Link from "next/link"
import { ArrowRight, MapPin } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import { WhatsAppIcon } from "@/components/site/brand"
import {
  HERO_PLATES_DESKTOP,
  HERO_PLATES_MOBILE,
  type HeroPlate,
} from "@/lib/hero-layout"
import { reserveUrl, site } from "@/lib/site-config"

import { HeroSceneClient } from "./hero-scene.client"
import "./hero.css"

function PlateDisc({
  plate,
  className,
}: {
  plate: HeroPlate
  className?: string
}) {
  return (
    <Link
      href={`/dish/${plate.slug}`}
      aria-label={`View ${plate.name}`}
      data-hero-plate=""
      style={{
        left: `${plate.x}%`,
        top: `${plate.y}%`,
        width: `${plate.size}%`,
        transform: `translate(-50%, -50%) rotate(${plate.rotate}deg)`,
      }}
      className={cn(
        "group hero-plate-shadow absolute aspect-square rounded-full transition-transform duration-200 hover:z-20 hover:scale-105 focus-visible:z-20 focus-visible:ring-3 focus-visible:ring-yellow-500 focus-visible:outline-none motion-reduce:transition-none",
        className
      )}
    >
      <div
        className={cn(
          "relative size-full overflow-hidden rounded-full border-2 border-cream-100/80 bg-cream-100",
          plate.idle && "hero-plate-idle"
        )}
      >
        {plate.image ? (
          <Image
            src={plate.image}
            alt=""
            fill
            priority={Boolean(plate.priority)}
            sizes="(max-width: 1024px) 36vw, 22vw"
            className="object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-cream-200 p-2 text-center font-display text-[0.65rem] leading-tight font-bold text-ink">
            {plate.name}
          </div>
        )}
      </div>

      {/* Hover / focus label */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-sm bg-cream-100 px-fib-1u py-0.5 font-display text-[0.6875rem] font-bold whitespace-nowrap text-ink opacity-0 shadow-warm-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
      >
        {plate.name}
      </span>
    </Link>
  )
}

export function Hero() {
  return (
    <HeroSceneClient>
      <div className="mx-auto w-full max-w-[1400px] px-fib-2u lg:px-fib-5u">
        <div className="fib-grid items-center">
          {/* Columns 1-5: Copy and primary yellow CTA */}
          <div className="col-span-5 space-y-fib-3u lg:col-span-5">
            <p
              data-hero-sub=""
              className="text-fib-13 font-semibold tracking-[0.2em] text-green-700 uppercase dark:text-yellow-500"
            >
              {site.name}
            </p>

            <h1
              data-hero-headline=""
              className="text-fib-89 font-extrabold tracking-tight text-green-950 dark:text-cream-100"
            >
              Fresh Nigerian Food
            </h1>

            <p
              data-hero-sub=""
              className="max-w-md text-base text-ink-soft dark:text-cream-200/90"
            >
              {site.tagline}. Order smoky jollof, rich soups, swallows, and
              grills for pickup, delivery, or dine-in.
            </p>

            <div
              data-hero-sub=""
              className="flex flex-wrap items-center gap-fib-2u pt-fib-1u"
            >
              <Link
                href="/menu"
                className="inline-flex min-h-11 items-center gap-fib-1u rounded-md bg-yellow-500 px-fib-3u py-fib-1u font-display text-sm font-bold text-ink shadow-warm-sm transition-colors hover:bg-yellow-600 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
              >
                Explore the menu
                <ArrowRight className="size-4" />
              </Link>

              <a
                href={reserveUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex min-h-11 items-center gap-fib-1u rounded-md bg-green-700 px-fib-3u py-fib-1u font-display text-sm font-semibold text-white shadow-warm-sm transition-colors hover:bg-green-950 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
              >
                <WhatsAppIcon className="size-4" />
                Reserve a table
              </a>
            </div>

            <div
              data-hero-sub=""
              className="flex flex-wrap items-center justify-between gap-fib-2u border-t border-line pt-fib-2u dark:border-cream-200/20"
            >
              <a
                href={site.mapsUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex min-h-11 items-center gap-fib-1u text-fib-13 font-semibold tracking-wider text-ink uppercase hover:text-green-700 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none dark:text-cream-100 dark:hover:text-yellow-500"
              >
                <MapPin className="size-4 text-green-700 dark:text-yellow-500" />
                {site.location}
              </a>
              <span className="text-fib-13 text-ink-soft dark:text-cream-200/80">
                {site.strapline}
              </span>
            </div>
          </div>

          {/* Columns 6-13: Sliding top-view table with Fibonacci spiral dishes */}
          <div className="col-span-5 mt-fib-5u md:col-span-8 lg:col-span-8 lg:mt-0">
            <div
              data-hero-table=""
              className="hero-table-cloth relative mx-auto aspect-[8/5] w-[124%] -translate-x-[10%] -rotate-6 rounded-lg border border-green-700/40 lg:w-[112%] lg:translate-x-[4%]"
            >
              {/* Desktop 13 plates */}
              <div className="hidden lg:contents">
                {HERO_PLATES_DESKTOP.map((plate) => (
                  <PlateDisc key={plate.id} plate={plate} />
                ))}
              </div>

              {/* Mobile 7 plates */}
              <div className="lg:hidden">
                {HERO_PLATES_MOBILE.map((plate) => (
                  <PlateDisc key={plate.id} plate={plate} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </HeroSceneClient>
  )
}
