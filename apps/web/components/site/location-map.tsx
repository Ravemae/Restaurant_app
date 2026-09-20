import { MapPin } from "lucide-react"

import { site } from "@/lib/site-config"

/** Keyless Google Maps embed — no API key or billing account required. */
const mapEmbedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
  "TAK Continental Estate, Aliyu Mohammed Road, Life Camp, Abuja"
)}&z=15&output=embed`

/**
 * Full-bleed map band: a wide, shallow strip rather than a card in the contact
 * grid, so the location reads as its own moment between the details and the
 * footer.
 */
export function LocationMap() {
  return (
    <section
      aria-label={`Map showing ${site.name} in ${site.location}`}
      className="relative isolate h-[200px] w-full overflow-hidden bg-sand sm:h-[250px] lg:h-[290px]"
    >
      {/* Branded panel behind the iframe, so the band still reads as a map if
          Google's embed is slow, blocked or offline. */}
      <div className="absolute inset-0 -z-10 grid place-items-center">
        <MapPin className="size-7 text-gold-deep/40" />
      </div>

      <iframe
        src={mapEmbedSrc}
        title={`Map showing ${site.name} in ${site.location}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="absolute inset-0 size-full border-0"
      />

      <a
        href={site.mapsUrl}
        target="_blank"
        rel="noreferrer noopener"
        className="absolute right-4 bottom-4 rounded-full bg-espresso/90 px-4 py-2 text-[0.64rem] font-semibold tracking-[0.14em] text-sand-light uppercase shadow-lg backdrop-blur transition-colors hover:bg-espresso lg:right-8 lg:bottom-6"
      >
        Open in Maps
      </a>
    </section>
  )
}
