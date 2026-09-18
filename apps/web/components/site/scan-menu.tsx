import QRCode from "qrcode"
import { QrCode, BookOpen, Hand, Smile } from "lucide-react"

import { PalmDecor } from "@/components/site/brand"
import { menuUrl, scanSteps } from "@/lib/site-config"

const stepIcons = [QrCode, BookOpen, Hand, Smile]

export async function ScanMenu() {
  // Rendered once at build time — a real, scannable code, not a picture of one.
  const qrSvg = await QRCode.toString(menuUrl, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark: "#19120a", light: "#ffffff" },
  })

  return (
    <section className="relative isolate overflow-hidden bg-cocoa py-16 lg:py-20">
      <PalmDecor className="absolute -top-20 -left-20 w-[320px] text-gold/[0.07]" />
      <PalmDecor
        flip
        className="absolute -right-20 -bottom-24 w-[340px] text-gold/[0.07]"
      />

      <div className="mx-auto grid max-w-[1400px] items-center gap-10 px-5 lg:grid-cols-3 lg:gap-8 lg:px-10">
        <div>
          <p className="ch-eyebrow text-gold-soft">Your menu.</p>
          <h2 className="ch-display mt-2 text-3xl text-[#f6ead6] sm:text-4xl">
            One scan away.
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-sand/60">
            No bulky menus. No searching. Just scan and explore.
          </p>

          <ol className="mt-8 flex items-start gap-6">
            {scanSteps.map((label, i) => {
              const Icon = stepIcons[i]!
              return (
                <li key={label} className="flex flex-col items-center gap-2">
                  <span className="grid size-10 place-items-center rounded-full ring-1 ring-gold/40">
                    <Icon className="size-4 text-gold-soft" />
                  </span>
                  <span className="text-[0.66rem] tracking-[0.14em] text-sand/70 uppercase">
                    {label}
                  </span>
                </li>
              )
            })}
          </ol>
        </div>

        <div className="flex flex-col items-center">
          <a
            href={menuUrl}
            className="rounded-xl bg-white p-4 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.9)] transition-transform hover:scale-[1.03]"
            aria-label="Open The Clubhouse digital menu"
          >
            <div
              className="size-[168px] [&>svg]:size-full"
              // qrcode emits a self-contained, static SVG string.
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
          </a>
          <p className="mt-4 text-center text-[0.64rem] leading-relaxed tracking-[0.18em] text-gold-soft uppercase">
            Scan to view
            <br />
            our menu
          </p>
        </div>

        <p className="font-script text-3xl leading-tight text-gold-soft/90 lg:text-right lg:text-[2.1rem]">
          &ldquo;Good Food
          <br />
          Brings People Together&rdquo;
        </p>
      </div>
    </section>
  )
}
