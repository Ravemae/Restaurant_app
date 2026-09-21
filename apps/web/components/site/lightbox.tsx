"use client"

import { useCallback, useEffect, useRef } from "react"
import Image from "next/image"
import { X } from "lucide-react"

import { CarouselButton } from "@/components/site/cta"
import type { Moment } from "@/lib/site-config"

/** "461 / 715" -> 0.645. Used to size the frame so tall shots still fit. */
const ratioOf = (aspect: string) => {
  const [w, h] = aspect.split("/").map((part) => Number(part.trim()))
  return w && h ? w / h : 1
}

export function Lightbox({
  items,
  index,
  onClose,
  onIndexChange,
}: {
  items: Moment[]
  /** Index of the photo on show, or null while the lightbox is closed. */
  index: number | null
  onClose: () => void
  onIndexChange: (index: number) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const open = index !== null
  const item = index === null ? undefined : items[index]

  // showModal() puts the dialog in the top layer and hands us the focus trap,
  // Esc-to-close and inert background for free.
  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  // The wall behind must not scroll away under the photo.
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  const step = useCallback(
    (dir: 1 | -1) => {
      if (index === null) return
      onIndexChange((index + dir + items.length) % items.length)
    },
    [index, items.length, onIndexChange]
  )

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") step(1)
      if (event.key === "ArrowLeft") step(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, step])

  return (
    <dialog
      ref={dialog}
      aria-label="Photo viewer"
      // onClose fires for Esc and for the form-method close alike, so the
      // parent's state always follows the element's.
      onClose={onClose}
      // The dialog box itself is the backdrop area around the figure.
      onClick={(event) => {
        if (event.target === dialog.current) onClose()
      }}
      className={
        "fixed inset-0 m-0 h-[100dvh] max-h-[100dvh] w-[100vw] max-w-[100vw] " +
        "bg-transparent p-0 backdrop:bg-espresso/90 backdrop:backdrop-blur-sm " +
        "open:flex open:items-center open:justify-center"
      }
    >
      {item && (
        <figure className="relative m-0 flex flex-col items-center gap-3">
          <div
            className="relative overflow-hidden rounded-xl shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)]"
            style={{
              aspectRatio: item.aspect,
              // Fit the frame to whichever edge runs out first.
              width: `min(92vw, calc(78dvh * ${ratioOf(item.aspect)}))`,
            }}
          >
            <Image
              src={item.image}
              alt={item.alt}
              fill
              sizes="(max-width: 640px) 92vw, 80vw"
              className="object-contain"
              priority
            />
          </div>

          <figcaption className="max-w-[80vw] text-center text-[0.72rem] text-sand/60">
            {item.alt}
          </figcaption>

          {items.length > 1 && (
            <>
              <CarouselButton
                direction="prev"
                tone="light"
                onClick={() => step(-1)}
                className="absolute top-1/2 left-3 -translate-y-1/2 sm:-left-14"
              />
              <CarouselButton
                direction="next"
                tone="light"
                onClick={() => step(1)}
                className="absolute top-1/2 right-3 -translate-y-1/2 sm:-right-14"
              />
            </>
          )}
        </figure>
      )}

      <button
        type="button"
        onClick={onClose}
        aria-label="Close photo"
        className="absolute top-4 right-4 grid size-10 place-items-center rounded-full bg-white/15 text-white ring-1 ring-white/30 backdrop-blur transition-colors hover:bg-white/25 focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none"
      >
        <X className="size-5" />
      </button>
    </dialog>
  )
}
