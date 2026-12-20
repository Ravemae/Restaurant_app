"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { CalendarCheck, Home, ShoppingBag, UtensilsCrossed } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import { useCart } from "@/components/cart/cart-provider"

export function MobileBottomNav() {
  const pathname = usePathname()
  const { totalCount, setOpen } = useCart()

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-sun-50/95 px-fib-1u pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden dark:border-green-700/40 dark:bg-green-950/95"
    >
      <div className="mx-auto grid max-w-md grid-cols-4">
        <Link
          href="/"
          className={cn(
            "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.6875rem] font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
            pathname === "/"
              ? "text-green-700 dark:text-yellow-500"
              : "text-ink-soft hover:text-ink dark:text-sun-200"
          )}
        >
          <Home className="size-5" />
          <span>Home</span>
        </Link>

        <Link
          href="/menu"
          className={cn(
            "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.6875rem] font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
            pathname.startsWith("/menu") || pathname.startsWith("/dish")
              ? "text-green-700 dark:text-yellow-500"
              : "text-ink-soft hover:text-ink dark:text-sun-200"
          )}
        >
          <UtensilsCrossed className="size-5" />
          <span>Menu</span>
        </Link>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="relative flex min-h-14 cursor-pointer flex-col items-center justify-center gap-0.5 text-[0.6875rem] font-semibold text-ink-soft transition-colors hover:text-ink focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none dark:text-sun-200"
        >
          <span className="relative">
            <ShoppingBag className="size-5" />
            {totalCount > 0 && (
              <span className="absolute -top-1.5 -right-2 inline-flex size-4 items-center justify-center rounded-full bg-yellow-500 text-[0.625rem] font-bold text-ink">
                {totalCount}
              </span>
            )}
          </span>
          <span>Cart</span>
        </button>

        <Link
          href="/#visit"
          className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.6875rem] font-semibold text-ink-soft transition-colors hover:text-ink focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none dark:text-sun-200"
        >
          <CalendarCheck className="size-5" />
          <span>Reserve</span>
        </Link>
      </div>
    </nav>
  )
}
