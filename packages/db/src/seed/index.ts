import { existsSync } from "node:fs"
import { resolve } from "node:path"
import { eq } from "drizzle-orm"

import { getDb } from "../index"
import {
  category,
  deliveryZone,
  dietaryTag,
  itemOptionGroup,
  menuItem,
  menuItemImage,
  menuItemTag,
  openingHours,
  option,
  optionGroup,
  promoBanner,
  setting,
} from "../schema/index"
import { getSeedDishImageUrl } from "./dish-images"
import {
  seedCategories,
  seedDishes,
  seedOptionGroups,
  seedTags,
} from "./menu-data"

const rootEnvLocal = resolve(process.cwd(), "../../.env.local")
if (existsSync(rootEnvLocal) && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(rootEnvLocal)
}

export async function runSeed() {
  const db = getDb()

  // 1. Categories (upsert by slug)
  const categoryMap = new Map<string, string>()
  for (const cat of seedCategories) {
    const [row] = await db
      .insert(category)
      .values(cat)
      .onConflictDoUpdate({
        target: category.slug,
        set: {
          name: cat.name,
          sortOrder: cat.sortOrder,
          iconKey: cat.iconKey,
          isActive: true,
          updatedAt: new Date(),
        },
      })
      .returning({ id: category.id, slug: category.slug })
    if (row) categoryMap.set(row.slug, row.id)
  }

  // 2. Dietary tags (upsert by slug)
  const tagMap = new Map<string, string>()
  for (const tag of seedTags) {
    const [row] = await db
      .insert(dietaryTag)
      .values(tag)
      .onConflictDoUpdate({
        target: dietaryTag.slug,
        set: {
          label: tag.label,
          updatedAt: new Date(),
        },
      })
      .returning({ id: dietaryTag.id, slug: dietaryTag.slug })
    if (row) tagMap.set(row.slug, row.id)
  }

  // 3. Option groups and options (idempotent by group name + option name)
  const groupMap = new Map<string, string>()
  for (const group of seedOptionGroups) {
    const [groupRow] = await db
      .insert(optionGroup)
      .values({
        name: group.name,
        minSelect: group.minSelect,
        maxSelect: group.maxSelect,
      })
      .onConflictDoUpdate({
        target: optionGroup.name,
        set: {
          minSelect: group.minSelect,
          maxSelect: group.maxSelect,
          updatedAt: new Date(),
        },
      })
      .returning({ id: optionGroup.id, name: optionGroup.name })

    if (!groupRow) continue
    groupMap.set(groupRow.name, groupRow.id)

    const existingOptions = await db
      .select({ name: option.name })
      .from(option)
      .where(eq(option.groupId, groupRow.id))
    const existingNames = new Set(existingOptions.map((o) => o.name))
    const missingOptions = group.options
      .filter((opt) => !existingNames.has(opt.name))
      .map((opt) => ({
        groupId: groupRow.id,
        name: opt.name,
        priceDeltaKobo: opt.priceDeltaKobo,
        isAvailable: true,
      }))
    if (missingOptions.length > 0) {
      await db.insert(option).values(missingOptions)
    }
  }

  // 4. 60 Menu items (batch upsert by slug, then batch tags/options/images)
  const itemRows: { id: string; slug: string }[] = []
  for (let i = 0; i < seedDishes.length; i++) {
    const dish = seedDishes[i]
    if (!dish) continue
    const categoryId = categoryMap.get(dish.categorySlug)
    if (!categoryId) {
      throw new Error(`Missing category for slug ${dish.categorySlug}`)
    }
    const [row] = await db
      .insert(menuItem)
      .values({
        categoryId,
        slug: dish.slug,
        name: dish.name,
        description: dish.description,
        priceKobo: 0,
        prepMinutes: dish.prepMinutes,
        spiceLevel: dish.spiceLevel,
        isAvailable: false,
        isFeatured: Boolean(dish.isFeatured),
        sortOrder: i + 1,
      })
      .onConflictDoUpdate({
        target: menuItem.slug,
        set: {
          categoryId,
          name: dish.name,
          description: dish.description,
          prepMinutes: dish.prepMinutes,
          spiceLevel: dish.spiceLevel,
          isFeatured: Boolean(dish.isFeatured),
          sortOrder: i + 1,
          updatedAt: new Date(),
        },
      })
      .returning({ id: menuItem.id, slug: menuItem.slug })
    if (row) itemRows.push(row)
  }

  const itemIdBySlug = new Map(itemRows.map((r) => [r.slug, r.id]))
  const tagLinks: { menuItemId: string; tagId: string }[] = []
  const optionGroupLinks: {
    menuItemId: string
    optionGroupId: string
    sortOrder: number
  }[] = []

  const existingImages = await db
    .select({ menuItemId: menuItemImage.menuItemId })
    .from(menuItemImage)
  const itemsWithImages = new Set(existingImages.map((img) => img.menuItemId))
  const imageRows: {
    menuItemId: string
    url: string
    alt: string
    kind: "plate"
    width: number
    height: number
    sortOrder: number
  }[] = []

  for (const dish of seedDishes) {
    const menuItemId = itemIdBySlug.get(dish.slug)
    if (!menuItemId) continue

    for (const tagSlug of dish.tags) {
      const tagId = tagMap.get(tagSlug)
      if (tagId) tagLinks.push({ menuItemId, tagId })
    }
    for (let gIdx = 0; gIdx < dish.optionGroups.length; gIdx++) {
      const groupName = dish.optionGroups[gIdx]
      if (!groupName) continue
      const optionGroupId = groupMap.get(groupName)
      if (optionGroupId) {
        optionGroupLinks.push({ menuItemId, optionGroupId, sortOrder: gIdx + 1 })
      }
    }
    const imageUrl = getSeedDishImageUrl(dish.slug)
    if (!itemsWithImages.has(menuItemId)) {
      imageRows.push({
        menuItemId,
        url: imageUrl,
        alt: dish.imageAlt,
        kind: "plate",
        width: 1000,
        height: 1000,
        sortOrder: 1,
      })
    } else {
      await db
        .update(menuItemImage)
        .set({ url: imageUrl, alt: dish.imageAlt, updatedAt: new Date() })
        .where(eq(menuItemImage.menuItemId, menuItemId))
    }
  }

  if (tagLinks.length > 0) {
    await db.insert(menuItemTag).values(tagLinks).onConflictDoNothing()
  }
  if (optionGroupLinks.length > 0) {
    await db
      .insert(itemOptionGroup)
      .values(optionGroupLinks)
      .onConflictDoNothing()
  }
  if (imageRows.length > 0) {
    await db.insert(menuItemImage).values(imageRows)
  }

  // 5. Starter delivery zones
  await db
    .insert(deliveryZone)
    .values([
      {
        name: "Zone A (Central)",
        feeKobo: 150000,
        minOrderKobo: 300000,
        etaMinutes: 35,
        isActive: true,
      },
      {
        name: "Zone B (Outer)",
        feeKobo: 250000,
        minOrderKobo: 500000,
        etaMinutes: 50,
        isActive: true,
      },
    ])
    .onConflictDoNothing({ target: deliveryZone.name })

  // 6. Opening hours (0 = Sunday .. 6 = Saturday)
  await db
    .insert(openingHours)
    .values(
      Array.from({ length: 7 }, (_, weekday) => ({
        weekday,
        opens: weekday === 1 ? "11:00" : "10:00",
        closes: "22:00",
        isClosed: false,
      }))
    )
    .onConflictDoNothing({ target: openingHours.weekday })

  // 7. Operational settings
  await db
    .insert(setting)
    .values([
      { key: "accepting_orders", value: true },
      { key: "prep_buffer_minutes", value: 15 },
    ])
    .onConflictDoNothing({ target: setting.key })

  // 8. Promotional banners
  const promoBanners = [
    {
      slug: "party-jollof-zobo-combo",
      badge: "Chef's Promo",
      title: "Order Party Jollof & Chicken, pair with chilled Zobo",
      subtitle: "Freshly cooked over fire with fried plantain and coleslaw.",
      ctaLabel: "Order Jollof",
      ctaHref: "/dish/jollof-rice",
      imageUrl: "/dishes/topdown/top-pick-jollof-chicken.webp",
      tone: "green",
      sortOrder: 1,
      isActive: true,
    },
    {
      slug: "suya-night-special",
      badge: "Grill Special",
      title: "Smoky Beef Suya & Nkwobi straight off the coals",
      subtitle: "Dusted in house yaji spice with red onions and utazi.",
      ctaLabel: "Explore Grills",
      ctaHref: "/menu/grills",
      imageUrl: "/dishes/topdown/suya.webp",
      tone: "yellow",
      sortOrder: 2,
      isActive: true,
    },
    {
      slug: "small-chops-box",
      badge: "Party Pack",
      title: "Puff Puff, Akara, Samosas & Meat Pies made fresh",
      subtitle: "Mix your favourite small chops for sharing or quick bites.",
      ctaLabel: "Shop Small Chops",
      ctaHref: "/menu/snacks",
      imageUrl: "/dishes/topdown/puff-puff.webp",
      tone: "cream",
      sortOrder: 3,
      isActive: true,
    },
  ]

  for (const banner of promoBanners) {
    await db
      .insert(promoBanner)
      .values(banner)
      .onConflictDoUpdate({
        target: promoBanner.slug,
        set: {
          badge: banner.badge,
          title: banner.title,
          subtitle: banner.subtitle,
          ctaLabel: banner.ctaLabel,
          ctaHref: banner.ctaHref,
          imageUrl: banner.imageUrl,
          tone: banner.tone,
          sortOrder: banner.sortOrder,
          isActive: banner.isActive,
          updatedAt: new Date(),
        },
      })
  }
}

runSeed()
  .then(() => {
    process.stdout.write(`Seeded ${seedDishes.length} dishes successfully.\n`)
    process.exit(0)
  })
  .catch((err) => {
    process.stderr.write(`Seed failed: ${String(err)}\n`)
    process.exit(1)
  })
