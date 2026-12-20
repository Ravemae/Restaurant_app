import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        data-slot="input"
        className={cn(
          "flex min-h-11 w-full rounded-sm border border-input bg-background px-fib-2u py-fib-1u text-base text-foreground shadow-warm-sm transition-[border-color,box-shadow] outline-none placeholder:text-ink-soft/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger aria-invalid:ring-3 aria-invalid:ring-danger/25 dark:placeholder:text-cream-200/60",
          className
        )}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
