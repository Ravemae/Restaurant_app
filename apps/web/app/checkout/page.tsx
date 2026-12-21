import type { Metadata } from "next"
import { redirect } from "next/navigation"

import {
  getUserProfile,
  listUserAddresses,
} from "@workspace/db/auth/accounts"
import {
  getActiveDeliveryZones,
  isShopOpenNow,
} from "@workspace/db/commerce/orders"
import { CheckoutClient } from "@/components/checkout/checkout-client"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { getCurrentSession } from "@/lib/auth-guards"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
}

export default async function CheckoutPage() {
  const session = await getCurrentSession()
  if (!session?.user) {
    redirect("/login?next=/checkout")
  }

  const [zones, shopStatus, profile, addresses] = await Promise.all([
    getActiveDeliveryZones(),
    isShopOpenNow(),
    getUserProfile(session.user.id),
    listUserAddresses(session.user.id),
  ])

  const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0] ?? null

  return (
    <>
      <SiteHeader />
      <main className="mx-auto min-h-[70svh] max-w-[1240px] px-fib-2u py-fib-8u lg:px-fib-3u">
        <h1 className="mb-fib-5u text-fib-55 font-bold">Checkout</h1>
        <CheckoutClient
          zones={zones}
          shopStatus={shopStatus}
          initialCustomer={
            profile
              ? {
                  name: profile.name,
                  email: profile.email,
                  phone: profile.phone,
                }
              : undefined
          }
          initialAddress={
            defaultAddr
              ? {
                  line1: defaultAddr.line1,
                  area: defaultAddr.area,
                  landmark: defaultAddr.landmark,
                }
              : null
          }
        />
      </main>
      <SiteFooter />
    </>
  )
}
