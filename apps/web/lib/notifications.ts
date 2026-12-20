import { getOrderByNumber } from "@workspace/db/commerce/orders"

import { getServerEnv } from "./env"
import { formatNairaFromKobo } from "./format"
import { site } from "./site-config"

const RESEND_API_URL = "https://api.resend.com/emails"

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
}

export function buildWhatsAppOrderUrl(params: {
  orderNumber: string
  status: string
  totalKobo: number
}): string | null {
  const digits = (site.whatsapp || site.phones[0] || "").replace(/\D/g, "")
  if (!digits) return null
  const normalized = digits.startsWith("0")
    ? `234${digits.slice(1)}`
    : digits
  const message = `Hello ${site.name}, I'm checking on order ${params.orderNumber} (status: ${params.status.replaceAll("_", " ")}, total: ${formatNairaFromKobo(params.totalKobo)}).`
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`
}

export function buildOrderConfirmationEmail(params: {
  orderNumber: string
  guestName: string
  fulfilment: string
  totalKobo: number
  orderUrl: string
}) {
  const total = formatNairaFromKobo(params.totalKobo)
  const subject = `${site.name}: Order ${params.orderNumber} confirmed`
  const text = [
    `Hi ${params.guestName},`,
    "",
    `Your order ${params.orderNumber} (${params.fulfilment.replace("_", " ")}) for ${total} is confirmed and sent to the kitchen.`,
    "",
    `Track live updates here: ${params.orderUrl}`,
    "",
    `Thank you for ordering from ${site.name}.`,
  ].join("\n")

  const html = `
    <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0e1b0e;background:#fffdeb;">
      <p style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#005302;margin:0 0 8px;">${escapeHtml(site.name)}</p>
      <h1 style="font-size:24px;margin:0 0 12px;">Order ${escapeHtml(params.orderNumber)} confirmed</h1>
      <p style="font-size:15px;line-height:1.5;margin:0 0 16px;">Hi ${escapeHtml(params.guestName)}, we've received your payment of <strong>${escapeHtml(total)}</strong> and our kitchen is on it.</p>
      <p style="margin:0 0 24px;">
        <a href="${escapeHtml(params.orderUrl)}" style="display:inline-block;background:#f5c800;color:#0e1b0e;font-weight:700;text-decoration:none;padding:12px 24px;border-radius:999px;">Track your order</a>
      </p>
      <p style="font-size:12px;color:#556355;margin:0;">Fulfilment: ${escapeHtml(params.fulfilment.replace("_", " "))}</p>
    </div>
  `.trim()

  return { subject, text, html }
}

async function sendEmailViaResend(params: {
  to: string
  subject: string
  text: string
  html: string
}): Promise<{ sent: boolean; reason?: string }> {
  const env = getServerEnv()
  if (!env.RESEND_API_KEY) {
    return { sent: false, reason: "RESEND_API_KEY not configured" }
  }

  const from =
    env.RESEND_FROM_EMAIL ?? `${site.name} <onboarding@resend.dev>`

  const res = await fetch(RESEND_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [params.to],
      subject: params.subject,
      text: params.text,
      html: params.html,
    }),
  })

  if (!res.ok) {
    return { sent: false, reason: `Resend HTTP ${res.status}` }
  }

  return { sent: true }
}

export async function sendOrderConfirmedNotification(orderNumber: string) {
  const order = await getOrderByNumber(orderNumber)
  if (!order) return { sent: false, reason: "Order not found" }

  const baseUrl = getServerEnv().BETTER_AUTH_URL ?? "http://localhost:3000"
  const orderUrl = `${baseUrl}/order/${order.number}`
  const emailContent = buildOrderConfirmationEmail({
    orderNumber: order.number,
    guestName: order.guestName,
    fulfilment: order.fulfilment,
    totalKobo: order.totalKobo,
    orderUrl,
  })

  return sendEmailViaResend({
    to: order.guestEmail,
    ...emailContent,
  })
}

export async function sendOrderStatusNotification(params: {
  orderNumber: string
  toStatus: string
}) {
  const order = await getOrderByNumber(params.orderNumber)
  if (!order) return { sent: false, reason: "Order not found" }

  const baseUrl = getServerEnv().BETTER_AUTH_URL ?? "http://localhost:3000"
  const orderUrl = `${baseUrl}/order/${order.number}`
  const statusText = params.toStatus.replaceAll("_", " ")
  const subject = `${site.name}: Order ${order.number} is ${statusText}`
  const text = `Hi ${order.guestName}, your order ${order.number} is now: ${statusText}. Track it at ${orderUrl}`
  const html = `<p>Hi ${escapeHtml(order.guestName)},</p><p>Your order <strong>${escapeHtml(order.number)}</strong> is now <strong>${escapeHtml(statusText)}</strong>.</p><p><a href="${escapeHtml(orderUrl)}">View live status</a></p>`

  return sendEmailViaResend({
    to: order.guestEmail,
    subject,
    text,
    html,
  })
}
