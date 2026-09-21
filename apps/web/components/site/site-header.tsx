"use client"

import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import {
  FacebookIcon,
  InstagramIcon,
  Logo,
  TikTokIcon,
  WhatsAppIcon,
} from "@/components/site/brand"
import { GoldButton } from "@/components/site/cta"
import { navLinks, reserveUrl, site } from "@/lib/site-config"

export function SiteHeader() {
  // The bar is transparent over the hero and turns solid once you scroll past it.
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Prevent the page scrolling behind the open mobile drawer.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  const socials = [
    { href: site.social.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: site.social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: site.social.tiktok, label: "TikTok", Icon: TikTokIcon },
  ]

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-espresso/95 py-2 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.9)] backdrop-blur-md"
          : "bg-gradient-to-b from-black/55 to-transparent py-3"
      )}
    >
      <div className="ch-container flex items-center gap-3 px-4 sm:gap-4 sm:px-5 lg:gap-6 lg:px-10">
        <a href="#top" aria-label={`${site.name} — home`} className="shrink-0">
          {/* The wordmark is tall, so it shrinks once the bar goes solid. */}
          <Logo
            priority
            className={cn(
              "transition-all duration-300",
              scrolled
                ? "w-[70px] sm:w-[78px] lg:w-[90px]"
                : "w-[86px] sm:w-[98px] lg:w-[118px]"
            )}
          />
        </a>

        <nav
          className="ml-auto hidden items-center gap-5 lg:flex xl:gap-7"
          aria-label="Main"
        >
          {navLinks.map((link, i) => (
            <a
              key={link.href}
              href={link.href}
              className={cn(
                "font-display text-[0.72rem] font-semibold tracking-[0.18em] uppercase transition-colors",
                // "Home" is the landing state, so it carries the active underline.
                i === 0
                  ? "text-gold-soft after:mt-1.5 after:block after:h-px after:w-full after:bg-gold-soft"
                  : "text-sand-light/85 hover:text-gold-soft"
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-4 lg:ml-0">
          <div className="hidden items-center gap-3 text-sand-light/80 xl:flex">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={label}
                className="transition-colors hover:text-gold-soft"
              >
                <Icon className="size-[1.05rem]" />
              </a>
            ))}
          </div>

          <GoldButton
            href={reserveUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="hidden px-5 py-2.5 text-[0.65rem] sm:inline-flex"
          >
            <WhatsAppIcon className="size-4" />
            Reserve a table
          </GoldButton>

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            className="-mr-1 grid size-11 place-items-center rounded-full text-sand-light lg:hidden"
          >
            <Menu className="size-6" />
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <div
        className={cn(
          "fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-espresso pb-10 transition-opacity duration-300 lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        <div className="flex items-center justify-between px-4 py-4 sm:px-5">
          <Logo className="w-[86px]" />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="-mr-1 grid size-11 place-items-center rounded-full text-sand-light"
          >
            <X className="size-6" />
          </button>
        </div>

        <nav className="flex flex-col px-6 pt-4 sm:px-7 sm:pt-6" aria-label="Mobile">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="ch-display border-b border-bark-soft py-3.5 text-2xl text-sand-light transition-colors hover:text-gold-soft sm:py-4"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="px-6 pt-7 sm:px-7 sm:pt-8">
          <GoldButton
            href={reserveUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="w-full justify-center"
          >
            <WhatsAppIcon />
            Reserve a table
          </GoldButton>

          <div className="mt-8 flex items-center gap-5 text-sand-light/80">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={label}
                className="transition-colors hover:text-gold-soft"
              >
                <Icon className="size-5" />
              </a>
            ))}
            <span className="text-xs tracking-wide">{site.social.handle}</span>
          </div>
        </div>
      </div>
    </header>
  )
}
