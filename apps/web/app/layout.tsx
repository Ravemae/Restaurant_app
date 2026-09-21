import type { Metadata, Viewport } from "next"
import { Dancing_Script, Inter, Outfit } from "next/font/google"

import "@workspace/ui/globals.css"
import { cn } from "@workspace/ui/lib/utils"
import { site } from "@/lib/site-config"
import imgHeroPoolside from "@public/images/hero-poolside.jpg"

// Display face for headings, nav and buttons.
const fontDisplay = Outfit({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
})

// Body copy.
const fontSans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})

// Handwritten accent, used for the wordmark and the pull quotes.
const fontScript = Dancing_Script({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-script",
  display: "swap",
})

export const metadata: Metadata = {
  title: `${site.name} Abuja — ${site.tagline}`,
  description:
    "Restaurant, bar, pool and fully equipped gym in Life Camp, Abuja. Great food, signature drinks, poolside dining and unforgettable events.",
  keywords: [
    "restaurant Abuja",
    "Life Camp Abuja",
    "poolside dining Abuja",
    "gym Abuja",
    "event venue Abuja",
    "The Clubhouse Abuja",
  ],
  openGraph: {
    title: `${site.name} Abuja — ${site.tagline}`,
    description:
      "Dine. Unwind. Train. Celebrate. Restaurant, bar, pool and gym in Life Camp, Abuja.",
    locale: "en_NG",
    type: "website",
    images: [{ url: imgHeroPoolside.src, width: imgHeroPoolside.width, height: imgHeroPoolside.height }],
  },
}

export const viewport: Viewport = {
  themeColor: "#19120a",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en-NG"
      suppressHydrationWarning
      className={cn(
        "scroll-smooth antialiased",
        fontSans.variable,
        fontDisplay.variable,
        fontScript.variable
      )}
    >
      <body className="bg-sand-light">{children}</body>
    </html>
  )
}
