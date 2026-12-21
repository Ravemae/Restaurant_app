"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Loader2 } from "lucide-react"

import { authClient } from "@/lib/auth-client"

interface AuthFormProps {
  mode: "login" | "register"
  nextPath: string
  googleEnabled: boolean
}

export function AuthForm({ mode, nextPath, googleEnabled }: AuthFormProps) {
  const router = useRouter()
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)

  const isRegister = mode === "register"

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const normalizedEmail = email.trim().toLowerCase()
    if (!normalizedEmail) {
      setError("Please enter your email address.")
      return
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.")
      return
    }
    if (isRegister && name.trim().length < 2) {
      setError("Please enter your full name.")
      return
    }

    setLoading(true)
    try {
      if (isRegister) {
        const res = await authClient.signUp.email({
          name: name.trim(),
          email: normalizedEmail,
          password,
        })
        if (res.error) {
          setError(res.error.message ?? "Could not create your account.")
          return
        }
      } else {
        const res = await authClient.signIn.email({
          email: normalizedEmail,
          password,
        })
        if (res.error) {
          setError("Invalid email or password.")
          return
        }
      }

      router.push(nextPath)
      router.refresh()
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setError(null)
    if (!googleEnabled) {
      setError(
        "Google Sign-In needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET set in your environment variables."
      )
      return
    }
    setLoading(true)
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: nextPath,
      })
    } catch {
      setError("Could not start Google sign-in.")
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-[460px] rounded-xl border border-border bg-card p-fib-3u shadow-card sm:p-fib-5u">
      <div className="space-y-1">
        <p className="text-fib-13 font-bold tracking-wider text-green-700 uppercase dark:text-yellow-500">
          {isRegister ? "Create Account" : "Welcome Back"}
        </p>
        <h1 className="text-fib-34 font-bold tracking-tight">
          {isRegister ? "Join to track orders" : "Sign in"}
        </h1>
        <p className="text-fib-13 text-muted-foreground">
          {isRegister
            ? "Save delivery addresses and link past guest orders automatically."
            : "Access your saved addresses, past orders, and faster checkout."}
        </p>
      </div>

      <div className="mt-fib-3u">
        <button
          type="button"
          disabled={loading}
          onClick={() => void handleGoogleSignIn()}
          className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-border bg-background px-fib-3u font-display text-sm font-bold text-foreground transition hover:bg-muted disabled:opacity-60"
        >
          <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Continue with Google
        </button>
        <div className="my-fib-2u flex items-center gap-fib-2u text-fib-13 text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          <span>or</span>
          <span className="h-px flex-1 bg-border" />
        </div>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="mt-fib-3u space-y-fib-2u">
        {isRegister && (
          <div className="space-y-1">
            <label htmlFor="auth-name" className="text-fib-13 font-bold">
              Full name
            </label>
            <input
              id="auth-name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Adaeze Okafor"
              className="min-h-11 w-full rounded-md border border-border bg-background px-fib-2u text-sm focus:border-green-700 focus:outline-none"
            />
          </div>
        )}

        <div className="space-y-1">
          <label htmlFor="auth-email" className="text-fib-13 font-bold">
            Email address
          </label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="min-h-11 w-full rounded-md border border-border bg-background px-fib-2u text-sm focus:border-green-700 focus:outline-none"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="auth-password" className="text-fib-13 font-bold">
            Password
          </label>
          <div className="relative">
            <input
              id="auth-password"
              type={showPassword ? "text" : "password"}
              autoComplete={isRegister ? "new-password" : "current-password"}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="min-h-11 w-full rounded-md border border-border bg-background pr-11 pl-fib-2u text-sm focus:border-green-700 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-0 right-0 flex size-11 items-center justify-center text-muted-foreground hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-md border border-spice/40 bg-spice/10 px-fib-2u py-fib-1u text-fib-13 font-medium text-spice"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-yellow-500 px-fib-5u font-display text-sm font-bold text-ink transition hover:bg-yellow-600 disabled:opacity-60"
        >
          {loading && <Loader2 className="size-4 animate-spin" />}
          {isRegister ? "Create account" : "Sign in"}
        </button>
      </form>

      <div className="mt-fib-3u border-t border-border pt-fib-2u text-center text-fib-13 text-muted-foreground">
        {isRegister ? (
          <>
            Already have an account?{" "}
            <Link
              href={`/login?next=${encodeURIComponent(nextPath)}`}
              className="font-bold text-green-700 underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
          </>
        ) : (
          <>
            New here?{" "}
            <Link
              href={`/register?next=${encodeURIComponent(nextPath)}`}
              className="font-bold text-green-700 underline-offset-4 hover:underline"
            >
              Create an account
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
