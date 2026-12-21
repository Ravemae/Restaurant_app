import { and, asc, eq, ilike, isNull, or, sql } from "drizzle-orm"

import { getDb } from "../index"
import {
  category,
  dietaryTag,
  itemOptionGroup,
  menuItem,
  menuItemImage,
  promoBanner,
} from "../schema/index"

const ngnFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
})

export function formatNairaFromKobo(kobo: number): string {
  return ngnFormatter.format(kobo / 100)
}

export async function getCategories() {
  const db = getDb()
  const rows = await db
    .select({
      id: category.id,
      slug: category.slug,
      name: category.name,
      sortOrder: category.sortOrder,
      iconKey: category.iconKey,
      itemCount: sql<number>`count(${menuItem.id})::int`,
    })
    .from(category)
    .leftJoin(
      menuItem,
      and(eq(menuItem.categoryId, category.id), isNull(menuItem.archivedAt))
    )
    .where(eq(category.isActive, true))
    .groupBy(category.id)
    .orderBy(asc(category.sortOrder))

  return rows
}

export async function getDietaryTags() {
  const db = getDb()
  return db.select().from(dietaryTag).orderBy(asc(dietaryTag.label))
}

export type MenuFilterInput = {
  categorySlug?: string
  search?: string
  tagSlugs?: string[]
  availableOnly?: boolean
}

export async function getMenuItems(filters: MenuFilterInput = {}) {
  const db = getDb()

  const conditions = [isNull(menuItem.archivedAt)]

  if (filters.categorySlug) {
    const [cat] = await db
      .select({ id: category.id })
      .from(category)
      .where(
        and(eq(category.slug, filters.categorySlug), eq(category.isActive, true))
      )
      .limit(1)
    if (!cat) {
      return []
    }
    conditions.push(eq(menuItem.categoryId, cat.id))
  }

  if (filters.availableOnly) {
    conditions.push(eq(menuItem.isAvailable, true))
  }

  const trimmedSearch = filters.search?.trim()
  if (trimmedSearch) {
    const pattern = `%${trimmedSearch}%`
    const searchCond = or(
      ilike(menuItem.name, pattern),
      ilike(menuItem.description, pattern)
    )
    if (searchCond) conditions.push(searchCond)
  }

  const rows = await db.query.menuItem.findMany({
    where: and(...conditions),
    orderBy: [asc(menuItem.sortOrder), asc(menuItem.name)],
    with: {
      category: true,
      images: {
        orderBy: [asc(menuItemImage.sortOrder)],
      },
      tags: {
        with: {
          tag: true,
        },
      },
    },
  })

  if (filters.tagSlugs && filters.tagSlugs.length > 0) {
    const required = new Set(filters.tagSlugs)
    return rows.filter((item) =>
      item.tags.some((t) => required.has(t.tag.slug))
    )
  }

  return rows
}

export type MenuItemListEntry = Awaited<ReturnType<typeof getMenuItems>>[number]

export async function getDishBySlug(slug: string) {
  const db = getDb()
  return db.query.menuItem.findFirst({
    where: and(eq(menuItem.slug, slug), isNull(menuItem.archivedAt)),
    with: {
      category: true,
      images: {
        orderBy: [asc(menuItemImage.sortOrder)],
      },
      tags: {
        with: {
          tag: true,
        },
      },
      optionGroups: {
        orderBy: [asc(itemOptionGroup.sortOrder)],
        with: {
          optionGroup: {
            with: {
              options: true,
            },
          },
        },
      },
    },
  })
}

export type DishDetail = NonNullable<Awaited<ReturnType<typeof getDishBySlug>>>

export async function getActivePromoBanners() {
  const db = getDb()
  return db
    .select()
    .from(promoBanner)
    .where(eq(promoBanner.isActive, true))
    .orderBy(asc(promoBanner.sortOrder))
}

export type ActivePromoBanner = Awaited<
  ReturnType<typeof getActivePromoBanners>
>[number]

export interface DefaultComboSelection {
  optionIds: string[]
  optionLabels: string[]
  extraKobo: number
}

export async function getDefaultCombosByDishIds(
  menuItemIds: string[]
): Promise<Record<string, DefaultComboSelection>> {
  if (menuItemIds.length === 0) return {}
  const db = getDb()
  const rows = await db.query.itemOptionGroup.findMany({
    where: (tbl, { inArray }) => inArray(tbl.menuItemId, menuItemIds),
    orderBy: (tbl, { asc }) => [asc(tbl.sortOrder)],
    with: {
      optionGroup: {
        with: {
          options: true,
        },
      },
    },
  })

  const result: Record<string, DefaultComboSelection> = {}
  for (const row of rows) {
    const group = row.optionGroup
    if (!group || group.minSelect <= 0) continue

    const available = group.options.filter((o) => o.isAvailable)
    const picked = available.slice(0, group.minSelect)
    if (picked.length === 0) continue

    const entry = (result[row.menuItemId] ??= {
      optionIds: [],
      optionLabels: [],
      extraKobo: 0,
    })
    for (const opt of picked) {
      entry.optionIds.push(opt.id)
      entry.optionLabels.push(opt.name)
      entry.extraKobo += opt.priceDeltaKobo
    }
  }

  return result
}
