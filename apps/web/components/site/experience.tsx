import Image from "next/image"

import { cn } from "@workspace/ui/lib/utils"
import { PalmBackdrop } from "@/components/site/brand"
import { ArrowLink, SectionHeading } from "@/components/site/cta"
import { Marquee } from "@/components/site/marquee"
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
      className="ch-section-y relative isolate overflow-hidden bg-sand"
    >
      <PalmBackdrop />

      <div className="ch-container grid gap-10 px-5 sm:gap-12 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:gap-14 lg:px-10">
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

        {/* The row drifts sideways on its own and bleeds off both edges, so it
            reads as a continuous strip rather than a row that ran out of room.
            Hovering pauses it; a tap-and-hold does the same on touch. */}
        <Marquee
          items={experiences}
          itemKey={(card) => card.title}
          seconds={46}
          className="min-w-0 -mx-5 lg:-mr-10 lg:ml-0"
          itemClassName={(i) =>
            cn("w-[72vw] max-w-[320px] sm:w-[44vw] lg:w-[260px]", offsets[i])
          }
        >
          {(card) => (
            <article
              className={cn(
                "group relative h-[320px] overflow-hidden rounded-xl sm:h-[340px] lg:h-[370px]",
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
                    sizes="(max-width: 1024px) 72vw, 260px"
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
                      sizes="(max-width: 1024px) 72vw, 260px"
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
          )}
        </Marquee>
      </div>
    </section>
  )
}
