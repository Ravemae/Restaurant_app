import { MapPin, Phone } from "lucide-react"

import { PalmBackdrop, WhatsAppIcon } from "@/components/site/brand"
import { ArrowLink } from "@/components/site/cta"
import { chatUrl, site } from "@/lib/site-config"

export function FindUs() {
  return (
    <section
      id="contact"
      className="ch-section-y-sm relative isolate overflow-hidden bg-sand-light"
    >
      <PalmBackdrop />

      <div className="ch-container grid gap-10 px-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10 lg:px-10">
        <div>
          <h2 className="ch-display ch-fs-md text-ink">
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

          <ArrowLink
            href={site.mapsUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="mt-6 text-ink"
          >
            Get directions
          </ArrowLink>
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
