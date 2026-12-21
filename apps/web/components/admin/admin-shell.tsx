"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BarChart3,
  ChefHat,
  ExternalLink,
  Flame,
  KeyRound,
  Menu,
  PauseCircle,
  Settings2,
  UtensilsCrossed,
  X,
} from "lucide-react"

import type { StoreOperationalSettings } from "@workspace/db/admin/operations"
import type { UserRole } from "@workspace/db/auth/accounts"
import { cn } from "@workspace/ui/lib/utils"

import { site } from "@/lib/site-config"

interface AdminShellProps {
  userName: string
  userEmail: string
  role: UserRole
  initialSettings: StoreOperationalSettings
  title: string
  children: React.ReactNode
}

export function AdminShell({
  userName,
  userEmail,
  role,
  initialSettings,
  title,
  children,
}: AdminShellProps) {
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = React.useState(false)
  const [settings, setSettings] =
    React.useState<StoreOperationalSettings>(initialSettings)
  const [savingSettings, setSavingSettings] = React.useState(false)

  const toggleSetting = async (
    key: "acceptingOrders" | "busyMode",
    nextVal: boolean
  ) => {
    setSavingSettings(true)
    const prev = settings
    setSettings((s) => ({ ...s, [key]: nextVal }))
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: nextVal }),
      })
      if (!res.ok) {
        setSettings(prev)
      }
    } catch {
      setSettings(prev)
    } finally {
      setSavingSettings(false)
    }
  }

  const navSections = [
    {
      heading: "Overview",
      items: [
        { href: "/admin", label: "Analytics", icon: BarChart3, adminOnly: false },
        {
          href: "/admin/orders",
          label: "Kitchen Board",
          icon: ChefHat,
          adminOnly: false,
        },
        {
          href: "/admin/handover",
          label: "Worker Handover",
          icon: KeyRound,
          adminOnly: false,
        },
      ],
    },
    ...(role === "admin"
      ? [
          {
            heading: "Management",
            items: [
              {
                href: "/admin/menu",
                label: "Menu & Pricing",
                icon: UtensilsCrossed,
                adminOnly: true,
              },
              {
                href: "/admin/operations",
                label: "Zones, Hours & Promos",
                icon: Settings2,
                adminOnly: true,
              },
            ],
          },
        ]
      : []),
  ]

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-green-950 p-fib-3u text-white">
      <div className="space-y-fib-5u">
        <div className="flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-full bg-yellow-500 font-display text-sm font-extrabold text-ink">
              {site.name.slice(0, 1).toUpperCase()}
            </span>
            <div className="leading-tight">
              <p className="font-display text-sm font-bold">{site.name}</p>
              <p className="text-[0.6875rem] text-sun-200/75 uppercase">
                {role} console
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
            className="flex size-11 items-center justify-center rounded-full text-white/80 hover:bg-white/10 lg:hidden"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="space-y-fib-3u" aria-label="Admin navigation">
          {navSections.map((section) => (
            <div key={section.heading} className="space-y-1">
              <p className="px-fib-2u text-[0.6875rem] font-bold tracking-wider text-sun-200/60 uppercase">
                {section.heading}
              </p>
              <ul className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon
                  const active = pathname === item.href
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={cn(
                          "flex min-h-11 items-center gap-2.5 rounded-lg px-fib-2u font-display text-sm font-semibold transition-colors",
                          active
                            ? "bg-yellow-500 font-bold text-ink"
                            : "text-white/85 hover:bg-white/10 hover:text-white"
                        )}
                      >
                        <Icon className="size-4 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="space-y-fib-2u border-t border-white/15 pt-fib-2u">
        <Link
          href="/"
          className="flex min-h-11 items-center justify-between rounded-lg bg-white/10 px-fib-2u text-xs font-semibold text-white/90 hover:bg-white/15"
        >
          <span>View storefront</span>
          <ExternalLink className="size-3.5" />
        </Link>
        <div className="px-fib-1u">
          <p className="truncate font-display text-sm font-bold">{userName}</p>
          <p className="truncate text-xs text-sun-200/70">{userEmail}</p>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-svh bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border lg:block">
        <div className="sticky top-0 h-svh">{sidebarContent}</div>
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 h-full w-64">{sidebarContent}</div>
        </div>
      )}

      {/* Main workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-fib-2u border-b border-border bg-card/95 px-fib-2u py-fib-2u backdrop-blur lg:px-fib-5u">
          <div className="flex items-center gap-fib-2u">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="flex size-11 items-center justify-center rounded-lg border border-border bg-background lg:hidden"
            >
              <Menu className="size-5" />
            </button>
            <h1 className="font-display text-xl font-bold sm:text-2xl">
              {title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-fib-1u">
            <button
              type="button"
              disabled={savingSettings}
              onClick={() =>
                void toggleSetting("acceptingOrders", !settings.acceptingOrders)
              }
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border px-fib-2u font-display text-xs font-bold transition-colors",
                settings.acceptingOrders
                  ? "border-green-700/30 bg-green-700/10 text-green-950"
                  : "border-spice/40 bg-spice/10 text-spice"
              )}
            >
              <PauseCircle className="size-3.5" />
              {settings.acceptingOrders ? "Accepting orders" : "Orders paused"}
            </button>

            <button
              type="button"
              disabled={savingSettings}
              onClick={() => void toggleSetting("busyMode", !settings.busyMode)}
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border px-fib-2u font-display text-xs font-bold transition-colors",
                settings.busyMode
                  ? "border-yellow-600 bg-yellow-500 text-ink"
                  : "border-border bg-background text-muted-foreground hover:bg-muted"
              )}
            >
              <Flame className="size-3.5" />
              {settings.busyMode ? "Busy mode ON" : "Busy mode OFF"}
            </button>
          </div>
        </header>

        <main className="flex-1 p-fib-2u lg:p-fib-5u">{children}</main>
      </div>
    </div>
  )
}
