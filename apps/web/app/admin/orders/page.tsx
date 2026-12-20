import type { Metadata } from "next"

import {
  getStoreOperationalSettings,
  listKitchenOrders,
} from "@workspace/db/admin/operations"

import { AdminShell } from "@/components/admin/admin-shell"
import { KitchenBoard } from "@/components/admin/kitchen-board"
import { requireRole } from "@/lib/auth-guards"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Kitchen Board",
  robots: { index: false, follow: false },
}

export default async function AdminOrdersPage() {
  const [{ session, profile, role }, rawOrders, settings] = await Promise.all([
    requireRole(["staff", "admin"], "/admin/orders"),
    listKitchenOrders(),
    getStoreOperationalSettings(),
  ])

  return (
    <AdminShell
      userName={profile?.name ?? session.user.name}
      userEmail={session.user.email}
      role={role}
      initialSettings={settings}
      title="Kitchen Board"
    >
      <KitchenBoard
        initialOrders={rawOrders.map((o) => ({
          id: o.id,
          number: o.number,
          status: o.status,
          fulfilment: o.fulfilment,
          tableLabel: o.tableLabel,
          totalKobo: o.totalKobo,
          placedAt: o.placedAt.toISOString(),
          guestName: o.guestName,
          guestPhone: o.guestPhone,
          note: o.note,
          deliveryZoneName: o.deliveryZone?.name ?? null,
          items: o.items.map((item) => ({
            id: item.id,
            nameSnapshot: item.nameSnapshot,
            quantity: item.quantity,
            note: item.note,
            options: item.options.map((op) => op.nameSnapshot),
          })),
        }))}
      />
    </AdminShell>
  )
}
