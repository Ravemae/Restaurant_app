import { relations } from "drizzle-orm"

import { account, session, user } from "./auth"
import {
  category,
  dietaryTag,
  itemOptionGroup,
  menuItem,
  menuItemImage,
  menuItemTag,
  option,
  optionGroup,
} from "./catalog"
import {
  address,
  deliveryZone,
  order,
  orderEvent,
  orderItem,
  orderItemOption,
  payment,
  promoCode,
  review,
} from "./commerce"

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  addresses: many(address),
  orders: many(order),
  reviews: many(review),
}))

export const categoryRelations = relations(category, ({ many }) => ({
  items: many(menuItem),
}))

export const menuItemRelations = relations(menuItem, ({ one, many }) => ({
  category: one(category, {
    fields: [menuItem.categoryId],
    references: [category.id],
  }),
  images: many(menuItemImage),
  tags: many(menuItemTag),
  optionGroups: many(itemOptionGroup),
}))

export const menuItemImageRelations = relations(menuItemImage, ({ one }) => ({
  menuItem: one(menuItem, {
    fields: [menuItemImage.menuItemId],
    references: [menuItem.id],
  }),
}))

export const dietaryTagRelations = relations(dietaryTag, ({ many }) => ({
  items: many(menuItemTag),
}))

export const menuItemTagRelations = relations(menuItemTag, ({ one }) => ({
  menuItem: one(menuItem, {
    fields: [menuItemTag.menuItemId],
    references: [menuItem.id],
  }),
  tag: one(dietaryTag, {
    fields: [menuItemTag.tagId],
    references: [dietaryTag.id],
  }),
}))

export const optionGroupRelations = relations(optionGroup, ({ many }) => ({
  options: many(option),
  items: many(itemOptionGroup),
}))

export const optionRelations = relations(option, ({ one }) => ({
  group: one(optionGroup, {
    fields: [option.groupId],
    references: [optionGroup.id],
  }),
}))

export const itemOptionGroupRelations = relations(
  itemOptionGroup,
  ({ one }) => ({
    menuItem: one(menuItem, {
      fields: [itemOptionGroup.menuItemId],
      references: [menuItem.id],
    }),
    optionGroup: one(optionGroup, {
      fields: [itemOptionGroup.optionGroupId],
      references: [optionGroup.id],
    }),
  })
)

export const orderRelations = relations(order, ({ one, many }) => ({
  user: one(user, {
    fields: [order.userId],
    references: [user.id],
  }),
  deliveryZone: one(deliveryZone, {
    fields: [order.deliveryZoneId],
    references: [deliveryZone.id],
  }),
  promoCode: one(promoCode, {
    fields: [order.promoCodeId],
    references: [promoCode.id],
  }),
  items: many(orderItem),
  events: many(orderEvent),
  payments: many(payment),
  review: one(review),
}))

export const orderItemRelations = relations(orderItem, ({ one, many }) => ({
  order: one(order, {
    fields: [orderItem.orderId],
    references: [order.id],
  }),
  menuItem: one(menuItem, {
    fields: [orderItem.menuItemId],
    references: [menuItem.id],
  }),
  options: many(orderItemOption),
}))

export const orderItemOptionRelations = relations(
  orderItemOption,
  ({ one }) => ({
    orderItem: one(orderItem, {
      fields: [orderItemOption.orderItemId],
      references: [orderItem.id],
    }),
    option: one(option, {
      fields: [orderItemOption.optionId],
      references: [option.id],
    }),
  })
)

export const orderEventRelations = relations(orderEvent, ({ one }) => ({
  order: one(order, {
    fields: [orderEvent.orderId],
    references: [order.id],
  }),
  actor: one(user, {
    fields: [orderEvent.actorId],
    references: [user.id],
  }),
}))

export const paymentRelations = relations(payment, ({ one }) => ({
  order: one(order, {
    fields: [payment.orderId],
    references: [order.id],
  }),
}))

export const reviewRelations = relations(review, ({ one }) => ({
  order: one(order, {
    fields: [review.orderId],
    references: [order.id],
  }),
  user: one(user, {
    fields: [review.userId],
    references: [user.id],
  }),
}))
