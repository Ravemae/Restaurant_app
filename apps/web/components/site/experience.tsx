import Image from "next/image"

import { cn } from "@workspace/ui/lib/utils"
import { PalmDecor } from "@/components/site/brand"
import { ArrowLink, SectionHeading } from "@/components/site/cta"
import { experiences } from "@/lib/site-config"

/**
 * Staggered offsets that give the card row its loose, hand-placed rhythm on
 * large screens. Index-aligned with `experiences`.
 */
const offsets = ["lg:mt-0", "lg:mt-7", "lg:mt-2", "lg:mt-9", "lg:mt-4"]

export function Experience() {
  return (
    <section
      id="experience"
      className="relative isolate overflow-hidden bg-sand py-20 lg:py-24"
    >
      <PalmDecor className="absolute -top-16 -left-24 w-[300px] text-ink/[0.055]" />
      <PalmDecor
        flip
        className="absolute -right-24 -bottom-24 w-[340px] text-ink/[0.05]"
      />

      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:gap-14 lg:px-10">
        <div className="lg:pt-4">
          <SectionHeading
            eyebrow="More than a restaurant"
            title={
              <>
                A Complete
                <br />
                Experience
              </>
            }
          />

          <p className="mt-5 max-w-sm text-sm leading-relaxed text-ink-soft">
            Food, drinks, fitness, relaxation and celebrations — all in one
            place.
          </p>

          <p className="mt-6 font-script text-3xl text-gold-deep">
            Same Great Vibes.
          </p>

          <ArrowLink href="#menu" className="mt-8 text-ink">
            Discover The Clubhouse
          </ArrowLink>
        </div>

        {/* Horizontal scroll on small screens, staggered grid from lg up. */}
        <ul className="ch-no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-5 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
          {experiences.map((card, i) => (
            <li
              key={card.title}
              className={cn(
                "w-[62vw] shrink-0 snap-start sm:w-[38vw] lg:w-auto",
                offsets[i]
              )}
            >
              <article
                className={cn(
                  "group relative h-[330px] overflow-hidden rounded-xl lg:h-[370px]",
                  "shadow-[0_18px_40px_-24px_rgba(27,20,12,0.6)]",
                  card.tone === "cream" && "bg-card ring-1 ring-ink/10"
                )}
              >
                {card.tone === "photo" ? (
                  <>
                    <Image
                      src={card.image}
                      alt={`${card.title} at The Clubhouse`}
                      fill
                      sizes="(max-width: 1024px) 62vw, 18vw"
                      style={{ objectPosition: card.focus }}
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <h3 className="ch-display text-xl text-white">
                        {card.title}
                      </h3>
                      <p className="mt-1.5 text-[0.78rem] leading-snug text-white/80">
                        {card.description}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    {/* The events card keeps a photo up top and a cream footer,
                        matching the odd-one-out treatment in the brand mockup. */}
                    <div className="relative h-[58%]">
                      <Image
                        src={card.image}
                        alt={`${card.title} at The Clubhouse`}
                        fill
                        sizes="(max-width: 1024px) 62vw, 18vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="ch-display text-xl text-ink">
                        {card.title}
                      </h3>
                      <p className="mt-1.5 text-[0.78rem] leading-snug text-ink-soft">
                        {card.description}
                      </p>
                    </div>
                  </>
                )}
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
