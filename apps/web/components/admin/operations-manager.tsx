"use client"

import * as React from "react"
import { Plus } from "lucide-react"

import type { UserRole } from "@workspace/db/auth/accounts"
import { cn } from "@workspace/ui/lib/utils"

import { formatNairaFromKobo } from "@/lib/format"

interface ZoneRow {
  id: string
  name: string
  feeKobo: number
  minOrderKobo: number
  etaMinutes: number
  isActive: boolean
}

interface PromoRow {
  id: string
  code: string
  type: "percent" | "fixed"
  value: number
  minOrderKobo: number
  usedCount: number
  maxUses: number | null
  endsAt: Date | string | null
}

interface HourRow {
  id: string
  weekday: number
  opens: string
  closes: string
  isClosed: boolean
}

interface UserRow {
  id: string
  name: string
  email: string
  role: UserRole
}

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
]

export function OperationsManager({
  initialZones,
  initialPromos,
  initialHours,
  initialUsers,
}: {
  initialZones: ZoneRow[]
  initialPromos: PromoRow[]
  initialHours: HourRow[]
  initialUsers: UserRow[]
}) {
  const [zones, setZones] = React.useState(initialZones)
  const [promos, setPromos] = React.useState(initialPromos)
  const [hours, setHours] = React.useState(initialHours)
  const [users, setUsers] = React.useState(initialUsers)

  const [promoCode, setPromoCode] = React.useState("")
  const [promoType, setPromoType] = React.useState<"percent" | "fixed">(
    "percent"
  )
  const [promoValue, setPromoValue] = React.useState("10")
  const [promoError, setPromoError] = React.useState<string | null>(null)

  const toggleZone = async (zone: ZoneRow) => {
    const next = !zone.isActive
    setZones((prev) =>
      prev.map((z) => (z.id === zone.id ? { ...z, isActive: next } : z))
    )
    await fetch("/api/admin/zones", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: zone.id, isActive: next }),
    })
  }

  const toggleHourClosed = async (row: HourRow) => {
    const next = !row.isClosed
    setHours((prev) =>
      prev.map((h) => (h.id === row.id ? { ...h, isClosed: next } : h))
    )
    await fetch("/api/admin/hours", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: row.id, isClosed: next }),
    })
  }

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault()
    setPromoError(null)
    const numeric = Number(promoValue) || 0
    const value = promoType === "fixed" ? Math.round(numeric * 100) : numeric
    const res = await fetch("/api/admin/promos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: promoCode,
        type: promoType,
        value,
        minOrderKobo: 0,
      }),
    })
    const data = (await res.json()) as { promo?: PromoRow; error?: string }
    if (!res.ok || !data.promo) {
      setPromoError(data.error ?? "Could not create promo code.")
      return
    }
    setPromos((prev) => [data.promo!, ...prev])
    setPromoCode("")
  }

  const togglePromo = async (promo: PromoRow) => {
    const currentlyActive = !promo.endsAt || new Date(promo.endsAt) > new Date()
    const next = !currentlyActive
    setPromos((prev) =>
      prev.map((p) =>
        p.id === promo.id
          ? { ...p, endsAt: next ? null : new Date().toISOString() }
          : p
      )
    )
    await fetch("/api/admin/promos", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: promo.id, isActive: next }),
    })
  }

  const changeUserRole = async (userId: string, role: UserRole) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role } : u))
    )
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role }),
    })
  }

  return (
    <div className="space-y-fib-5u">
      {/* Delivery Zones */}
      <section className="space-y-fib-2u rounded-xl border border-border bg-card p-fib-3u shadow-card">
        <h2 className="font-display text-lg font-bold">Delivery Zones</h2>
        <div className="grid gap-fib-2u sm:grid-cols-2 lg:grid-cols-3">
          {zones.map((zone) => (
            <div
              key={zone.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-border p-fib-2u"
            >
              <div>
                <p className="font-bold">{zone.name}</p>
                <p className="text-xs text-muted-foreground">
                  Fee: {formatNairaFromKobo(zone.feeKobo)} · ETA{" "}
                  {zone.etaMinutes}m
                </p>
              </div>
              <button
                type="button"
                onClick={() => void toggleZone(zone)}
                className={cn(
                  "min-h-11 cursor-pointer rounded-full px-3 font-display text-xs font-bold",
                  zone.isActive
                    ? "bg-green-700 text-white"
                    : "border border-border bg-background text-muted-foreground"
                )}
              >
                {zone.isActive ? "Active" : "Paused"}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Promo Codes */}
      <section className="space-y-fib-3u rounded-xl border border-border bg-card p-fib-3u shadow-card">
        <h2 className="font-display text-lg font-bold">Promo Codes</h2>
        <form
          onSubmit={(e) => void handleCreatePromo(e)}
          className="flex flex-wrap items-center gap-fib-2u"
        >
          <input
            type="text"
            required
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
            placeholder="Code (e.g. WELCOME10)"
            className="min-h-11 rounded-md border border-border bg-background px-fib-2u text-sm uppercase"
          />
          <select
            value={promoType}
            onChange={(e) =>
              setPromoType(e.target.value as "percent" | "fixed")
            }
            className="min-h-11 rounded-md border border-border bg-background px-fib-2u text-sm"
          >
            <option value="percent">Percent (%)</option>
            <option value="fixed">Fixed (₦)</option>
          </select>
          <input
            type="number"
            min={1}
            required
            value={promoValue}
            onChange={(e) => setPromoValue(e.target.value)}
            className="min-h-11 w-28 rounded-md border border-border bg-background px-fib-2u text-sm"
          />
          <button
            type="submit"
            className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full bg-yellow-500 px-fib-3u font-display text-xs font-bold text-ink hover:bg-yellow-600"
          >
            <Plus className="size-4" />
            Add promo
          </button>
        </form>
        {promoError && <p className="text-xs text-spice">{promoError}</p>}

        <div className="divide-y divide-border text-sm">
          {promos.map((p) => {
            const active = !p.endsAt || new Date(p.endsAt) > new Date()
            return (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2"
              >
                <div>
                  <p className="font-display font-bold">{p.code}</p>
                  <p className="text-xs text-muted-foreground">
                    {p.type === "percent"
                      ? `${p.value}% off`
                      : `${formatNairaFromKobo(p.value)} off`}{" "}
                    · Used {p.usedCount}
                    {p.maxUses ? `/${p.maxUses}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void togglePromo(p)}
                  className={cn(
                    "min-h-11 cursor-pointer rounded-full px-3 font-display text-xs font-bold",
                    active
                      ? "bg-green-700 text-white"
                      : "border border-border bg-background text-muted-foreground"
                  )}
                >
                  {active ? "Active" : "Disabled"}
                </button>
              </div>
            )
          })}
        </div>
      </section>

      {/* Opening Hours + Users */}
      <div className="grid gap-fib-3u lg:grid-cols-2">
        <section className="space-y-fib-2u rounded-xl border border-border bg-card p-fib-3u shadow-card">
          <h2 className="font-display text-lg font-bold">Opening Hours</h2>
          <ul className="divide-y divide-border text-sm">
            {hours.map((row) => (
              <li
                key={row.id}
                className="flex items-center justify-between gap-2 py-2"
              >
                <div>
                  <p className="font-bold">
                    {DAY_NAMES[row.weekday] ?? `Day ${row.weekday}`}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {row.opens} – {row.closes}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void toggleHourClosed(row)}
                  className={cn(
                    "min-h-11 cursor-pointer rounded-full px-3 font-display text-xs font-bold",
                    row.isClosed
                      ? "bg-spice/15 text-spice"
                      : "bg-green-700/10 text-green-950"
                  )}
                >
                  {row.isClosed ? "Closed" : "Open"}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-fib-2u rounded-xl border border-border bg-card p-fib-3u shadow-card">
          <h2 className="font-display text-lg font-bold">Staff & User Roles</h2>
          <ul className="divide-y divide-border text-sm">
            {users.map((u) => (
              <li
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold">{u.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {u.email}
                  </p>
                </div>
                <select
                  aria-label={`Role for ${u.email}`}
                  value={u.role}
                  onChange={(e) =>
                    void changeUserRole(u.id, e.target.value as UserRole)
                  }
                  className="min-h-11 rounded-full border border-border bg-background px-3 font-display text-xs font-bold"
                >
                  <option value="customer">customer</option>
                  <option value="staff">staff</option>
                  <option value="admin">admin</option>
                </select>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
