import { sql } from "drizzle-orm"
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"

export const imageKindEnum = pgEnum("image_kind", [
  "plate",
  "topdown",
  "detail",
])

export const category = pgTable("category", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  iconKey: text("icon_key").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
})

export const menuItem = pgTable(
  "menu_item",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => category.id, { onDelete: "restrict" }),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    description: text("description").notNull(),
    priceKobo: integer("price_kobo").notNull(),
    prepMinutes: integer("prep_minutes").default(20).notNull(),
    spiceLevel: integer("spice_level").default(0).notNull(),
    isAvailable: boolean("is_available").default(false).notNull(),
    isFeatured: boolean("is_featured").default(false).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("menu_item_category_sort_idx").on(table.categoryId, table.sortOrder),
    check("menu_item_price_non_neg", sql`${table.priceKobo} >= 0`),
    check(
      "menu_item_spice_range",
      sql`${table.spiceLevel} >= 0 AND ${table.spiceLevel} <= 3`
    ),
  ]
)

export const menuItemImage = pgTable(
  "menu_item_image",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    menuItemId: uuid("menu_item_id")
      .notNull()
      .references(() => menuItem.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    alt: text("alt").notNull(),
    kind: imageKindEnum("kind").default("plate").notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("menu_item_image_item_idx").on(table.menuItemId)]
)

export const dietaryTag = pgTable("dietary_tag", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  label: text("label").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
})

export const menuItemTag = pgTable(
  "menu_item_tag",
  {
    menuItemId: uuid("menu_item_id")
      .notNull()
      .references(() => menuItem.id, { onDelete: "cascade" }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => dietaryTag.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.menuItemId, table.tagId] })]
)

export const optionGroup = pgTable("option_group", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(),
  minSelect: integer("min_select").default(0).notNull(),
  maxSelect: integer("max_select").default(1).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
})

export const option = pgTable(
  "option",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    groupId: uuid("group_id")
      .notNull()
      .references(() => optionGroup.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    priceDeltaKobo: integer("price_delta_kobo").default(0).notNull(),
    isAvailable: boolean("is_available").default(true).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("option_group_idx").on(table.groupId)]
)

export const itemOptionGroup = pgTable(
  "item_option_group",
  {
    menuItemId: uuid("menu_item_id")
      .notNull()
      .references(() => menuItem.id, { onDelete: "cascade" }),
    optionGroupId: uuid("option_group_id")
      .notNull()
      .references(() => optionGroup.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").default(0).notNull(),
  },
  (table) => [primaryKey({ columns: [table.menuItemId, table.optionGroupId] })]
)
