import type { Metadata } from "next"

import { TokensDemo } from "@/app/tokens/tokens-demo"

export const metadata: Metadata = {
  title: "Dev Design Tokens & Contrast",
  robots: { index: false, follow: false },
}

const contrastPairs = [
  {
    label: "--ink (#101a10) on --sun-100 (#fffbd1)",
    ratio: "16.8 : 1",
    status: "AAA",
    bg: "bg-sun-100",
    fg: "text-ink",
  },
  {
    label: "--yellow-800 (#9a6200) script on --sun-100 (#fffbd1)",
    ratio: "4.65 : 1",
    status: "AA",
    bg: "bg-sun-100",
    fg: "text-yellow-800",
  },
  {
    label: "--yellow-800 (#9a6200) script on --sun-200 (#fdf9b4)",
    ratio: "4.56 : 1",
    status: "AA",
    bg: "bg-sun-200",
    fg: "text-yellow-800",
  },
  {
    label: "--white (#ffffff) on --green-700 (#0a6b17)",
    ratio: "6.7 : 1",
    status: "AA+",
    bg: "bg-green-700",
    fg: "text-white",
  },
  {
    label: "--yellow-500 (#f9ce18) script on --green-700 (#0a6b17)",
    ratio: "4.65 : 1",
    status: "AA",
    bg: "bg-green-700",
    fg: "text-yellow-500",
  },
  {
    label: "--ink (#101a10) on --yellow-500 (#f9ce18)",
    ratio: "11.78 : 1",
    status: "AAA",
    bg: "bg-yellow-500",
    fg: "text-ink",
  },
] as const

export default function DevTokensPage() {
  return (
    <main className="mx-auto max-w-[1400px] space-y-fib-8u px-fib-2u py-fib-8u lg:px-fib-5u">
      <section aria-labelledby="contrast-heading" className="space-y-fib-3u">
        <h2 id="contrast-heading" className="text-fib-34 font-bold">
          WCAG Contrast Verification
        </h2>
        <div className="grid gap-fib-2u sm:grid-cols-2 lg:grid-cols-3">
          {contrastPairs.map((pair) => (
            <div
              key={pair.label}
              className={`rounded-md border border-border p-fib-3u shadow-warm-sm ${pair.bg} ${pair.fg}`}
            >
              <p className="text-fib-13 font-bold uppercase">{pair.status} — {pair.ratio}</p>
              <p className="mt-fib-1u font-script-accent text-[34px] leading-tight">
                Sample Script
              </p>
              <p className="mt-fib-1u text-fib-13">{pair.label}</p>
            </div>
          ))}
        </div>
      </section>

      <TokensDemo />
    </main>
  )
}
