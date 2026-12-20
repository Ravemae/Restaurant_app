import Link from "next/link"

import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex min-h-[70svh] max-w-[960px] flex-col items-center justify-center gap-fib-3u px-fib-2u py-fib-13u text-center">
        <p className="font-display text-fib-13 font-bold tracking-widest text-green-700 uppercase">
          404 · Page not found
        </p>
        <h1 className="font-display text-fib-55 leading-none font-extrabold text-ink">
          This dish isn&apos;t on the menu
        </h1>
        <p className="max-w-md text-sm text-muted-foreground">
          The page you&apos;re looking for may have moved or doesn&apos;t exist.
          Head back to browse our freshly cooked Nigerian dishes.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-fib-2u pt-fib-1u">
          <Link
            href="/menu"
            className="inline-flex min-h-11 items-center rounded-full bg-yellow-500 px-fib-5u font-display text-sm font-bold text-ink shadow-warm-sm transition-transform hover:-translate-y-0.5 hover:bg-yellow-600"
          >
            Browse the menu
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-full border border-border bg-card px-fib-5u font-display text-sm font-bold text-ink transition-transform hover:-translate-y-0.5 hover:bg-muted"
          >
            Back to home
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
