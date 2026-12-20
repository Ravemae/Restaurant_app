"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { LogOut, MapPin, Plus, ShieldCheck, Trash2 } from "lucide-react"

import type {
  UserAddressRecord,
  UserOrderSummary,
  UserProfileRecord,
} from "@workspace/db/auth/accounts"

import { authClient } from "@/lib/auth-client"
import { formatNairaFromKobo } from "@/lib/format"

interface AccountDashboardProps {
  initialProfile: UserProfileRecord
  initialAddresses: UserAddressRecord[]
  orders: UserOrderSummary[]
  forbiddenBanner?: boolean
}

export function AccountDashboard({
  initialProfile,
  initialAddresses,
  orders,
  forbiddenBanner = false,
}: AccountDashboardProps) {
  const router = useRouter()
  const [profile, setProfile] = React.useState(initialProfile)
  const [name, setName] = React.useState(initialProfile.name)
  const [phone, setPhone] = React.useState(initialProfile.phone ?? "")
  const [profileMsg, setProfileMsg] = React.useState<string | null>(null)
  const [savingProfile, setSavingProfile] = React.useState(false)

  const [addresses, setAddresses] =
    React.useState<UserAddressRecord[]>(initialAddresses)
  const [showAddForm, setShowAddForm] = React.useState(false)
  const [addrLabel, setAddrLabel] = React.useState("Home")
  const [addrLine1, setAddrLine1] = React.useState("")
  const [addrArea, setAddrArea] = React.useState("")
  const [addrLandmark, setAddrLandmark] = React.useState("")
  const [addrPhone, setAddrPhone] = React.useState(initialProfile.phone ?? "")
  const [addrError, setAddrError] = React.useState<string | null>(null)
  const [savingAddr, setSavingAddr] = React.useState(false)

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setProfileMsg(null)
    setSavingProfile(true)
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone: phone || null }),
      })
      const data = (await res.json()) as {
        profile?: UserProfileRecord
        error?: string
      }
      if (!res.ok || !data.profile) {
        setProfileMsg(data.error ?? "Could not update profile.")
        return
      }
      setProfile(data.profile)
      setName(data.profile.name)
      setPhone(data.profile.phone ?? "")
      setProfileMsg("Profile saved.")
    } finally {
      setSavingProfile(false)
    }
  }

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault()
    setAddrError(null)
    setSavingAddr(true)
    try {
      const res = await fetch("/api/account/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: addrLabel,
          line1: addrLine1,
          area: addrArea,
          landmark: addrLandmark || null,
          phone: addrPhone,
          isDefault: addresses.length === 0,
        }),
      })
      const data = (await res.json()) as {
        address?: UserAddressRecord
        error?: string
      }
      if (!res.ok || !data.address) {
        setAddrError(data.error ?? "Could not save address.")
        return
      }
      setAddresses((prev) => [data.address!, ...prev])
      setAddrLine1("")
      setAddrArea("")
      setAddrLandmark("")
      setShowAddForm(false)
    } finally {
      setSavingAddr(false)
    }
  }

  const handleSetDefault = async (addressId: string) => {
    const res = await fetch(`/api/account/addresses/${addressId}`, {
      method: "PATCH",
    })
    if (res.ok) {
      setAddresses((prev) =>
        prev.map((a) => ({ ...a, isDefault: a.id === addressId }))
      )
    }
  }

  const handleDeleteAddress = async (addressId: string) => {
    const res = await fetch(`/api/account/addresses/${addressId}`, {
      method: "DELETE",
    })
    if (res.ok) {
      setAddresses((prev) => prev.filter((a) => a.id !== addressId))
    }
  }

  const handleSignOut = async () => {
    await authClient.signOut()
    router.push("/")
    router.refresh()
  }

  return (
    <div className="space-y-fib-5u">
      {forbiddenBanner && (
        <div
          role="alert"
          className="rounded-lg border border-spice/40 bg-spice/10 p-fib-2u text-sm font-medium text-spice"
        >
          You do not have staff or admin access to that page.
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-fib-2u rounded-xl border border-border bg-card p-fib-3u shadow-card">
        <div className="space-y-1">
          <p className="text-fib-13 font-bold tracking-wider text-green-700 uppercase dark:text-yellow-500">
            Account · {profile.role}
          </p>
          <h1 className="text-fib-34 font-bold">{profile.name}</h1>
          <p className="text-fib-13 text-muted-foreground">{profile.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-fib-2u">
          {(profile.role === "staff" || profile.role === "admin") && (
            <Link
              href="/admin"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-green-700 px-fib-3u font-display text-sm font-bold text-white hover:bg-green-900"
            >
              <ShieldCheck className="size-4" />
              Kitchen & Admin
            </Link>
          )}
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background px-fib-3u font-display text-sm font-bold hover:bg-muted"
          >
            <LogOut className="size-4" />
            Sign out
          </button>
        </div>
      </div>

      <div className="grid gap-fib-3u lg:grid-cols-13">
        <section className="space-y-fib-3u rounded-xl border border-border bg-card p-fib-3u shadow-card lg:col-span-5">
          <h2 className="text-fib-21 font-bold">Profile details</h2>
          <form onSubmit={(e) => void handleSaveProfile(e)} className="space-y-fib-2u">
            <div className="space-y-1">
              <label htmlFor="profile-name" className="text-fib-13 font-bold">
                Full name
              </label>
              <input
                id="profile-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="min-h-11 w-full rounded-md border border-border bg-background px-fib-2u text-sm"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="profile-phone" className="text-fib-13 font-bold">
                Phone (Nigeria)
              </label>
              <input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0803 000 0000"
                className="min-h-11 w-full rounded-md border border-border bg-background px-fib-2u text-sm"
              />
            </div>

            {profileMsg && (
              <p className="text-fib-13 font-medium text-green-700">
                {profileMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="min-h-11 rounded-full bg-yellow-500 px-fib-3u font-display text-sm font-bold text-ink hover:bg-yellow-600 disabled:opacity-60"
            >
              {savingProfile ? "Saving..." : "Save profile"}
            </button>
          </form>
        </section>

        <section className="space-y-fib-3u rounded-xl border border-border bg-card p-fib-3u shadow-card lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-fib-2u">
            <h2 className="text-fib-21 font-bold">Saved delivery addresses</h2>
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-background px-fib-3u font-display text-sm font-bold hover:bg-muted"
            >
              <Plus className="size-4" />
              Add address
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={(e) => void handleAddAddress(e)}
              className="grid gap-fib-2u rounded-lg border border-border bg-background p-fib-2u sm:grid-cols-2"
            >
              <input
                type="text"
                required
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                placeholder="Label (Home, Work)"
                className="min-h-11 rounded-md border border-border bg-card px-fib-2u text-sm"
              />
              <input
                type="tel"
                required
                value={addrPhone}
                onChange={(e) => setAddrPhone(e.target.value)}
                placeholder="Delivery phone"
                className="min-h-11 rounded-md border border-border bg-card px-fib-2u text-sm"
              />
              <input
                type="text"
                required
                value={addrLine1}
                onChange={(e) => setAddrLine1(e.target.value)}
                placeholder="Street address"
                className="min-h-11 rounded-md border border-border bg-card px-fib-2u text-sm sm:col-span-2"
              />
              <input
                type="text"
                required
                value={addrArea}
                onChange={(e) => setAddrArea(e.target.value)}
                placeholder="Area (e.g. Lekki Phase 1)"
                className="min-h-11 rounded-md border border-border bg-card px-fib-2u text-sm"
              />
              <input
                type="text"
                value={addrLandmark}
                onChange={(e) => setAddrLandmark(e.target.value)}
                placeholder="Nearest landmark (optional)"
                className="min-h-11 rounded-md border border-border bg-card px-fib-2u text-sm"
              />
              {addrError && (
                <p className="text-fib-13 text-spice sm:col-span-2">
                  {addrError}
                </p>
              )}
              <div className="flex gap-fib-2u sm:col-span-2">
                <button
                  type="submit"
                  disabled={savingAddr}
                  className="min-h-11 rounded-full bg-yellow-500 px-fib-3u font-display text-sm font-bold text-ink hover:bg-yellow-600 disabled:opacity-60"
                >
                  {savingAddr ? "Saving..." : "Save address"}
                </button>
              </div>
            </form>
          )}

          {addresses.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No saved addresses yet. Add one for faster delivery checkout.
            </p>
          ) : (
            <ul className="space-y-fib-2u">
              {addresses.map((addr) => (
                <li
                  key={addr.id}
                  className="flex flex-wrap items-center justify-between gap-fib-2u rounded-lg border border-border p-fib-2u"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <MapPin className="size-4 text-green-700" />
                      <span className="font-bold">{addr.label}</span>
                      {addr.isDefault && (
                        <span className="rounded-full bg-yellow-200 px-2 py-0.5 text-xs font-bold text-ink">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {addr.line1}, {addr.area}
                      {addr.landmark ? ` (${addr.landmark})` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-fib-1u">
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => void handleSetDefault(addr.id)}
                        className="min-h-11 rounded-full border border-border px-fib-2u text-xs font-bold hover:bg-muted"
                      >
                        Make default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleDeleteAddress(addr.id)}
                      aria-label={`Delete ${addr.label} address`}
                      className="flex size-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-spice"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="space-y-fib-3u rounded-xl border border-border bg-card p-fib-3u shadow-card">
        <div className="flex items-center justify-between">
          <h2 className="text-fib-21 font-bold">Order history</h2>
          <Link
            href="/menu"
            className="text-sm font-bold text-green-700 hover:underline"
          >
            Order again →
          </Link>
        </div>
        {orders.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            You haven&apos;t placed any orders yet. Past guest orders with your
            email link here automatically.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {orders.map((o) => (
              <li
                key={o.id}
                className="flex flex-wrap items-center justify-between gap-fib-2u py-fib-2u"
              >
                <div className="space-y-0.5">
                  <p className="font-display font-bold">{o.number}</p>
                  <p className="text-fib-13 text-muted-foreground">
                    {o.fulfilment.replace("_", " ")} ·{" "}
                    {o.status.replaceAll("_", " ")}
                  </p>
                </div>
                <div className="flex items-center gap-fib-3u">
                  <span className="font-display font-bold">
                    {formatNairaFromKobo(o.totalKobo)}
                  </span>
                  <Link
                    href={`/order/${o.number}`}
                    className="inline-flex min-h-11 items-center rounded-full border border-border px-fib-3u text-sm font-bold hover:bg-muted"
                  >
                    View order
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
