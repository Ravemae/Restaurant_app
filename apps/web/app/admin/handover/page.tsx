import type { Metadata } from "next"

import { getStoreOperationalSettings } from "@workspace/db/admin/operations"
import { listOrdersAwaitingHandover } from "@workspace/db/commerce/orders"

import { AdminShell } from "@/components/admin/admin-shell"
import { HandoverConsole } from "@/components/admin/handover-console"
import { requireRole } from "@/lib/auth-guards"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Worker Handover Verification",
  robots: { index: false, follow: false },
}

export default async function AdminHandoverPage() {
  const [{ session, profile, role }, settings, queue] = await Promise.all([
    requireRole(["staff", "admin"], "/admin/handover"),
    getStoreOperationalSettings(),
    listOrdersAwaitingHandover(),
  ])

  return (
    <AdminShell
      userName={profile?.name ?? session.user.name}
      userEmail={session.user.email}
      role={role}
      initialSettings={settings}
      title="Worker Handover"
    >
      <HandoverConsole
        initialOrders={queue.map((o) => ({
          id: o.id,
          number: o.number,
          status: o.status,
          fulfilment: o.fulfilment,
          tableLabel: o.tableLabel,
          guestName: o.guestName,
          guestPhone: o.guestPhone,
          totalKobo: o.totalKobo,
          placedAt: o.placedAt.toISOString(),
        }))}
      />
    </AdminShell>
  )
}
