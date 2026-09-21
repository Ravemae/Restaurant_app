import Image from "next/image"

import imgGymWide from "@public/images/gym-wide.jpg"
import { ArrowRight, Check } from "lucide-react"

import { GoldButton } from "@/components/site/cta"
import { enquireGymUrl, gymFeatures } from "@/lib/site-config"

export function Gym() {
  return (
    <section id="gym" className="grid lg:grid-cols-[1.15fr_1fr]">
      <div className="relative min-h-[300px] lg:min-h-[420px]">
        <Image
          src={imgGymWide}
          alt="The Clubhouse gym floor with strength machines, free weights and mirrored walls"
          fill
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/35 to-transparent" />
      </div>

      <div className="relative isolate overflow-hidden bg-bark px-5 py-11 sm:px-10 sm:py-12 lg:py-14">
        {/* Cream arc bleeding in from the right, carrying the script line. */}
        <div className="absolute -top-10 -right-24 -z-10 hidden h-[calc(100%+5rem)] w-[260px] rounded-l-full bg-sand/90 xl:block" />

        <div className="xl:max-w-sm">
          <h2 className="ch-display ch-fs-md text-[#f6ead6]">
            Train at
            <br />
            The Clubhouse
          </h2>

          <ul className="mt-6 space-y-2.5">
            {gymFeatures.map((feature) => (
              <li
                key={feature}
                className="flex items-center gap-2.5 text-sm text-sand/85"
              >
                <Check className="size-4 shrink-0 text-gold-soft" />
                {feature}
              </li>
            ))}
          </ul>

          <GoldButton
            href={enquireGymUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-8"
          >
            Enquire about the gym
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
          </GoldButton>
        </div>

        <p className="mt-9 font-script text-[1.6rem] leading-tight text-gold-soft sm:mt-10 sm:text-[1.75rem] xl:absolute xl:top-1/2 xl:right-4 xl:mt-0 xl:-translate-y-1/2 xl:text-right xl:text-ink/80">
          A Healthier
          <br />
          Happier You
        </p>
      </div>
    </section>
  )
}
