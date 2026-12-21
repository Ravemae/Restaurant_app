"use client"

import { useRouter } from "next/navigation"
import { LogOut } from "lucide-react"

export function SignOutButton() {
  const router = useRouter()

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/")
    router.refresh()
  }

  return (
    <button
      type="button"
      onClick={() => void handleSignOut()}
      className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-fib-3u font-display text-sm font-bold hover:bg-muted"
    >
      <LogOut className="size-4" />
      Sign out
    </button>
  )
}
