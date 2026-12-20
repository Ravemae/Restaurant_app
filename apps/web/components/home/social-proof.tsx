import { Stars } from "@/components/site/brand"
import { testimonials } from "@/lib/site-config"

export function SocialProof() {
  const cards = testimonials.slice(0, 3)

  return (
    <section
      aria-labelledby="social-proof-heading"
      className="bg-sun-200 py-fib-13u dark:bg-green-950"
    >
      <div className="mx-auto max-w-[1240px] space-y-fib-5u px-fib-2u lg:px-fib-3u">
        <div className="text-center">
          <p className="text-fib-13 font-bold tracking-wider text-green-700 uppercase dark:text-yellow-500">
            Guest notes
          </p>
          <h2
            id="social-proof-heading"
            className="mt-fib-1u text-fib-55 font-bold text-ink dark:text-sun-100"
          >
            Loved at the{" "}
            <span className="font-script-accent text-yellow-800 dark:text-yellow-500">
              table
            </span>
          </h2>
        </div>

        <ul className="grid gap-fib-3u md:grid-cols-3">
          {cards.map((item) => (
            <li
              key={item.name}
              className="flex flex-col justify-between rounded-lg border border-line bg-sun-50 p-fib-3u shadow-warm-sm dark:border-green-700/40 dark:bg-card"
            >
              <div>
                <Stars />
                <blockquote className="mt-fib-2u text-base text-ink-soft dark:text-sun-200/90">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>
              <div className="mt-fib-3u border-t border-border pt-fib-2u">
                <p className="font-display text-sm font-bold text-foreground">
                  {item.name}
                </p>
                <p className="text-fib-13 text-muted-foreground">{item.note}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
