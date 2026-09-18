import { MapPin, Phone } from "lucide-react"

import { WhatsAppIcon } from "@/components/site/brand"
import { chatUrl, site } from "@/lib/site-config"

/** Keyless Google Maps embed — no API key or billing account required. */
const mapEmbedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
  "TAK Continental Estate, Aliyu Mohammed Road, Life Camp, Abuja"
)}&z=15&output=embed`

export function FindUs() {
  return (
    <section id="contact" className="bg-sand-light py-16 lg:py-20">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,0.9fr)_minmax(0,0.9fr)] lg:gap-8 lg:px-10">
        <div>
          <h2 className="ch-display text-2xl text-ink">
            Find us at
            <br />
            The Clubhouse
          </h2>
          <address className="mt-5 flex gap-2.5 text-sm leading-relaxed text-ink-soft not-italic">
            <MapPin className="mt-0.5 size-4 shrink-0 text-gold-deep" />
            <span>
              {site.address.line1}
              <br />
              <span className="text-ink-soft/75">{site.address.line2}</span>
              <br />
              {site.address.line3}
              <br />
              {site.address.line4}
            </span>
          </address>
        </div>

        {/* The branded panel sits behind the iframe, so the card still reads as
            a map if Google's embed is slow, blocked or offline. */}
        <div className="relative isolate min-h-[200px] overflow-hidden rounded-xl bg-sand ring-1 ring-ink/10">
          <div className="absolute inset-0 -z-10 grid place-items-center gap-2 text-center">
            <MapPin className="size-6 text-gold-deep/50" />
          </div>
          <iframe
            src={mapEmbedSrc}
            title={`Map showing ${site.name} in Life Camp, Abuja`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 size-full border-0"
          />
          <a
            href={site.mapsUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="absolute right-2 bottom-2 rounded-full bg-espresso/90 px-3 py-1.5 text-[0.62rem] font-semibold tracking-[0.12em] text-sand-light uppercase backdrop-blur transition-colors hover:bg-espresso"
          >
            Open in Maps
          </a>
        </div>

        <div className="lg:border-l lg:border-ink/12 lg:pl-8">
          <h3 className="ch-eyebrow text-ink-soft">Get in touch</h3>
          <ul className="mt-4 space-y-1.5">
            {site.phones.map((phone) => (
              <li key={phone}>
                <a
                  href={`tel:+234${phone.replace(/\D/g, "").slice(1)}`}
                  className="flex items-center gap-2.5 text-sm font-medium text-ink transition-colors hover:text-gold-deep"
                >
                  <Phone className="size-4 text-gold-deep" />
                  {phone}
                </a>
              </li>
            ))}
          </ul>

          <a
            href={chatUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-5 inline-flex items-start gap-2.5 text-sm leading-snug text-ink transition-colors hover:text-gold-deep"
          >
            <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-[#25D366] text-white">
              <WhatsAppIcon className="size-4" />
            </span>
            <span>
              Chat on WhatsApp
              <br />
              <span className="text-ink-soft">for reservations</span>
            </span>
          </a>
        </div>

        <div className="lg:border-l lg:border-ink/12 lg:pl-8">
          <h3 className="ch-eyebrow text-ink-soft">Opening hours</h3>
          <dl className="mt-4 space-y-4">
            {site.hours.map((group) => (
              <div key={group.label}>
                <dt className="text-sm font-semibold text-ink">{group.label}</dt>
                {group.rows.map((row) => (
                  <dd
                    key={row.days}
                    className="mt-0.5 text-[0.82rem] text-ink-soft"
                  >
                    {row.days}: {row.time}
                  </dd>
                ))}
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
