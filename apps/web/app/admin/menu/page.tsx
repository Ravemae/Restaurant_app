import type { Metadata } from "next"

import {
  getStoreOperationalSettings,
  listAdminCategories,
  listAdminMenuItems,
} from "@workspace/db/admin/operations"

import { AdminShell } from "@/components/admin/admin-shell"
import { MenuManager } from "@/components/admin/menu-manager"
import { requireRole } from "@/lib/auth-guards"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Admin Menu",
  robots: { index: false, follow: false },
}

export default async function AdminMenuPage() {
  const [{ session, profile, role }, items, categories, settings] =
    await Promise.all([
      requireRole(["admin"], "/admin/menu"),
      listAdminMenuItems(),
      listAdminCategories(),
      getStoreOperationalSettings(),
    ])

  return (
    <AdminShell
      userName={profile?.name ?? session.user.name}
      userEmail={session.user.email}
      role={role}
      initialSettings={settings}
      title="Menu & Pricing"
    >
      <MenuManager initialItems={items} categories={categories} />
    </AdminShell>
  )
}
