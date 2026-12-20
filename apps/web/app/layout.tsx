import { Suspense } from "react"
import type { Metadata, Viewport } from "next"
import {
  Bricolage_Grotesque,
  DM_Sans,
  Kaushan_Script,
} from "next/font/google"

import "@workspace/ui/globals.css"
import { ToastProvider } from "@workspace/ui/components/toast"
import { cn } from "@workspace/ui/lib/utils"
import { CartDrawer } from "@/components/cart/cart-drawer"
import { CartProvider } from "@/components/cart/cart-provider"
import { GridOverlay } from "@/components/dev/grid-overlay"
import { ScrollMotionObserver } from "@/components/motion/scroll-motion-observer"
import { MobileBottomNav } from "@/components/site/mobile-bottom-nav"
import { ThemeProvider } from "@/components/theme-provider"
import { site } from "@/lib/site-config"

const fontDisplay = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
})

const fontSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-sans",
  display: "swap",
})

const fontScript = Kaushan_Script({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-script",
  display: "swap",
})

export const metadata: Metadata = {
  title: `${site.name} — ${site.tagline}`,
  description:
    "Nigerian staples, swallows, soups, suya, small chops, and chilled drinks. Order online for pickup, delivery, or dine-in.",
  keywords: [
    "Nigerian restaurant",
    "Nigerian food",
    "jollof rice",
    "suya",
    "online food ordering",
    site.name,
  ],
  openGraph: {
    title: `${site.name} — ${site.tagline}`,
    description:
      "Nigerian staples, swallows, soups, suya, small chops, and chilled drinks.",
    locale: "en_NG",
    type: "website",
  },
}

export const viewport: Viewport = {
  themeColor: "#fffbd1",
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
      <body className="bg-background pb-16 text-foreground lg:pb-0">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-full focus:bg-yellow-500 focus:px-4 focus:font-display focus:text-sm focus:font-bold focus:text-ink focus:shadow-card"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <ToastProvider>
            <CartProvider>
              <ScrollMotionObserver />
              {children}
              <MobileBottomNav />
              <CartDrawer />
              <Suspense fallback={null}>
                <GridOverlay />
              </Suspense>
            </CartProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
