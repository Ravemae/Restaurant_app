import { IsoconDish } from "@workspace/ui/icons/isocons"

const marqueeItems = [
  { text: "Jollof Rice", script: false },
  { text: "Suya", script: true },
  { text: "Pounded Yam & Egusi", script: false },
  { text: "Dodo", script: true },
  { text: "Ofada Ayamase", script: false },
  { text: "Small Chops", script: true },
  { text: "Nkwobi", script: false },
  { text: "Zobo", script: true },
] as const

export function MarqueeStrip() {
  return (
    <div
      aria-label="Popular Nigerian dishes"
      className="marquee-wrap overflow-hidden border-y border-line bg-sun-200 py-fib-2u dark:border-green-700/40 dark:bg-green-950"
    >
      <div className="marquee-track gap-fib-3u px-fib-2u">
        {[0, 1].map((pass) => (
          <div
            key={pass}
            aria-hidden={pass === 1 || undefined}
            className={
              pass === 1
                ? "marquee-clone flex items-center gap-fib-3u"
                : "flex items-center gap-fib-3u"
            }
          >
            {marqueeItems.map((item) => (
              <div
                key={`${pass}-${item.text}`}
                className="flex items-center gap-fib-3u"
              >
                <span
                  className={
                    item.script
                      ? "font-script-accent text-fib-21 text-yellow-800 dark:text-yellow-500"
                      : "font-display text-fib-21 font-bold text-ink dark:text-sun-100"
                  }
                >
                  {item.text}
                </span>
                <IsoconDish size={21} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
