import imgPalmMural from "@public/brand/palm-mural.jpg"
import imgPalmMuralDark from "@public/brand/palm-mural-dark.jpg"

import { cn } from "@workspace/ui/lib/utils"
import { site } from "@/lib/site-config"

export function TongueLMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      {/* Plump organic curved tongue licking out to form the L */}
      <path
        d="M9 5C9 3.343 10.343 2 12 2H17C18.657 2 20 3.343 20 5V17.5C20 22 22.8 24.4 27.8 23.6C32.5 22.8 36.2 21.8 39.2 24.2C42.2 26.6 42.4 31.4 39.4 35.1C35.8 39.6 28.8 41.8 21.5 41.5C13.5 41.1 9 35.8 9 27.2V5Z"
        fill="url(#tongueGrad)"
      />
      {/* Soft center tongue groove following the curve */}
      <path
        d="M14.5 7.5V22.5C14.5 28.5 17.8 32.8 24.5 32.8C28.8 32.8 32.5 31.4 35.2 29.2"
        stroke="#8C1D1B"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.5"
      />
      {/* Wet glossy highlight near the curled tip */}
      <path
        d="M27.5 27.2C31.2 26.4 34.4 26.6 36.2 28.1"
        stroke="#FFE0DC"
        strokeWidth="2.3"
        strokeLinecap="round"
        opacity="0.88"
      />
      <ellipse cx="22.2" cy="36.2" rx="2.6" ry="1.2" fill="#FFD1CB" opacity="0.55" />
      <defs>
        <linearGradient
          id="tongueGrad"
          x1="12"
          y1="2"
          x2="38"
          y2="40"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#F05252" />
          <stop offset="55%" stopColor="#DF2E2E" />
          <stop offset="100%" stopColor="#B91C1C" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function Logo({
  className,
  tone = "light",
}: {
  className?: string
  tone?: "light" | "dark"
  priority?: boolean
}) {
  const inkClass = tone === "light" ? "text-sand-light" : "text-ink"

  return (
    <span
      aria-label={site.name}
      className={cn(
        "inline-flex flex-col items-start leading-none select-none",
        inkClass,
        className
      )}
    >
      <span className="inline-flex items-end font-display text-[1.15rem] leading-[0.82] font-extrabold tracking-tight sm:text-[1.45rem]">
        <span>FI</span>
        <TongueLMark className="-mx-[1px] mb-[1px] h-[1.1rem] w-auto sm:h-[1.35rem]" />
        <span>L</span>
      </span>
      <span
        className={cn(
          "pl-[1px] font-script-accent text-[0.78rem] leading-[0.9] font-semibold tracking-normal sm:text-[0.95rem]",
          tone === "light" ? "text-yellow-500" : "text-yellow-800"
        )}
      >
        ur belly
      </span>
    </span>
  )
}

const mural = {
  cream: imgPalmMural,
  dark: imgPalmMuralDark,
} as const

export function PalmBackdrop({
  tone = "cream",
  strength = 0.34,
  position = "center",
  className,
}: {
  tone?: "cream" | "dark"
  strength?: number
  position?: string
  className?: string
}) {
  const scrim = tone === "cream" ? "var(--ch-sand-light)" : "var(--ch-espresso)"

  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 -z-10", className)}
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url(${mural[tone].src})`,
          backgroundSize: "cover",
          backgroundPosition: position,
          backgroundRepeat: "no-repeat",
        }}
      />
      <div
        className="absolute inset-0"
        style={{ backgroundColor: scrim, opacity: 1 - strength }}
      />
    </div>
  )
}

/** Five filled stars, used in the testimonial cards. */
export function Stars({ className }: { className?: string }) {
  return (
    <div
      className={cn("flex items-center gap-1 text-gold", className)}
      role="img"
      aria-label="Rated 5 out of 5"
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 24 24" fill="currentColor" className="size-4">
          <path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9L12 2.6z" />
        </svg>
      ))}
    </div>
  )
}

/** Simple, crisp WhatsApp glyph (lucide has no brand icons). */
export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={cn("size-4", className)}>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.65.08-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.53.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.38-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.07-.13-.27-.2-.57-.35z" />
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.46 1.32 4.96L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.9-4.45 9.9-9.91A9.85 9.85 0 0 0 12.04 2zm0 18.15h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.11.82.83-3.04-.2-.31a8.19 8.19 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.24-8.23a8.19 8.19 0 0 1 8.22 8.24c0 4.54-3.7 8.23-8.23 8.23z" />
    </svg>
  )
}

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={cn("size-4", className)}>
      <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.8 3.8 0 0 1-1.38-.9 3.8 3.8 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16zm0 2.16c-3.14 0-3.51.01-4.75.07-1.15.05-1.77.24-2.18.4-.55.21-.94.47-1.35.88-.41.41-.67.8-.88 1.35-.16.41-.35 1.03-.4 2.18-.06 1.24-.07 1.61-.07 4.75s.01 3.51.07 4.75c.05 1.15.24 1.77.4 2.18.21.55.47.94.88 1.35.41.41.8.67 1.35.88.41.16 1.03.35 2.18.4 1.24.06 1.61.07 4.75.07s3.51-.01 4.75-.07c1.15-.05 1.77-.24 2.18-.4.55-.21.94-.47 1.35-.88.41-.41.67-.8.88-1.35.16-.41.35-1.03.4-2.18.06-1.24.07-1.61.07-4.75s-.01-3.51-.07-4.75c-.05-1.15-.24-1.77-.4-2.18a3.64 3.64 0 0 0-.88-1.35 3.64 3.64 0 0 0-1.35-.88c-.41-.16-1.03-.35-2.18-.4-1.24-.06-1.61-.07-4.75-.07zm0 3.67a5.01 5.01 0 1 1 0 10.02 5.01 5.01 0 0 1 0-10.02zm0 8.26a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5zm6.38-8.46a1.17 1.17 0 1 1-2.34 0 1.17 1.17 0 0 1 2.34 0z" />
    </svg>
  )
}

export function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={cn("size-4", className)}>
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.45 2.91h-2.33v7.03C18.34 21.24 22 17.08 22 12.06z" />
    </svg>
  )
}

export function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={cn("size-4", className)}>
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.59 2.59 0 1 1 .77-5.06V9.69a5.67 5.67 0 0 0-.77-.05 5.68 5.68 0 1 0 5.68 5.68V9.01a7.35 7.35 0 0 0 4.29 1.38V7.3a4.28 4.28 0 0 1-3.23-1.48z" />
    </svg>
  )
}
