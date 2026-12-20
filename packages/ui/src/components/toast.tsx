"use client"

import * as React from "react"
import { X } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

export type ToastTone = "default" | "success" | "warn" | "error"

export type ToastItem = {
  id: string
  title: string
  description?: string
  tone?: ToastTone
}

type ToastContextValue = {
  toasts: ToastItem[]
  toast: (item: Omit<ToastItem, "id">) => string
  dismiss: (id: string) => void
}

const ToastContext = React.createContext<ToastContextValue | null>(null)

const TOAST_TTL_MS = 4500

const toneStyles: Record<ToastTone, string> = {
  default: "border-border bg-background text-foreground",
  success: "border-green-500 bg-green-700 text-white",
  warn: "border-warn bg-cream-200 text-ink",
  error: "border-danger bg-danger text-white",
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([])
  const timers = React.useRef<Map<string, number>>(new Map())

  const dismiss = React.useCallback((id: string) => {
    const timer = timers.current.get(id)
    if (timer) {
      window.clearTimeout(timer)
      timers.current.delete(id)
    }
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const toast = React.useCallback(
    (item: Omit<ToastItem, "id">) => {
      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`

      setToasts((prev) => [...prev, { ...item, id }])
      const timer = window.setTimeout(() => dismiss(id), TOAST_TTL_MS)
      timers.current.set(id, timer)
      return id
    },
    [dismiss]
  )

  React.useEffect(() => {
    const activeTimers = timers.current
    return () => {
      activeTimers.forEach((timer) => window.clearTimeout(timer))
      activeTimers.clear()
    }
  }, [])

  return (
    <ToastContext.Provider value={{ toasts, toast, dismiss }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed right-fib-2u bottom-fib-2u z-50 flex w-full max-w-sm flex-col gap-fib-1u"
      >
        {toasts.map((item) => {
          const tone = item.tone ?? "default"
          return (
            <div
              key={item.id}
              role="status"
              className={cn(
                "pointer-events-auto flex items-start justify-between gap-fib-2u rounded-md border p-fib-2u shadow-warm-md transition-[transform,opacity] duration-200 motion-reduce:transition-none",
                toneStyles[tone]
              )}
            >
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-semibold">{item.title}</p>
                {item.description && (
                  <p className="mt-0.5 text-fib-13 opacity-90">
                    {item.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="inline-flex size-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-sm transition-opacity hover:opacity-80 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
              >
                <X className="size-4" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = React.useContext(ToastContext)
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider")
  }
  return ctx
}
