import { createHmac } from "node:crypto"
import { describe, expect, it } from "vitest"

import {
  evaluateVerifiedCharge,
  generatePaymentReference,
  koboToNaira,
  nairaToKobo,
  verifyFlutterwaveWebhookSignature,
} from "../payments"

describe("kobo <-> naira conversions", () => {
  it("converts cleanly between integer kobo and naira", () => {
    expect(koboToNaira(450050)).toBe(4500.5)
    expect(nairaToKobo(4500.5)).toBe(450050)
    expect(nairaToKobo(19.99)).toBe(1999)
  })

  it("rejects negative or non-integer kobo", () => {
    expect(() => koboToNaira(-100)).toThrow()
    expect(() => koboToNaira(12.5)).toThrow()
    expect(() => nairaToKobo(-1)).toThrow()
  })
})

describe("Flutterwave webhook signature verification", () => {
  const secret = "test-flw-secret-hash-value"
  const rawBody = JSON.stringify({ event: "charge.completed", data: { id: 1 } })

  it("verifies v3 verif-hash header in constant time", () => {
    expect(
      verifyFlutterwaveWebhookSignature({
        version: "v3",
        secretHash: secret,
        verifHashHeader: secret,
        rawBody,
      })
    ).toBe(true)

    expect(
      verifyFlutterwaveWebhookSignature({
        version: "v3",
        secretHash: secret,
        verifHashHeader: "wrong-hash",
        rawBody,
      })
    ).toBe(false)

    expect(
      verifyFlutterwaveWebhookSignature({
        version: "v3",
        secretHash: secret,
        verifHashHeader: null,
        rawBody,
      })
    ).toBe(false)
  })

  it("verifies v4 HMAC-SHA256 signature header", () => {
    const validHex = createHmac("sha256", secret).update(rawBody).digest("hex")
    expect(
      verifyFlutterwaveWebhookSignature({
        version: "v4",
        secretHash: secret,
        v4SignatureHeader: validHex,
        rawBody,
      })
    ).toBe(true)

    expect(
      verifyFlutterwaveWebhookSignature({
        version: "v4",
        secretHash: secret,
        v4SignatureHeader: "tampered",
        rawBody,
      })
    ).toBe(false)
  })
})

describe("evaluateVerifiedCharge", () => {
  it("confirms valid NGN payment meeting order total", () => {
    expect(
      evaluateVerifiedCharge({
        paymentStatus: "initiated",
        orderStatus: "pending_payment",
        orderTotalKobo: 500000,
        verifiedStatus: "successful",
        verifiedAmountKobo: 500000,
        verifiedCurrency: "NGN",
      })
    ).toEqual({ action: "confirm" })
  })

  it("is idempotent when payment already succeeded", () => {
    expect(
      evaluateVerifiedCharge({
        paymentStatus: "succeeded",
        orderStatus: "confirmed",
        orderTotalKobo: 500000,
        verifiedStatus: "successful",
        verifiedAmountKobo: 500000,
        verifiedCurrency: "NGN",
      })
    ).toEqual({ action: "already_succeeded" })
  })

  it("marks failed when gateway verify reports non-successful", () => {
    expect(
      evaluateVerifiedCharge({
        paymentStatus: "initiated",
        orderStatus: "pending_payment",
        orderTotalKobo: 500000,
        verifiedStatus: "failed",
        verifiedAmountKobo: 500000,
        verifiedCurrency: "NGN",
      })
    ).toEqual({ action: "fail" })
  })

  it("flags underpayment, wrong currency, and late success on cancelled orders as needs_review", () => {
    expect(
      evaluateVerifiedCharge({
        paymentStatus: "initiated",
        orderStatus: "pending_payment",
        orderTotalKobo: 500000,
        verifiedStatus: "successful",
        verifiedAmountKobo: 400000,
        verifiedCurrency: "NGN",
      }).action
    ).toBe("needs_review")

    expect(
      evaluateVerifiedCharge({
        paymentStatus: "initiated",
        orderStatus: "pending_payment",
        orderTotalKobo: 500000,
        verifiedStatus: "successful",
        verifiedAmountKobo: 500000,
        verifiedCurrency: "USD",
      }).action
    ).toBe("needs_review")

    expect(
      evaluateVerifiedCharge({
        paymentStatus: "initiated",
        orderStatus: "cancelled",
        orderTotalKobo: 500000,
        verifiedStatus: "successful",
        verifiedAmountKobo: 500000,
        verifiedCurrency: "NGN",
      }).action
    ).toBe("needs_review")
  })

  it("generates unique tx_ref per retry attempt", () => {
    const a = generatePaymentReference("NK-261215-1001")
    const b = generatePaymentReference("NK-261215-1001")
    expect(a).not.toBe(b)
    expect(a.startsWith("NK-261215-1001-")).toBe(true)
  })
})
