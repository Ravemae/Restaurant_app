import {
  FacebookIcon,
  InstagramIcon,
  Logo,
  PalmBackdrop,
  TikTokIcon,
} from "@/components/site/brand"
import { navLinks, site } from "@/lib/site-config"

export function SiteFooter() {
  const socials = [
    { href: site.social.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: site.social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: site.social.tiktok, label: "TikTok", Icon: TikTokIcon },
  ]

  return (
    <footer className="relative isolate overflow-hidden bg-espresso">
      <PalmBackdrop tone="dark" />

      <div className="ch-container grid gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_auto_minmax(0,1fr)] lg:gap-16 lg:px-10">
        <Logo className="w-[150px]" />

        <nav aria-label="Footer">
          <h2 className="ch-eyebrow text-sand/55">Quick links</h2>
          <ul className="mt-4 space-y-1.5">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-[0.82rem] text-sand/75 transition-colors hover:text-gold-soft"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="ch-eyebrow text-sand/55">Follow us</h2>
          <div className="mt-4 flex items-center gap-3.5 text-sand/75">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={label}
                className="transition-colors hover:text-gold-soft"
              >
                <Icon className="size-[1.15rem]" />
              </a>
            ))}
          </div>
          <p className="mt-4 text-[0.82rem] text-sand/60">{site.social.handle}</p>
        </div>

        <p className="font-script text-[1.7rem] text-gold-soft/85 sm:text-3xl lg:self-center lg:text-right">
          {site.tagline}
        </p>
      </div>

      <div className="border-t border-bark-soft">
        <div className="ch-container flex flex-col gap-2 px-5 py-4 text-[0.7rem] text-sand/45 sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <p>
            &copy; {new Date().getFullYear()} {site.name}. All Rights Reserved.
          </p>
          <p>{site.strapline}</p>
        </div>
      </div>
    </footer>
  )
}
