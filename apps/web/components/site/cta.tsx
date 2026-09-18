import type { ComponentProps } from "react"
import { ArrowRight } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

/**
 * The gold pill CTA used throughout the page. Renders as an anchor so it works
 * for both in-page jumps and outbound WhatsApp links.
 */
export function GoldButton({
  className,
  children,
  ...props
}: ComponentProps<"a">) {
  return (
    <a
      {...props}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-full",
        "bg-gradient-to-b from-gold-soft to-gold px-6 py-3",
        "font-display text-[0.72rem] font-bold tracking-[0.16em] text-espresso uppercase",
        "shadow-[0_10px_28px_-12px_rgba(0,0,0,0.65)] ring-1 ring-black/5",
        "transition-all hover:from-gold hover:to-gold-deep hover:shadow-[0_14px_34px_-12px_rgba(0,0,0,0.75)]",
        "focus-visible:ring-2 focus-visible:ring-gold-soft focus-visible:ring-offset-2 focus-visible:outline-none",
        className
      )}
    >
      {children}
    </a>
  )
}

/** Outlined counterpart to GoldButton, for secondary actions on photography. */
export function OutlineButton({
  className,
  children,
  ...props
}: ComponentProps<"a">) {
  return (
    <a
      {...props}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-full",
        "border border-white/45 bg-white/5 px-6 py-3 backdrop-blur-sm",
        "font-display text-[0.72rem] font-bold tracking-[0.16em] text-white uppercase",
        "transition-colors hover:border-white/80 hover:bg-white/15",
        "focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none",
        className
      )}
    >
      {children}
    </a>
  )
}

/** Understated text link with a sliding arrow, e.g. "Discover The Clubhouse". */
export function ArrowLink({
  className,
  children,
  ...props
}: ComponentProps<"a">) {
  return (
    <a
      {...props}
      className={cn(
        "group inline-flex items-center gap-2 border-b border-current/30 pb-1",
        "font-display text-[0.7rem] font-semibold tracking-[0.2em] uppercase",
        "transition-colors hover:border-current",
        className
      )}
    >
      {children}
      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
    </a>
  )
}

/**
 * Section label + heading pair. Every band on the page opens with one of these,
 * so the rhythm stays identical top to bottom.
 */
export function SectionHeading({
  eyebrow,
  title,
  tone = "dark",
  className,
  id,
}: {
  eyebrow?: string
  title: React.ReactNode
  /** "dark" = dark text on cream. "light" = cream text on dark. */
  tone?: "dark" | "light"
  className?: string
  id?: string
}) {
  return (
    <div className={className}>
      {eyebrow && (
        <p
          className={cn(
            "ch-eyebrow mb-3",
            tone === "dark" ? "text-ink-soft" : "text-gold-soft"
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        id={id}
        className={cn(
          "ch-display text-3xl sm:text-4xl lg:text-[2.75rem]",
          tone === "dark" ? "text-ink" : "text-[#f6ead6]"
        )}
      >
        {title}
      </h2>
    </div>
  )
}

/** Round chevron control shared by the three carousels. */
export function CarouselButton({
  direction,
  tone = "dark",
  className,
  ...props
}: ComponentProps<"button"> & {
  direction: "prev" | "next"
  tone?: "dark" | "light"
}) {
  return (
    <button
      type="button"
      aria-label={direction === "prev" ? "Previous" : "Next"}
      {...props}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full transition-all",
        "focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none",
        "disabled:pointer-events-none disabled:opacity-30",
        tone === "dark"
          ? "bg-cocoa text-sand-light shadow-lg hover:bg-bark"
          : "bg-white/15 text-white ring-1 ring-white/30 backdrop-blur hover:bg-white/25",
        className
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("size-4", direction === "prev" && "rotate-180")}
      >
        <path d="m9 18 6-6-6-6" />
      </svg>
    </button>
  )
}
