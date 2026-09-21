"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { Camera } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import { PalmBackdrop } from "@/components/site/brand"
import { CarouselButton, GoldButton } from "@/components/site/cta"
import { Lightbox } from "@/components/site/lightbox"
import { moments, momentsHashtag, site } from "@/lib/site-config"

export function Moments() {
  const scroller = useRef<HTMLUListElement>(null)
  const [page, setPage] = useState(0)
  const [pages, setPages] = useState(1)
  // Index of the photo open in the lightbox; null while it is closed.
  const [viewing, setViewing] = useState<number | null>(null)

  const sync = useCallback(() => {
    const el = scroller.current
    if (!el) return
    const perView = Math.max(1, Math.round(el.clientWidth / (el.scrollWidth / moments.length)))
    const total = Math.max(1, moments.length - perView + 1)
    setPages(total)
    const max = el.scrollWidth - el.clientWidth
    setPage(max <= 0 ? 0 : Math.round((el.scrollLeft / max) * (total - 1)))
  }, [])

  useEffect(() => {
    sync()
    window.addEventListener("resize", sync)
    return () => window.removeEventListener("resize", sync)
  }, [sync])

  const scrollBy = (dir: 1 | -1) => {
    const el = scroller.current
    if (!el) return
    el.scrollBy({ left: dir * el.clientWidth * 0.6, behavior: "smooth" })
  }

  return (
    <section className="ch-section-y-sm relative isolate overflow-hidden bg-espresso">
      <PalmBackdrop tone="dark" />

      <div className="ch-container grid gap-9 px-5 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:gap-12 lg:px-10">
        <div>
          <h2 className="ch-display ch-fs-lg text-[#f6ead6]">
            Good People.
            <br />
            Great Moments.
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-sand/60">
            Share your Clubhouse experience. Upload a photo and be part of our
            wall. Good food tastes better with good company.
          </p>

          <GoldButton
            href={`mailto:${site.email}?subject=${encodeURIComponent(
              "My Clubhouse moment"
            )}`}
            className="mt-7"
          >
            <Camera className="size-4" />
            Upload your photo
          </GoldButton>

          <p className="mt-4 text-[0.7rem] text-sand/40">
            Photos are reviewed before appearing.
          </p>
        </div>

        <div className="min-w-0">
          <div className="mb-3 flex items-center justify-end">
            <a
              href={site.social.instagram}
              target="_blank"
              rel="noreferrer noopener"
              className="text-[0.66rem] font-semibold tracking-[0.16em] text-gold-soft uppercase underline underline-offset-4 transition-colors hover:text-gold"
            >
              {momentsHashtag}
            </a>
          </div>

          <div className="relative">
            <ul
              ref={scroller}
              onScroll={sync}
              className="ch-no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto"
            >
              {/* Every tile is the same height and takes its width from the
                  photo's own aspect ratio, so portrait and landscape shots sit
                  in the same row without either being cropped. */}
              {moments.map((moment, i) => (
                <li key={moment.image.src} className="h-[210px] shrink-0 snap-start sm:h-[240px] lg:h-[280px]">
                  <button
                    type="button"
                    onClick={() => setViewing(i)}
                    aria-label={`View photo: ${moment.alt}`}
                    className="group relative h-full cursor-zoom-in overflow-hidden rounded-lg focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none"
                    style={{ aspectRatio: moment.aspect }}
                  >
                    <Image
                      src={moment.image}
                      alt={moment.alt}
                      fill
                      sizes="(max-width: 640px) 70vw, 400px"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </button>
                </li>
              ))}
            </ul>

            <CarouselButton
              direction="prev"
              tone="light"
              onClick={() => scrollBy(-1)}
              className="absolute top-1/2 -left-3 hidden -translate-y-1/2 lg:grid"
            />
            <CarouselButton
              direction="next"
              tone="light"
              onClick={() => scrollBy(1)}
              className="absolute top-1/2 -right-3 hidden -translate-y-1/2 lg:grid"
            />
          </div>

          <div className="mt-5 flex justify-center gap-2">
            {Array.from({ length: pages }).map((_, i) => (
              <span
                key={i}
                aria-hidden
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === page ? "w-5 bg-gold" : "w-1.5 bg-sand/25"
                )}
              />
            ))}
          </div>
        </div>
      </div>

      <Lightbox
        items={moments}
        index={viewing}
        onClose={() => setViewing(null)}
        onIndexChange={setViewing}
      />
    </section>
  )
}
