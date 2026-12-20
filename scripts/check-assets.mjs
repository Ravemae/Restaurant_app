import { existsSync, readFileSync, statSync } from "node:fs"
import { resolve } from "node:path"
import sharp from "sharp"

const PUBLIC_DIR = resolve(process.cwd(), "apps/web/public")
const manifestPath = resolve(PUBLIC_DIR, "assets-manifest.json")

if (!existsSync(manifestPath)) {
  console.error("Missing public/assets-manifest.json")
  process.exit(1)
}

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"))
let failures = 0

for (const entry of manifest) {
  const filePath = resolve(PUBLIC_DIR, `.${entry.file}`)
  if (!existsSync(filePath)) {
    console.error(`FAIL [missing]: ${entry.file}`)
    failures++
    continue
  }

  const stat = statSync(filePath)
  const meta = await sharp(filePath).metadata()

  if (entry.hasAlpha && !meta.hasAlpha) {
    console.error(`FAIL [no-alpha]: ${entry.file}`)
    failures++
  }

  if (entry.maxBytes && stat.size > entry.maxBytes) {
    console.error(
      `FAIL [size]: ${entry.file} is ${stat.size} bytes (max ${entry.maxBytes})`
    )
    failures++
  }
}

if (failures > 0) {
  console.error(`Asset QA failed with ${failures} error(s).`)
  process.exit(1)
}

console.log(`Asset QA passed (${manifest.length} assets verified).`)
