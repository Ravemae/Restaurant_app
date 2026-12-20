import type { Metadata } from "next"

import {
  getAdminDashboardOverview,
  getStoreOperationalSettings,
} from "@workspace/db/admin/operations"

import { AdminShell } from "@/components/admin/admin-shell"
import { AnalyticsOverview } from "@/components/admin/analytics-overview"
import { requireRole } from "@/lib/auth-guards"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Admin Overview",
  robots: { index: false, follow: false },
}

export default async function AdminPage() {
  const [{ session, profile, role }, overview, settings] = await Promise.all([
    requireRole(["staff", "admin"], "/admin"),
    getAdminDashboardOverview(),
    getStoreOperationalSettings(),
  ])

  return (
    <AdminShell
      userName={profile?.name ?? session.user.name}
      userEmail={session.user.email}
      role={role}
      initialSettings={settings}
      title="Analytics"
    >
      <AnalyticsOverview
        userName={profile?.name ?? session.user.name}
        data={{
          ...overview,
          recentOrders: overview.recentOrders.map((o) => ({
            ...o,
            placedAt: o.placedAt.toISOString(),
          })),
        }}
      />
    </AdminShell>
  )
}
