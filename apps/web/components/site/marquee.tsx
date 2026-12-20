import type { CSSProperties, ReactNode } from "react"

import { cn } from "@workspace/ui/lib/utils"

type MarqueeProps<T> = {
  items: readonly T[]
  /** Stable key for an item — the list is rendered twice. */
  itemKey: (item: T) => string
  children: (item: T, index: number) => ReactNode
  /** Seconds for one full pass of the list. Higher is slower. */
  seconds?: number
  /** Space between cards. */
  gap?: string
  className?: string
  itemClassName?: string | ((index: number) => string)
}

/**
 * A row that slides sideways forever.
 *
 * The list is rendered twice and the CSS shifts the track by exactly half its
 * width, so the second copy arrives where the first started and the seam never
 * shows. Hovering (or tabbing into) the row pauses it, and readers who ask for
 * reduced motion get a plain swipeable strip instead — see `.ch-marquee` in
 * the UI package's globals.css.
 */
export function Marquee<T>({
  items,
  itemKey,
  children,
  seconds = 45,
  gap = "0.875rem",
  className,
  itemClassName,
}: MarqueeProps<T>) {
  return (
    <div
      className={cn("ch-marquee", className)}
      style={
        {
          "--ch-marquee-duration": `${seconds}s`,
          "--ch-marquee-gap": gap,
        } as CSSProperties
      }
    >
      <ul className="ch-marquee-track">
        {[0, 1].map((copy) =>
          items.map((item, i) => (
            <li
              key={`${copy}-${itemKey(item)}`}
              // The second copy is decoration: screen readers read the list once.
              aria-hidden={copy === 1 || undefined}
              className={cn(
                "ch-marquee-item",
                // Reduced motion drops the copy, so the swipeable fallback
                // shows each card once.
                copy === 1 && "ch-marquee-clone",
                typeof itemClassName === "function"
                  ? itemClassName(i)
                  : itemClassName
              )}
            >
              {children(item, i)}
            </li>
          ))
        )}
      </ul>
    </div>
  )
}
