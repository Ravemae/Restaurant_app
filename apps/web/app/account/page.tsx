import type { Metadata } from "next"
import { redirect } from "next/navigation"

import {
  getUserProfile,
  listUserAddresses,
  listUserOrders,
} from "@workspace/db/auth/accounts"

import { AccountDashboard } from "@/components/account/account-dashboard"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { requireUser } from "@/lib/auth-guards"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false, follow: false },
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const session = await requireUser("/account")
  const [profile, addresses, orders, params] = await Promise.all([
    getUserProfile(session.user.id),
    listUserAddresses(session.user.id),
    listUserOrders(session.user.id),
    searchParams,
  ])

  if (!profile) {
    redirect("/login")
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto min-h-[70svh] max-w-[1440px] px-fib-2u py-fib-8u lg:px-fib-3u">
        <AccountDashboard
          initialProfile={profile}
          initialAddresses={addresses}
          orders={orders}
          forbiddenBanner={params.error === "forbidden"}
        />
      </main>
      <SiteFooter />
    </>
  )
}
