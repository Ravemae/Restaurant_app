"use client"

import * as React from "react"
import { useTheme } from "@/components/theme-provider"

import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { useToast } from "@workspace/ui/components/toast"

export function TokensDemo() {
  const { resolvedTheme, setTheme } = useTheme()
  const { toast } = useToast()
  const [loading, setLoading] = React.useState(false)
  const [sampleInput, setSampleInput] = React.useState("")
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )

  const triggerLoading = () => {
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      toast({
        title: "Order simulated",
        description: "Toast live region announced cleanly.",
        tone: "success",
      })
    }, 800)
  }

  return (
    <div className="space-y-fib-8u">
      {/* Header controls */}
      <div className="flex flex-wrap items-center justify-between gap-fib-2u rounded-lg border border-border bg-card p-fib-3u shadow-warm-sm">
        <div>
          <p className="text-fib-13 font-semibold tracking-wider text-muted-foreground uppercase">
            Phase 1 — Foundation
          </p>
          <h1 className="text-fib-34 font-bold text-foreground">
            Design Tokens &amp; Base UI Kit
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-fib-2u">
          <Button
            variant="secondary"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
          >
            {mounted && resolvedTheme === "dark"
              ? "Switch to Light (Cream)"
              : "Switch to Dark (Green 950)"}
          </Button>
          <a
            href="?grid=1"
            className="inline-flex min-h-11 items-center rounded-md border border-border bg-background px-fib-2u text-fib-13 font-semibold text-foreground transition-colors hover:bg-card focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            Show ?grid=1 Overlay
          </a>
        </div>
      </div>

      {/* 60 / 30 / 10 Palette */}
      <section aria-labelledby="palette-heading" className="space-y-fib-3u">
        <h2 id="palette-heading" className="text-fib-21 font-bold">
          1. 60 / 30 / 10 Color System
        </h2>
        <div className="fib-grid">
          <div className="col-span-5 rounded-md border border-border bg-cream-100 p-fib-3u text-ink shadow-warm-sm md:col-span-4 lg:col-span-5">
            <p className="text-fib-13 font-semibold uppercase">60% Primary</p>
            <p className="mt-fib-1u text-fib-21 font-bold">Cream 100</p>
            <p className="mt-fib-1u text-fib-13 text-ink-soft">
              Page background and calm reading surfaces.
            </p>
          </div>
          <div className="col-span-5 rounded-md border border-border bg-green-700 p-fib-3u text-white shadow-warm-sm md:col-span-4 lg:col-span-5">
            <p className="text-fib-13 font-semibold uppercase">30% Secondary</p>
            <p className="mt-fib-1u text-fib-21 font-bold">Green 700</p>
            <p className="mt-fib-1u text-fib-13 text-white/90">
              White text goes on Green 700 / 950 only; Green 500 uses dark ink.
            </p>
          </div>
          <div className="col-span-5 rounded-md border border-border bg-yellow-500 p-fib-3u text-ink shadow-warm-sm md:col-span-8 lg:col-span-3">
            <p className="text-fib-13 font-semibold uppercase">10% Accent</p>
            <p className="mt-fib-1u text-fib-21 font-bold">Yellow 500</p>
            <p className="mt-fib-1u text-fib-13 text-ink">
              Single primary CTA per view. Dark ink only.
            </p>
          </div>
        </div>
      </section>

      {/* Fibonacci 5:8 Split */}
      <section aria-labelledby="grid-heading" className="space-y-fib-3u">
        <h2 id="grid-heading" className="text-fib-21 font-bold">
          2. Fibonacci 13-Column Grid (5:8 Split)
        </h2>
        <div className="fib-grid">
          <div className="col-span-5 rounded-md border border-border bg-card p-fib-3u lg:col-span-5">
            <p className="text-fib-13 font-semibold uppercase text-muted-foreground">
              5 Columns (~38%)
            </p>
            <p className="mt-fib-1u text-fib-34 font-bold">Golden Split</p>
            <p className="mt-fib-2u text-base text-muted-foreground">
              Spacing tokens: 1u (8px), 2u (16px), 3u (24px), 5u (40px), 8u
              (64px), 13u (104px), 21u (168px).
            </p>
          </div>
          <div className="col-span-5 rounded-md border border-border bg-green-950 p-fib-3u text-cream-100 md:col-span-3 lg:col-span-8">
            <p className="text-fib-13 font-semibold uppercase text-cream-200">
              8 Columns (~62%)
            </p>
            <p className="mt-fib-1u text-fib-34 font-bold">
              Media &amp; Focal Area
            </p>
            <p className="mt-fib-2u text-base text-cream-200/90">
              Two-part layouts use 5:8 or 8:13 ratios instead of 50:50 halves.
            </p>
          </div>
        </div>
      </section>

      {/* Base UI Kit */}
      <section aria-labelledby="kit-heading" className="space-y-fib-3u">
        <h2 id="kit-heading" className="text-fib-21 font-bold">
          3. Base UI Kit (Button, Input, Dialog, Toast)
        </h2>

        <div className="grid gap-fib-3u rounded-lg border border-border bg-card p-fib-3u md:grid-cols-2">
          <div className="space-y-fib-2u">
            <h3 className="text-fib-13 font-semibold uppercase text-muted-foreground">
              Buttons (min 44x44px hit area)
            </h3>
            <div className="flex flex-wrap gap-fib-2u">
              <Button onClick={triggerLoading} loading={loading}>
                Primary CTA
              </Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
              <Button disabled>Disabled</Button>
            </div>
          </div>

          <div className="space-y-fib-2u">
            <h3 className="text-fib-13 font-semibold uppercase text-muted-foreground">
              Inputs (default, invalid, disabled)
            </h3>
            <div className="space-y-fib-1u">
              <label htmlFor="demo-input" className="block text-fib-13 font-medium">
                Delivery note
              </label>
              <Input
                id="demo-input"
                placeholder="Extra pepper on the side"
                value={sampleInput}
                onChange={(e) => setSampleInput(e.target.value)}
              />
            </div>
            <div className="space-y-fib-1u">
              <label
                htmlFor="demo-input-err"
                className="block text-fib-13 font-medium text-danger"
              >
                Phone number (invalid state)
              </label>
              <Input
                id="demo-input-err"
                aria-invalid="true"
                defaultValue="123"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-fib-2u">
          <Dialog>
            <DialogTrigger
              render={
                <Button variant="secondary">Open Accessible Dialog</Button>
              }
            />
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm Kitchen Note</DialogTitle>
                <DialogDescription>
                  Dialog uses @base-ui/react with transform/opacity transitions
                  and reduced-motion support.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose render={<Button variant="outline">Cancel</Button>} />
                <DialogClose
                  render={
                    <Button
                      onClick={() =>
                        toast({
                          title: "Saved",
                          description: "Dialog action confirmed.",
                          tone: "default",
                        })
                      }
                    >
                      Confirm
                    </Button>
                  }
                />
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Button
            variant="outline"
            onClick={() =>
              toast({
                title: "Warning toast",
                description: "Stock is running low for this item.",
                tone: "warn",
              })
            }
          >
            Trigger Warning Toast
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast({
                title: "Error toast",
                description: "Could not reach payment provider.",
                tone: "error",
              })
            }
          >
            Trigger Error Toast
          </Button>
        </div>
      </section>
    </div>
  )
}
