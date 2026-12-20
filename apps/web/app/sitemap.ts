import type { MetadataRoute } from "next"

import { getCategories, getMenuItems } from "@workspace/db/queries/menu"

import { getServerEnv } from "@/lib/env"

export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getServerEnv().BETTER_AUTH_URL ?? "http://localhost:3000"
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/menu`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
  ]

  try {
    const [categories, items] = await Promise.all([
      getCategories(),
      getMenuItems({}),
    ])

    const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => ({
      url: `${baseUrl}/menu/${cat.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    }))

    const dishRoutes: MetadataRoute.Sitemap = items.map((item) => ({
      url: `${baseUrl}/dish/${item.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    }))

    return [...staticRoutes, ...categoryRoutes, ...dishRoutes]
  } catch {
    return staticRoutes
  }
}
