"use client"

import Link from "next/link"

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main className="mx-auto flex min-h-[70svh] max-w-[720px] flex-col items-center justify-center gap-fib-3u px-fib-2u py-fib-13u text-center">
      <p className="font-display text-fib-13 font-bold tracking-widest text-spice uppercase">
        Something went wrong
      </p>
      <h1 className="font-display text-fib-34 font-extrabold text-ink">
        We couldn&apos;t load this page
      </h1>
      <p className="max-w-md text-sm text-muted-foreground">
        Please try again in a moment. If this keeps happening, head back to the
        home page.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-fib-2u">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-yellow-500 px-fib-5u font-display text-sm font-bold text-ink shadow-warm-sm hover:bg-yellow-600"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-full border border-border bg-card px-fib-5u font-display text-sm font-bold text-ink hover:bg-muted"
        >
          Back to home
        </Link>
      </div>
    </main>
  )
}
