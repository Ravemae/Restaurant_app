"use client"

import { useSearchParams } from "next/navigation"

/**
 * Renders a 5 / 8 / 13-column translucent Fibonacci grid overlay when `?grid=1`
 * is present in the URL. Purely visual debugging aid.
 */
export function GridOverlay() {
  const searchParams = useSearchParams()
  if (searchParams.get("grid") !== "1") {
    return null
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 mx-auto max-w-[1400px] px-fib-2u lg:px-fib-5u"
    >
      <div className="fib-grid h-full">
        {Array.from({ length: 13 }).map((_, idx) => (
          <div
            key={idx}
            className={
              idx >= 8
                ? "hidden h-full border-x border-green-500/20 bg-green-500/5 lg:block"
                : idx >= 5
                  ? "hidden h-full border-x border-green-500/20 bg-green-500/5 md:block"
                  : "h-full border-x border-green-500/20 bg-green-500/5"
            }
          />
        ))}
      </div>
    </div>
  )
}
