import type { Metadata } from "next"

import { TokensDemo } from "./tokens-demo"

export const metadata: Metadata = {
  title: "Design Tokens & UI Kit",
  robots: { index: false, follow: false },
}

export default function TokensPage() {
  return (
    <main className="mx-auto max-w-[1400px] px-fib-2u py-fib-8u lg:px-fib-5u">
      <TokensDemo />
    </main>
  )
}
