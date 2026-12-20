import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { Loader2 } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-fib-1u rounded-md border border-transparent bg-clip-padding font-display text-sm font-semibold whitespace-nowrap transition-[transform,opacity,background-color,border-color,color] outline-none select-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-danger aria-invalid:ring-3 aria-invalid:ring-danger/25 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-yellow-500 text-ink shadow-warm-sm hover:bg-yellow-600 active:bg-yellow-600",
        secondary:
          "bg-green-700 text-white shadow-warm-sm hover:bg-green-950 active:bg-green-950",
        outline:
          "border-border bg-background text-foreground hover:bg-card hover:text-foreground dark:hover:bg-green-700/30",
        ghost:
          "text-foreground hover:bg-card hover:text-foreground dark:hover:bg-green-700/30",
        destructive:
          "bg-danger text-white hover:bg-danger/90 focus-visible:ring-danger/40",
        link: "min-h-11 text-green-700 underline-offset-4 hover:underline dark:text-yellow-500",
      },
      size: {
        default: "px-fib-3u py-fib-1u",
        sm: "min-h-11 rounded-sm px-fib-2u text-fib-13",
        lg: "min-h-12 rounded-md px-fib-5u text-base",
        icon: "size-11 min-w-11 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    loading?: boolean
  }

function Button({
  className,
  variant = "default",
  size = "default",
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {loading && <Loader2 className="animate-spin motion-reduce:animate-none" />}
      {children}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
