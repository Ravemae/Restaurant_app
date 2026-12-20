import type { MetadataRoute } from "next"

import { getServerEnv } from "@/lib/env"

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getServerEnv().BETTER_AUTH_URL ?? "http://localhost:3000"

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/menu", "/menu/", "/dish/"],
        disallow: [
          "/admin",
          "/account",
          "/api/",
          "/cart",
          "/checkout",
          "/order/",
          "/login",
          "/register",
          "/dev/",
          "/tokens",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
