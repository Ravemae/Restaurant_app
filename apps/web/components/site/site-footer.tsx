import Link from "next/link"

import {
  FacebookIcon,
  InstagramIcon,
  Logo,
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
    <footer className="bg-green-950 text-sun-100">
      <div className="mx-auto grid max-w-[1240px] gap-fib-5u px-fib-2u py-fib-8u sm:grid-cols-2 lg:grid-cols-4 lg:px-fib-3u">
        <div className="space-y-fib-2u">
          <Logo tone="light" className="text-sun-100" />
          <p className="font-script-accent text-fib-21 text-yellow-500">
            {site.tagline}
          </p>
          <p className="text-fib-13 text-sun-200/80">{site.strapline}</p>
        </div>

        <nav aria-label="Footer">
          <h2 className="text-fib-13 font-semibold tracking-wider text-sun-200/70 uppercase">
            Quick links
          </h2>
          <ul className="mt-fib-2u space-y-1">
            {navLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center text-fib-13 text-sun-100/85 hover:text-yellow-500 focus-visible:ring-3 focus-visible:ring-yellow-500 focus-visible:outline-none"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-fib-13 font-semibold tracking-wider text-sun-200/70 uppercase">
            Opening hours
          </h2>
          <dl className="mt-fib-2u space-y-fib-1u">
            {site.hours.map((group) => (
              <div key={group.label}>
                <dt className="text-fib-13 font-semibold text-white">
                  {group.label}
                </dt>
                {group.rows.map((row) => (
                  <dd
                    key={row.days}
                    className="text-fib-13 text-sun-200/80"
                  >
                    {row.days}: {row.time}
                  </dd>
                ))}
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h2 className="text-fib-13 font-semibold tracking-wider text-sun-200/70 uppercase">
            Follow us
          </h2>
          <div className="mt-fib-2u flex items-center gap-fib-2u">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={label}
                className="inline-flex size-11 min-w-11 items-center justify-center rounded-full border border-white/15 text-sun-100 hover:border-yellow-500 hover:text-yellow-500 focus-visible:ring-3 focus-visible:ring-yellow-500 focus-visible:outline-none"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
          <p className="mt-fib-2u text-fib-13 text-sun-200/75">
            {site.social.handle}
          </p>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-fib-1u px-fib-2u py-fib-2u text-fib-13 text-sun-200/70 sm:flex-row sm:items-center sm:justify-between lg:px-fib-3u">
          <p>
            &copy; {new Date().getFullYear()} {site.name}. All Rights Reserved.
          </p>
          <p>Pickup · Delivery · Dine-in</p>
        </div>
      </div>
    </footer>
  )
}
