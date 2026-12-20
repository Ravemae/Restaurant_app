"use client"

import * as React from "react"
import { Check, Plus, Search } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

import { formatNairaFromKobo } from "@/lib/format"

export interface AdminMenuItemRow {
  id: string
  name: string
  slug: string
  priceKobo: number
  isAvailable: boolean
  isFeatured: boolean
  prepMinutes: number
  spiceLevel: number
  categoryName: string
  categoryId: string
}

export interface AdminCategoryOption {
  id: string
  name: string
  slug: string
}

export function MenuManager({
  initialItems,
  categories,
}: {
  initialItems: AdminMenuItemRow[]
  categories: AdminCategoryOption[]
}) {
  const [items, setItems] = React.useState<AdminMenuItemRow[]>(initialItems)
  const [search, setSearch] = React.useState("")
  const [selectedCategory, setSelectedCategory] = React.useState("all")
  const [priceDrafts, setPriceDrafts] = React.useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        initialItems.map((i) => [i.id, String(Math.round(i.priceKobo / 100))])
      )
  )
  const [savingId, setSavingId] = React.useState<string | null>(null)
  const [savedId, setSavedId] = React.useState<string | null>(null)
  const [showAdd, setShowAdd] = React.useState(false)
  const [newName, setNewName] = React.useState("")
  const [newSlug, setNewSlug] = React.useState("")
  const [newDesc, setNewDesc] = React.useState("")
  const [newPriceNaira, setNewPriceNaira] = React.useState("2500")
  const [newCategoryId, setNewCategoryId] = React.useState(
    categories[0]?.id ?? ""
  )
  const [error, setError] = React.useState<string | null>(null)

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((item) => {
      if (selectedCategory !== "all" && item.categoryId !== selectedCategory) {
        return false
      }
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
      )
    })
  }, [items, search, selectedCategory])

  const handleToggleAvailable = async (item: AdminMenuItemRow) => {
    const nextVal = !item.isAvailable
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, isAvailable: nextVal } : i))
    )
    const res = await fetch("/api/admin/menu", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, isAvailable: nextVal }),
    })
    if (!res.ok) {
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, isAvailable: item.isAvailable } : i
        )
      )
    }
  }

  const handleSavePrice = async (item: AdminMenuItemRow) => {
    const rawNaira = Number(priceDrafts[item.id] ?? "0")
    if (!Number.isFinite(rawNaira) || rawNaira < 0) return
    const priceKobo = Math.round(rawNaira * 100)
    setSavingId(item.id)
    setError(null)
    try {
      const res = await fetch("/api/admin/menu", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, priceKobo }),
      })
      if (!res.ok) {
        setError("Could not update price.")
        return
      }
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, priceKobo } : i))
      )
      setSavedId(item.id)
      window.setTimeout(() => setSavedId(null), 1500)
    } finally {
      setSavingId(null)
    }
  }

  const handleCreateDish = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const priceKobo = Math.round((Number(newPriceNaira) || 0) * 100)
    const res = await fetch("/api/admin/menu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoryId: newCategoryId,
        name: newName,
        slug: newSlug || newName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        description: newDesc,
        priceKobo,
        isAvailable: true,
      }),
    })
    const data = (await res.json()) as {
      item?: AdminMenuItemRow
      error?: string
    }
    if (!res.ok || !data.item) {
      setError(data.error ?? "Could not create dish.")
      return
    }
    const catName =
      categories.find((c) => c.id === newCategoryId)?.name ?? "Menu"
    const created: AdminMenuItemRow = {
      ...data.item,
      categoryName: catName,
      categoryId: newCategoryId,
    }
    setItems((prev) => [created, ...prev])
    setPriceDrafts((prev) => ({
      ...prev,
      [created.id]: String(Math.round(created.priceKobo / 100)),
    }))
    setNewName("")
    setNewSlug("")
    setNewDesc("")
    setShowAdd(false)
  }

  return (
    <div className="space-y-fib-3u">
      <div className="flex flex-wrap items-center justify-between gap-fib-2u">
        <div className="flex flex-1 flex-wrap items-center gap-fib-2u">
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search className="absolute top-3.5 left-3 size-4 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dishes..."
              className="min-h-11 w-full rounded-full border border-border bg-card pr-4 pl-9 text-sm"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="min-h-11 rounded-full border border-border bg-card px-fib-2u text-sm font-semibold"
          >
            <option value="all">All categories ({items.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-yellow-500 px-fib-3u font-display text-sm font-bold text-ink hover:bg-yellow-600"
        >
          <Plus className="size-4" />
          Add dish
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-spice/40 bg-spice/10 p-fib-2u text-sm text-spice"
        >
          {error}
        </p>
      )}

      {showAdd && (
        <form
          onSubmit={(e) => void handleCreateDish(e)}
          className="grid gap-fib-2u rounded-xl border border-border bg-card p-fib-3u shadow-card sm:grid-cols-2"
        >
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Dish name"
            className="min-h-11 rounded-md border border-border bg-background px-fib-2u text-sm"
          />
          <input
            type="text"
            value={newSlug}
            onChange={(e) => setNewSlug(e.target.value)}
            placeholder="slug-name (auto if blank)"
            className="min-h-11 rounded-md border border-border bg-background px-fib-2u text-sm"
          />
          <select
            value={newCategoryId}
            onChange={(e) => setNewCategoryId(e.target.value)}
            className="min-h-11 rounded-md border border-border bg-background px-fib-2u text-sm"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            required
            value={newPriceNaira}
            onChange={(e) => setNewPriceNaira(e.target.value)}
            placeholder="Price (₦)"
            className="min-h-11 rounded-md border border-border bg-background px-fib-2u text-sm"
          />
          <input
            type="text"
            required
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Short description"
            className="min-h-11 rounded-md border border-border bg-background px-fib-2u text-sm sm:col-span-2"
          />
          <div>
            <button
              type="submit"
              className="min-h-11 rounded-full bg-green-700 px-fib-3u font-display text-sm font-bold text-white hover:bg-green-950"
            >
              Create dish
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-sun-200/50 text-xs font-bold text-muted-foreground uppercase">
            <tr>
              <th className="px-fib-2u py-3">Dish</th>
              <th className="px-fib-2u py-3">Category</th>
              <th className="px-fib-2u py-3">Price (₦)</th>
              <th className="px-fib-2u py-3">Availability</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((item) => (
              <tr key={item.id}>
                <td className="px-fib-2u py-2.5">
                  <p className="font-bold">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Current: {formatNairaFromKobo(item.priceKobo)}
                  </p>
                </td>
                <td className="px-fib-2u py-2.5 text-xs font-semibold text-muted-foreground">
                  {item.categoryName}
                </td>
                <td className="px-fib-2u py-2.5">
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={0}
                      step={50}
                      aria-label={`Price in Naira for ${item.name}`}
                      value={priceDrafts[item.id] ?? "0"}
                      onChange={(e) =>
                        setPriceDrafts((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                      className="min-h-11 w-24 rounded-md border border-border bg-background px-2 text-sm font-bold"
                    />
                    <button
                      type="button"
                      disabled={savingId === item.id}
                      onClick={() => void handleSavePrice(item)}
                      className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-full border border-border px-3 text-xs font-bold hover:bg-muted"
                    >
                      {savedId === item.id ? (
                        <Check className="size-3.5 text-green-700" />
                      ) : (
                        "Save"
                      )}
                    </button>
                  </div>
                </td>
                <td className="px-fib-2u py-2.5">
                  <button
                    type="button"
                    onClick={() => void handleToggleAvailable(item)}
                    className={cn(
                      "min-h-11 cursor-pointer rounded-full px-3 font-display text-xs font-bold transition-colors",
                      item.isAvailable
                        ? "bg-green-700 text-white hover:bg-green-950"
                        : "border border-border bg-background text-muted-foreground hover:bg-muted"
                    )}
                  >
                    {item.isAvailable ? "Available" : "Hidden / Pending"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
