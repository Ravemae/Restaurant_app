import { MapPin, Phone } from "lucide-react"

import {
  IsoconCart,
  IsoconDish,
  IsoconTrack,
} from "@workspace/ui/icons/isocons"
import { WhatsAppIcon } from "@/components/site/brand"
import { reserveUrl, site } from "@/lib/site-config"

const fulfilmentModes = [
  {
    title: "Pickup",
    detail: "Order ahead and collect hot from the counter.",
    Icon: IsoconCart,
  },
  {
    title: "Delivery",
    detail: "Tracked riders across local delivery zones.",
    Icon: IsoconTrack,
  },
  {
    title: "Dine-in",
    detail: "Reserve a table or order straight from your seat.",
    Icon: IsoconDish,
  },
] as const

const mapEmbedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
  site.location
)}&z=15&output=embed`

export function VisitReserve() {
  return (
    <section
      id="visit"
      aria-labelledby="visit-heading"
      className="bg-sun-100 py-fib-13u dark:bg-green-950"
    >
      <div className="mx-auto max-w-[1240px] space-y-fib-8u px-fib-2u lg:px-fib-3u">
        {/* Three fulfilment Isocons tiles */}
        <ul className="grid gap-fib-3u md:grid-cols-3">
          {fulfilmentModes.map(({ title, detail, Icon }) => (
            <li
              key={title}
              className="group flex items-center gap-fib-2u rounded-lg border border-line bg-sun-50 p-fib-3u shadow-warm-sm dark:border-green-700/40 dark:bg-card"
            >
              <Icon size={55} />
              <div>
                <h3 className="text-fib-21 font-bold text-foreground">
                  {title}
                </h3>
                <p className="text-fib-13 text-muted-foreground">{detail}</p>
              </div>
            </li>
          ))}
        </ul>

        {/* Fibonacci 5:8 split: Details + Map */}
        <div className="fib-grid items-center">
          <div className="col-span-5 space-y-fib-3u lg:col-span-5">
            <div>
              <p className="text-fib-13 font-bold tracking-wider text-green-700 uppercase dark:text-yellow-500">
                Visit us
              </p>
              <h2
                id="visit-heading"
                className="mt-fib-1u text-fib-55 font-bold text-ink dark:text-sun-100"
              >
                Visit &amp;{" "}
                <span className="font-script-accent text-yellow-800 dark:text-yellow-500">
                  reserve
                </span>
              </h2>
            </div>

            <address className="flex items-start gap-fib-1u text-base text-ink-soft not-italic dark:text-sun-200/90">
              <MapPin className="mt-1 size-5 shrink-0 text-green-700 dark:text-yellow-500" />
              <span>
                {site.address.line1}, {site.address.line2}
                <br />
                {site.address.line3}, {site.address.line4}
              </span>
            </address>

            <div className="space-y-1 text-fib-13 text-ink-soft dark:text-sun-200/80">
              {site.hours.map((group) => (
                <div key={group.label}>
                  <span className="font-bold text-foreground">
                    {group.label}:{" "}
                  </span>
                  {group.rows.map((r) => `${r.days} ${r.time}`).join(" · ")}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-fib-2u">
              <a
                href={reserveUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex min-h-11 items-center gap-fib-1u rounded-md bg-yellow-500 px-fib-3u font-display text-sm font-bold text-ink shadow-warm-sm transition-colors hover:bg-yellow-600 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
              >
                <WhatsAppIcon className="size-4" />
                Reserve a table
              </a>

              {site.phones[0] && (
                <a
                  href={`tel:+234${site.phones[0].replace(/\D/g, "").slice(1)}`}
                  className="inline-flex min-h-11 items-center gap-fib-1u rounded-md border border-green-700 px-fib-3u font-display text-sm font-bold text-green-700 hover:bg-green-700 hover:text-white focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none dark:border-sun-200 dark:text-sun-100"
                >
                  <Phone className="size-4" />
                  {site.phones[0]}
                </a>
              )}
            </div>
          </div>

          <div className="relative col-span-5 h-72 overflow-hidden rounded-lg border border-line bg-sun-200 shadow-warm-sm md:col-span-8 lg:col-span-8 lg:h-80 dark:border-green-700/40">
            <iframe
              src={mapEmbedSrc}
              title={`Map showing ${site.name} in ${site.location}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="size-full border-0"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
