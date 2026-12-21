import { NextResponse } from "next/server"

import { destroyCurrentSession } from "@/lib/simple-auth"

export async function POST() {
  await destroyCurrentSession()
  return NextResponse.json({ ok: true })
}
