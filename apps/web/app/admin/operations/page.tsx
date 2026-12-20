import type { Metadata } from "next"

import {
  getStoreOperationalSettings,
  listAdminDeliveryZones,
  listAdminPromoCodes,
  listAdminUsers,
  listOpeningHoursAdmin,
} from "@workspace/db/admin/operations"

import { AdminShell } from "@/components/admin/admin-shell"
import { OperationsManager } from "@/components/admin/operations-manager"
import { requireRole } from "@/lib/auth-guards"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Admin Operations",
  robots: { index: false, follow: false },
}

export default async function AdminOperationsPage() {
  const [{ session, profile, role }, zones, promos, hours, users, settings] =
    await Promise.all([
      requireRole(["admin"], "/admin/operations"),
      listAdminDeliveryZones(),
      listAdminPromoCodes(),
      listOpeningHoursAdmin(),
      listAdminUsers(),
      getStoreOperationalSettings(),
    ])

  return (
    <AdminShell
      userName={profile?.name ?? session.user.name}
      userEmail={session.user.email}
      role={role}
      initialSettings={settings}
      title="Zones, Hours & Promos"
    >
      <OperationsManager
        initialZones={zones}
        initialPromos={promos}
        initialHours={hours}
        initialUsers={users}
      />
    </AdminShell>
  )
}
