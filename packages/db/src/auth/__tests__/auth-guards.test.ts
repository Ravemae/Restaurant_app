import { describe, expect, it } from "vitest"

import {
  canUserAccessOrder,
  normalizeNigerianPhone,
} from "../accounts"
import {
  signOrderAccessToken,
  verifyOrderAccessToken,
} from "../order-token"

describe("canUserAccessOrder", () => {
  it("denies anonymous users", () => {
    expect(
      canUserAccessOrder({
        orderUserId: "user-1",
        sessionUserId: null,
        sessionRole: null,
      })
    ).toBe(false)
  })

  it("allows matching customer and denies other customers", () => {
    expect(
      canUserAccessOrder({
        orderUserId: "user-1",
        sessionUserId: "user-1",
        sessionRole: "customer",
      })
    ).toBe(true)

    expect(
      canUserAccessOrder({
        orderUserId: "user-1",
        sessionUserId: "user-2",
        sessionRole: "customer",
      })
    ).toBe(false)

    expect(
      canUserAccessOrder({
        orderUserId: null,
        sessionUserId: "user-1",
        sessionRole: "customer",
      })
    ).toBe(false)
  })

  it("allows staff and admin on any order", () => {
    expect(
      canUserAccessOrder({
        orderUserId: null,
        sessionUserId: "staff-1",
        sessionRole: "staff",
      })
    ).toBe(true)

    expect(
      canUserAccessOrder({
        orderUserId: "user-1",
        sessionUserId: "admin-1",
        sessionRole: "admin",
      })
    ).toBe(true)
  })
})

describe("signed guest order access tokens", () => {
  const secret = "test-secret-for-unit-tests-only-32chars"

  it("verifies valid tokens regardless of email/order casing", () => {
    const token = signOrderAccessToken("NK-261215-1001", "Guest@Example.com", secret)
    expect(
      verifyOrderAccessToken("nk-261215-1001", "guest@example.com", token, secret)
    ).toBe(true)
  })

  it("rejects tampered, wrong-email, or missing tokens", () => {
    const token = signOrderAccessToken("NK-261215-1001", "guest@example.com", secret)
    expect(
      verifyOrderAccessToken("NK-261215-1001", "other@example.com", token, secret)
    ).toBe(false)
    expect(
      verifyOrderAccessToken("NK-261215-9999", "guest@example.com", token, secret)
    ).toBe(false)
    expect(
      verifyOrderAccessToken("NK-261215-1001", "guest@example.com", `${token.slice(0, -1)}0`, secret)
    ).toBe(false)
    expect(
      verifyOrderAccessToken("NK-261215-1001", "guest@example.com", null, secret)
    ).toBe(false)
  })
})

describe("normalizeNigerianPhone", () => {
  it("normalizes 080x and 234x formats to +234", () => {
    expect(normalizeNigerianPhone("0803 123 4567")).toBe("+2348031234567")
    expect(normalizeNigerianPhone("2348031234567")).toBe("+2348031234567")
    expect(normalizeNigerianPhone("+2348031234567")).toBe("+2348031234567")
  })
})
