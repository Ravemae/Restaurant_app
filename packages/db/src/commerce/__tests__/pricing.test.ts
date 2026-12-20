import { describe, expect, it } from "vitest"

import { canTransitionOrder } from "../order-machine"
import {
  calculateCartPricing,
  type PricingMenuItem,
  type PricingPromo,
  type PricingZone,
} from "../pricing"

const sampleMenu = new Map<string, PricingMenuItem>([
  [
    "jollof",
    {
      id: "jollof",
      slug: "jollof-rice",
      name: "Jollof Rice",
      priceKobo: 450000,
      prepMinutes: 25,
      isAvailable: true,
      isAgeRestricted: false,
      optionGroups: [
        {
          id: "protein",
          name: "Protein",
          minSelect: 1,
          maxSelect: 2,
          options: [
            { id: "chicken", name: "Chicken", priceDeltaKobo: 150000, isAvailable: true },
            { id: "beef", name: "Beef", priceDeltaKobo: 100000, isAvailable: true },
          ],
        },
      ],
    },
  ],
  [
    "sold-out",
    {
      id: "sold-out",
      slug: "egusi",
      name: "Egusi",
      priceKobo: 500000,
      prepMinutes: 25,
      isAvailable: false,
      isAgeRestricted: false,
      optionGroups: [],
    },
  ],
  [
    "palm-wine",
    {
      id: "palm-wine",
      slug: "palm-wine",
      name: "Palm Wine",
      priceKobo: 250000,
      prepMinutes: 5,
      isAvailable: true,
      isAgeRestricted: true,
      optionGroups: [],
    },
  ],
])

const zoneA: PricingZone = {
  id: "zone-a",
  name: "Zone A",
  feeKobo: 150000,
  minOrderKobo: 300000,
  etaMinutes: 35,
  isActive: true,
}

describe("calculateCartPricing", () => {
  it("computes subtotal with option deltas and delivery zone fee", () => {
    const res = calculateCartPricing({
      inputLines: [
        { menuItemId: "jollof", optionIds: ["chicken"], quantity: 2 },
      ],
      menuById: sampleMenu,
      fulfilment: "delivery",
      zone: zoneA,
      promo: null,
    })

    expect(res.errors).toEqual([])
    expect(res.subtotalKobo).toBe(1200000) // (4500 + 1500) * 2 = 12,000 NGN
    expect(res.deliveryFeeKobo).toBe(150000)
    expect(res.totalKobo).toBe(1350000)
    expect(res.etaMinutes).toBe(40)
  })

  it("enforces required option groups", () => {
    const res = calculateCartPricing({
      inputLines: [{ menuItemId: "jollof", optionIds: [], quantity: 1 }],
      menuById: sampleMenu,
      fulfilment: "pickup",
      zone: null,
      promo: null,
    })

    expect(res.errors[0]).toContain("requires at least 1 selection(s) for Protein")
  })

  it("rejects unavailable items", () => {
    const res = calculateCartPricing({
      inputLines: [{ menuItemId: "sold-out", optionIds: [], quantity: 1 }],
      menuById: sampleMenu,
      fulfilment: "pickup",
      zone: null,
      promo: null,
    })

    expect(res.errors[0]).toContain("currently unavailable")
  })

  it("applies percent and fixed promos and checks expiry and min order", () => {
    const percentPromo: PricingPromo = {
      id: "p1",
      code: "SAVE10",
      type: "percent",
      value: 10,
      minOrderKobo: 500000,
      startsAt: null,
      endsAt: null,
      maxUses: 100,
      usedCount: 0,
    }

    const res = calculateCartPricing({
      inputLines: [{ menuItemId: "jollof", optionIds: ["beef"], quantity: 1 }],
      menuById: sampleMenu,
      fulfilment: "pickup",
      zone: null,
      promo: percentPromo,
    })

    expect(res.errors).toEqual([])
    expect(res.subtotalKobo).toBe(550000)
    expect(res.discountKobo).toBe(55000)
    expect(res.totalKobo).toBe(495000)

    const expiredPromo: PricingPromo = {
      ...percentPromo,
      endsAt: new Date("2020-01-01"),
    }
    const resExpired = calculateCartPricing({
      inputLines: [{ menuItemId: "jollof", optionIds: ["beef"], quantity: 1 }],
      menuById: sampleMenu,
      fulfilment: "pickup",
      zone: null,
      promo: expiredPromo,
      now: new Date("2026-12-15"),
    })
    expect(resExpired.errors[0]).toContain("not active right now")
  })

  it("flags 18+ items and enforces delivery minimum order", () => {
    const res = calculateCartPricing({
      inputLines: [{ menuItemId: "palm-wine", optionIds: [], quantity: 1 }],
      menuById: sampleMenu,
      fulfilment: "delivery",
      zone: zoneA,
      promo: null,
    })

    expect(res.hasAgeRestrictedItems).toBe(true)
    expect(res.errors[0]).toContain("Minimum order for Zone A")
  })
})

describe("order status machine", () => {
  it("allows legal transitions and blocks illegal ones", () => {
    expect(canTransitionOrder("pending_payment", "confirmed")).toBe(true)
    expect(canTransitionOrder("confirmed", "preparing")).toBe(true)
    expect(canTransitionOrder("pending_payment", "delivered")).toBe(false)
    expect(canTransitionOrder("cancelled", "confirmed")).toBe(false)
  })
})
