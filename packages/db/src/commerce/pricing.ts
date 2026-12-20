export type FulfilmentType = "pickup" | "delivery" | "dine_in"

export type PricingMenuItem = {
  id: string
  slug: string
  name: string
  priceKobo: number
  prepMinutes: number
  isAvailable: boolean
  isAgeRestricted: boolean
  optionGroups: {
    id: string
    name: string
    minSelect: number
    maxSelect: number
    options: {
      id: string
      name: string
      priceDeltaKobo: number
      isAvailable: boolean
    }[]
  }[]
}

export type PricingZone = {
  id: string
  name: string
  feeKobo: number
  minOrderKobo: number
  etaMinutes: number
  isActive: boolean
}

export type PricingPromo = {
  id: string
  code: string
  type: "percent" | "fixed"
  value: number
  minOrderKobo: number
  startsAt: Date | null
  endsAt: Date | null
  maxUses: number | null
  usedCount: number
}

export type CartInputLine = {
  menuItemId: string
  optionIds: string[]
  quantity: number
  note?: string
}

export type PricedLine = {
  menuItemId: string
  slug: string
  name: string
  unitPriceKobo: number
  quantity: number
  lineTotalKobo: number
  options: { id: string; name: string; priceDeltaKobo: number }[]
  note?: string
  isAvailable: boolean
  isAgeRestricted: boolean
}

export type CartPricingResult = {
  lines: PricedLine[]
  subtotalKobo: number
  deliveryFeeKobo: number
  discountKobo: number
  totalKobo: number
  etaMinutes: number
  hasAgeRestrictedItems: boolean
  errors: string[]
}

export function calculateCartPricing(params: {
  inputLines: CartInputLine[]
  menuById: Map<string, PricingMenuItem>
  fulfilment: FulfilmentType
  zone: PricingZone | null
  promo: PricingPromo | null
  prepBufferMinutes?: number
  now?: Date
}): CartPricingResult {
  const {
    inputLines,
    menuById,
    fulfilment,
    zone,
    promo,
    prepBufferMinutes = 15,
    now = new Date(),
  } = params

  const errors: string[] = []
  const lines: PricedLine[] = []
  let maxItemPrep = 0
  let hasAgeRestrictedItems = false

  if (inputLines.length === 0) {
    errors.push("Your cart is empty.")
  }

  for (const input of inputLines) {
    const item = menuById.get(input.menuItemId)
    if (!item) {
      errors.push("One of the items in your cart is no longer on the menu.")
      continue
    }

    if (!item.isAvailable) {
      errors.push(
        `${item.name} is currently unavailable. Remove it to continue.`
      )
    }

    const quantity = Math.max(1, Math.min(50, Math.floor(input.quantity)))
    const optionMap = new Map<
      string,
      { groupId: string; id: string; name: string; priceDeltaKobo: number; isAvailable: boolean }
    >()

    for (const grp of item.optionGroups) {
      for (const opt of grp.options) {
        optionMap.set(opt.id, { ...opt, groupId: grp.id })
      }
    }

    const chosenOptions: { id: string; name: string; priceDeltaKobo: number }[] =
      []
    const countByGroup = new Map<string, number>()

    for (const optId of input.optionIds) {
      const opt = optionMap.get(optId)
      if (!opt) {
        errors.push(`Invalid option selected for ${item.name}.`)
        continue
      }
      if (!opt.isAvailable) {
        errors.push(`${opt.name} is unavailable for ${item.name}.`)
        continue
      }
      chosenOptions.push({
        id: opt.id,
        name: opt.name,
        priceDeltaKobo: opt.priceDeltaKobo,
      })
      countByGroup.set(opt.groupId, (countByGroup.get(opt.groupId) ?? 0) + 1)
    }

    for (const grp of item.optionGroups) {
      const count = countByGroup.get(grp.id) ?? 0
      if (count < grp.minSelect) {
        errors.push(
          `${item.name} requires at least ${grp.minSelect} selection(s) for ${grp.name}.`
        )
      }
      if (count > grp.maxSelect) {
        errors.push(
          `${item.name} allows at most ${grp.maxSelect} selection(s) for ${grp.name}.`
        )
      }
    }

    const optionsDelta = chosenOptions.reduce(
      (sum, o) => sum + o.priceDeltaKobo,
      0
    )
    const unitPriceKobo = item.priceKobo + optionsDelta
    const lineTotalKobo = unitPriceKobo * quantity

    if (item.prepMinutes > maxItemPrep) maxItemPrep = item.prepMinutes
    if (item.isAgeRestricted) hasAgeRestrictedItems = true

    lines.push({
      menuItemId: item.id,
      slug: item.slug,
      name: item.name,
      unitPriceKobo,
      quantity,
      lineTotalKobo,
      options: chosenOptions,
      note: input.note,
      isAvailable: item.isAvailable,
      isAgeRestricted: item.isAgeRestricted,
    })
  }

  const subtotalKobo = lines.reduce((sum, l) => sum + l.lineTotalKobo, 0)

  let deliveryFeeKobo = 0
  let zoneEta = 0
  if (fulfilment === "delivery") {
    if (!zone || !zone.isActive) {
      errors.push("Please select an active delivery zone or choose pickup.")
    } else {
      deliveryFeeKobo = zone.feeKobo
      zoneEta = zone.etaMinutes
      if (subtotalKobo < zone.minOrderKobo) {
        errors.push(
          `Minimum order for ${zone.name} is ₦${(zone.minOrderKobo / 100).toLocaleString("en-NG")}.`
        )
      }
    }
  }

  let discountKobo = 0
  if (promo) {
    const expired =
      (promo.startsAt && now < promo.startsAt) ||
      (promo.endsAt && now > promo.endsAt)
    const maxedOut =
      promo.maxUses !== null && promo.usedCount >= promo.maxUses

    if (expired) {
      errors.push(`Promo code ${promo.code} is not active right now.`)
    } else if (maxedOut) {
      errors.push(`Promo code ${promo.code} has reached its usage limit.`)
    } else if (subtotalKobo < promo.minOrderKobo) {
      errors.push(
        `Promo code ${promo.code} requires a minimum subtotal of ₦${(promo.minOrderKobo / 100).toLocaleString("en-NG")}.`
      )
    } else {
      const rawDiscount =
        promo.type === "percent"
          ? Math.floor((subtotalKobo * promo.value) / 100)
          : promo.value
      discountKobo = Math.min(subtotalKobo, Math.max(0, rawDiscount))
    }
  }

  const totalKobo = Math.max(0, subtotalKobo + deliveryFeeKobo - discountKobo)
  const etaMinutes =
    fulfilment === "delivery"
      ? Math.max(maxItemPrep + prepBufferMinutes, zoneEta)
      : maxItemPrep + prepBufferMinutes

  return {
    lines,
    subtotalKobo,
    deliveryFeeKobo,
    discountKobo,
    totalKobo,
    etaMinutes,
    hasAgeRestrictedItems,
    errors,
  }
}
