import manifestData from "../public/assets-manifest.json"

export type AssetManifestEntry = {
  slug: string
  file: string
  width: number
  height: number
  bytes: number
  hasAlpha: boolean
  maxBytes: number
  alt: string
  usedIn: string[]
  authenticityChecked: boolean
}

const manifest = manifestData as AssetManifestEntry[]
const bySlug = new Map<string, AssetManifestEntry>(
  manifest.map((entry) => [entry.slug, entry])
)

export function getAsset(slug: string): AssetManifestEntry | null {
  return bySlug.get(slug) ?? null
}

/**
 * Maps DB/seed dish slugs to topdown cutout slugs in assets-manifest.json
 * when the cutout combines a swallow + soup or uses a shorter filename.
 */
const DISH_CUTOUT_ALIASES: Record<string, string> = {
  "ofada-rice-with-ayamase": "ofada-ayamase",
  "pounded-yam": "pounded-yam-egusi",
  egusi: "pounded-yam-egusi",
  eba: "eba-okro",
  okro: "eba-okro",
  amala: "amala-ogbono",
  ogbono: "amala-ogbono",
  "bole-roasted-plantain": "fried-plantain",
}

export function getDishCutout(slug: string): AssetManifestEntry | null {
  const direct = bySlug.get(slug)
  if (direct) return direct
  const alias = DISH_CUTOUT_ALIASES[slug]
  return alias ? (bySlug.get(alias) ?? null) : null
}

export function getHeroPlatterPair(slug: string) {
  const desktop = bySlug.get(slug) ?? null
  const mobile = bySlug.get(`${slug}-mobile`) ?? desktop
  return { desktop, mobile }
}
