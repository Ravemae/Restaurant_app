import { Flame } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

const labels = ["No heat", "Mild spice", "Medium spice", "Hot spice"] as const

export function SpiceMeter({
  level,
  className,
}: {
  level: number
  className?: string
}) {
  const clamped = Math.max(0, Math.min(3, level))
  const label = labels[clamped] ?? "No heat"

  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      aria-label={label}
      title={label}
    >
      {[1, 2, 3].map((step) => (
        <Flame
          key={step}
          className={cn(
            "size-3.5",
            step <= clamped
              ? "fill-danger text-danger"
              : "text-ink-soft/30 dark:text-cream-200/30"
          )}
        />
      ))}
    </span>
  )
}
