"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, Search, ShoppingBag, User, X } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import { useCart } from "@/components/cart/cart-provider"
import { Logo } from "@/components/site/brand"
import { navLinks, site } from "@/lib/site-config"

export function SiteHeader() {
  const pathname = usePathname()
  const isHome = pathname === "/"
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { totalCount, setOpen: setCartOpen } = useCart()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  const overDarkHero = isHome && !scrolled

  return (
    <>
      <header
        className={cn(
          "z-40 transition-colors duration-300",
          isHome ? "fixed inset-x-0 top-0" : "sticky top-0",
          overDarkHero
            ? "bg-transparent pt-fib-2u text-white"
            : "border-b border-line bg-sun-100/90 text-ink backdrop-blur-md dark:border-green-700/30 dark:bg-green-950/90 dark:text-sun-100"
        )}
      >
      <div
        className={cn(
          "mx-auto flex items-center justify-between gap-fib-2u py-fib-1u lg:grid lg:grid-cols-[1fr_auto_1fr]",
          overDarkHero
            ? "max-w-[1360px] px-fib-3u lg:px-fib-5u"
            : "max-w-[1360px] px-fib-2u lg:px-fib-3u"
        )}
      >
        <Link
          href="/"
          aria-label={`${site.name} — home`}
          className="inline-flex min-h-11 shrink-0 items-center justify-self-start focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
        >
          <Logo
            tone={overDarkHero ? "light" : "dark"}
            className={overDarkHero ? "text-white" : "dark:text-sun-100"}
          />
        </Link>

        <nav
          aria-label="Main"
          className="hidden items-center gap-fib-3u justify-self-center lg:flex"
        >
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={cn(
                "inline-flex min-h-11 items-center font-display text-sm font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
                overDarkHero
                  ? "text-white/90 hover:text-yellow-500"
                  : "text-ink hover:text-green-700 dark:text-sun-100 dark:hover:text-yellow-500"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-fib-1u justify-self-end">
          <Link
            href="/menu"
            aria-label="Search menu"
            className={cn(
              "hidden size-11 min-w-11 items-center justify-center rounded-full transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none sm:inline-flex",
              overDarkHero
                ? "text-white/90 hover:bg-white/15"
                : "text-ink hover:bg-sun-200 dark:text-sun-100 dark:hover:bg-green-700/30"
            )}
          >
            <Search className="size-5" />
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open cart (${totalCount} items)`}
            className={cn(
              "relative inline-flex size-11 min-w-11 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
              overDarkHero
                ? "border-white/30 bg-black/25 text-white hover:bg-black/40"
                : "border-line bg-sun-50 text-ink hover:bg-sun-200 dark:border-green-700/40 dark:bg-green-950 dark:text-sun-100"
            )}
          >
            <ShoppingBag className="size-5" />
            {totalCount > 0 && (
              <span className="absolute -top-1 -right-1 inline-flex size-5 items-center justify-center rounded-full bg-yellow-500 font-display text-[0.6875rem] font-bold text-ink">
                {totalCount}
              </span>
            )}
          </button>

          <Link
            href="/account"
            aria-label="Sign in or account"
            className={cn(
              "inline-flex size-11 min-w-11 items-center justify-center rounded-full transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
              overDarkHero
                ? "text-white/90 hover:bg-white/15"
                : "text-ink hover:bg-sun-200 dark:text-sun-100 dark:hover:bg-green-700/30"
            )}
          >
            <User className="size-5" />
          </Link>

          <Link
            href="/menu"
            className="hidden min-h-11 items-center rounded-full bg-yellow-500 px-fib-3u font-display text-sm font-bold text-ink shadow-warm-sm transition-colors hover:bg-yellow-600 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none sm:inline-flex"
          >
            Order now
          </Link>

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            className={cn(
              "inline-flex size-11 min-w-11 cursor-pointer items-center justify-center rounded-full focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none lg:hidden",
              overDarkHero
                ? "text-white hover:bg-white/15"
                : "text-ink hover:bg-sun-200 dark:text-sun-100"
            )}
          >
            <Menu className="size-6" />
          </button>
        </div>
      </div>
      </header>

      {/* Mobile drawer rendered outside backdrop-blur header so fixed inset-0 fills the screen */}
      <div
        className={cn(
          "fixed inset-0 z-50 overflow-y-auto bg-sun-100 px-fib-3u py-fib-2u text-ink transition-opacity duration-200 motion-reduce:transition-none lg:hidden dark:bg-green-950 dark:text-sun-100",
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        <div className="flex items-center justify-between">
          <Logo tone="dark" className="dark:text-sun-100" />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="inline-flex size-11 min-w-11 cursor-pointer items-center justify-center rounded-full"
          >
            <X className="size-6" />
          </button>
        </div>

        <nav className="mt-fib-5u flex flex-col" aria-label="Mobile">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setOpen(false)}
              className="border-b border-line py-fib-2u font-display text-fib-21 font-bold hover:text-green-700 dark:border-green-700/30"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/account"
            onClick={() => setOpen(false)}
            className="border-b border-line py-fib-2u font-display text-fib-21 font-bold hover:text-green-700 dark:border-green-700/30"
          >
            Sign in / Account
          </Link>
        </nav>

        <div className="mt-fib-5u space-y-fib-2u">
          <Link
            href="/menu"
            onClick={() => setOpen(false)}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-yellow-500 px-fib-3u font-display text-sm font-bold text-ink shadow-warm-sm"
          >
            Order now
          </Link>
        </div>
      </div>
    </>
  )
}
