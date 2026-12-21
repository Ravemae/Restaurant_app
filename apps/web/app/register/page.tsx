import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { AuthForm } from "@/components/auth/auth-form"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { getCurrentSession, sanitizeNextPath } from "@/lib/auth-guards"
import { isGoogleOAuthConfigured } from "@/lib/simple-auth"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Create account",
  robots: { index: false, follow: false },
}

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>
}) {
  const { next, error } = await searchParams
  const safeNext = sanitizeNextPath(next, "/account")
  const session = await getCurrentSession()
  if (session?.user) {
    redirect(safeNext)
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex min-h-[70svh] max-w-[1440px] items-center justify-center px-fib-2u py-fib-8u lg:px-fib-3u">
        <AuthForm
          mode="register"
          nextPath={safeNext}
          googleEnabled={isGoogleOAuthConfigured()}
          initialError={error}
        />
      </main>
      <SiteFooter />
    </>
  )
}
