import { NextResponse } from "next/server"
import { z } from "zod"

import {
  createAdminMenuItem,
  listAdminMenuItems,
  updateMenuItemQuick,
} from "@workspace/db/admin/operations"

import { requireApiAdmin } from "@/lib/admin-auth"

const patchSchema = z.object({
  id: z.string().uuid(),
  priceKobo: z.number().int().min(0).max(10_000_000).optional(),
  isAvailable: z.boolean().optional(),
})

const createSchema = z.object({
  categoryId: z.string().uuid(),
  name: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens."),
  description: z.string().trim().min(4).max(300),
  priceKobo: z.number().int().min(0).max(10_000_000),
  prepMinutes: z.number().int().min(1).max(180).default(20),
  spiceLevel: z.number().int().min(0).max(3).default(1),
  isAvailable: z.boolean().default(true),
})

export async function GET(req: Request) {
  const authCtx = await requireApiAdmin()
  if (!authCtx.ok) return authCtx.response

  const url = new URL(req.url)
  const items = await listAdminMenuItems({
    search: url.searchParams.get("search") ?? undefined,
    categorySlug: url.searchParams.get("category") ?? undefined,
  })
  return NextResponse.json({ items })
}

export async function PATCH(req: Request) {
  const authCtx = await requireApiAdmin()
  if (!authCtx.ok) return authCtx.response

  const parsed = patchSchema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid dish update." },
      { status: 400 }
    )
  }

  const updated = await updateMenuItemQuick(parsed.data)
  if (!updated) {
    return NextResponse.json({ error: "Dish not found." }, { status: 404 })
  }
  return NextResponse.json({ item: updated })
}

export async function POST(req: Request) {
  const authCtx = await requireApiAdmin()
  if (!authCtx.ok) return authCtx.response

  const parsed = createSchema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid dish fields." },
      { status: 400 }
    )
  }

  try {
    const created = await createAdminMenuItem(parsed.data)
    return NextResponse.json({ item: created }, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create dish." },
      { status: 400 }
    )
  }
}
