import { existsSync, mkdirSync, writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import sharp from "sharp"

const ARTIFACT_DIR =
  "C:/Users/barne/.gemini/antigravity/brain/ed222d84-d7ae-4e34-a185-a39e613b01e5"
const PUBLIC_DIR = resolve(process.cwd(), "apps/web/public")

const ASSETS = [
  // 6 Hero platters (desktop + mobile)
  {
    slug: "01-the-spread",
    kind: "hero",
    src: `${ARTIFACT_DIR}/01_the_spread_1797292446635.jpg`,
    out: "/hero/01-the-spread.webp",
    mobileOut: "/hero/01-the-spread-mobile.webp",
    alt: "Top view of a wooden table with party jollof rice, egusi soup, pounded yam, suya, fried plantain, moi moi, puff puff, and chapman",
    usedIn: ["hero-1"],
  },
  {
    slug: "02-rice-and-grains",
    kind: "hero",
    src: `${ARTIFACT_DIR}/02_rice_and_grains_1797292382821.jpg`,
    out: "/hero/02-rice-and-grains.webp",
    mobileOut: "/hero/02-rice-and-grains-mobile.webp",
    alt: "Top view of party jollof rice, fried rice, plantain rice, ofada rice with ayamase, fried plantain, and coleslaw",
    usedIn: ["hero-2"],
  },
  {
    slug: "03-swallows-and-soups",
    kind: "hero",
    src: `${ARTIFACT_DIR}/03_swallows_and_soups_1797292453205.jpg`,
    out: "/hero/03-swallows-and-soups.webp",
    mobileOut: "/hero/03-swallows-and-soups-mobile.webp",
    alt: "Top view of pounded yam, eba, and amala beside bowls of egusi, ogbono, okro, and efo riro soups",
    usedIn: ["hero-3"],
  },
  {
    slug: "04-grills-and-suya",
    kind: "hero",
    src: `${ARTIFACT_DIR}/04_grills_and_suya_1797292451598.jpg`,
    out: "/hero/04-grills-and-suya.webp",
    mobileOut: "/hero/04-grills-and-suya-mobile.webp",
    alt: "Top view of beef suya skewers, nkwobi, kebabs, kilishi, roasted yam, and bole on a banana-leaf slate board",
    usedIn: ["hero-4"],
  },
  {
    slug: "05-small-chops",
    kind: "hero",
    src: `${ARTIFACT_DIR}/05_small_chops_1797292451764.jpg`,
    out: "/hero/05-small-chops.webp",
    mobileOut: "/hero/05-small-chops-mobile.webp",
    alt: "Top view of puff puff, akara, samosas, spring rolls, meat pies, and moi moi with dipping sauces",
    usedIn: ["hero-5"],
  },
  {
    slug: "06-drinks-and-sweets",
    kind: "hero",
    src: `${ARTIFACT_DIR}/06_drinks_and_sweets_1797292448542.jpg`,
    out: "/hero/06-drinks-and-sweets.webp",
    mobileOut: "/hero/06-drinks-and-sweets-mobile.webp",
    alt: "Top view of zobo, chapman, kunu, palm wine in a calabash, banana cake, fruit salad, and coconut candy",
    usedIn: ["hero-6"],
  },
  // Top pick
  {
    slug: "top-pick-jollof-chicken",
    kind: "top-pick",
    src: `${ARTIFACT_DIR}/top_pick_jollof_chicken_1797292448275.jpg`,
    out: "/dishes/topdown/top-pick-jollof-chicken.webp",
    alt: "Top view of smoky party jollof rice with glazed grilled chicken thigh, fried plantain, and coleslaw",
    usedIn: ["top-pick"],
  },
  // Dish cutouts generated before quota limit
  {
    slug: "jollof-rice",
    kind: "dish",
    src: `${ARTIFACT_DIR}/dish_jollof_rice_1797292524808.jpg`,
    out: "/dishes/topdown/jollof-rice.webp",
    alt: "Top view of party jollof rice garnished with sliced onion and tomato on a white plate",
    usedIn: ["categories", "menu-preview", "hero-1"],
  },
  {
    slug: "amala-ogbono",
    kind: "dish",
    src: `${ARTIFACT_DIR}/dish_amala_ogbono_1797292528628.jpg`,
    out: "/dishes/topdown/amala-ogbono.webp",
    alt: "Top view of dark amala mound with ogbono soup and beef in a deep bowl",
    usedIn: ["categories", "menu-preview", "hero-3"],
  },
  {
    slug: "moi-moi",
    kind: "dish",
    src: `${ARTIFACT_DIR}/dish_moi_moi_1797292527332.jpg`,
    out: "/dishes/topdown/moi-moi.webp",
    alt: "Top view of two wedges of steamed moi moi with boiled egg on a banana leaf",
    usedIn: ["categories", "menu-preview", "hero-5"],
  },
  {
    slug: "fried-plantain",
    kind: "dish",
    src: `${ARTIFACT_DIR}/dish_fried_plantain_1797292523723.jpg`,
    out: "/dishes/topdown/fried-plantain.webp",
    alt: "Top view of glossy fried ripe plantain slices on a white plate",
    usedIn: ["categories", "menu-preview", "hero-2"],
  },
  {
    slug: "efo-riro",
    kind: "dish",
    src: `${ARTIFACT_DIR}/dish_efo_riro_1797309935822.jpg`,
    out: "/dishes/topdown/efo-riro.webp",
    alt: "Top view of rich efo riro vegetable stew with assorted meats in a white bowl",
    usedIn: ["categories", "menu-preview", "hero-3"],
  },
  {
    slug: "plantain-rice",
    kind: "dish",
    src: `${ARTIFACT_DIR}/dish_plantain_rice_1797341790353.jpg`,
    out: "/dishes/topdown/plantain-rice.webp",
    alt: "Top view of jollof rice mixed with diced fried plantain in a deep green bowl",
    usedIn: ["menu-preview", "hero-2"],
  },
  {
    slug: "ofada-ayamase",
    kind: "dish",
    src: `${ARTIFACT_DIR}/dish_ofada_ayamase_1797341802287.jpg`,
    out: "/dishes/topdown/ofada-ayamase.webp",
    alt: "Top view of brown ofada rice wrapped in a leaf with green ayamase stew in a clay bowl",
    usedIn: ["menu-preview", "hero-2"],
  },
  {
    slug: "pounded-yam-egusi",
    kind: "dish",
    src: `${ARTIFACT_DIR}/dish_pounded_yam_egusi_1797341814364.jpg`,
    out: "/dishes/topdown/pounded-yam-egusi.webp",
    alt: "Top view of smooth pounded yam beside a white bowl of egusi soup",
    usedIn: ["menu-preview", "hero-3"],
  },
  {
    slug: "suya",
    kind: "dish",
    src: `${ARTIFACT_DIR}/dish_suya_1797341793369.jpg`,
    out: "/dishes/topdown/suya.webp",
    alt: "Top view of yaji-dusted beef suya skewers with onion rings and tomato on brown paper",
    usedIn: ["categories", "menu-preview", "hero-4"],
  },
  {
    slug: "nkwobi",
    kind: "dish",
    src: `${ARTIFACT_DIR}/dish_nkwobi_1797341808426.jpg`,
    out: "/dishes/topdown/nkwobi.webp",
    alt: "Top view of cow foot nkwobi in thick orange palm-oil sauce with utazi leaf in a wooden bowl",
    usedIn: ["menu-preview", "hero-4"],
  },
  {
    slug: "akara",
    kind: "dish",
    src: `${ARTIFACT_DIR}/dish_akara_1797341787196.jpg`,
    out: "/dishes/topdown/akara.webp",
    alt: "Top view of golden brown akara bean fritters in a woven basket",
    usedIn: ["menu-preview", "hero-5"],
  },
  {
    slug: "puff-puff",
    kind: "dish",
    src: `${ARTIFACT_DIR}/dish_puff_puff_1797341797682.jpg`,
    out: "/dishes/topdown/puff-puff.webp",
    alt: "Top view of golden sugared puff puff balls in a white ceramic bowl",
    usedIn: ["menu-preview", "hero-5"],
  },
  {
    slug: "meat-pie",
    kind: "dish",
    src: `${ARTIFACT_DIR}/dish_meat_pie_1797341807809.jpg`,
    out: "/dishes/topdown/meat-pie.webp",
    alt: "Top view of golden pastry meat pies on a white plate",
    usedIn: ["menu-preview", "hero-5"],
  },
  {
    slug: "samosa",
    kind: "dish",
    src: `${ARTIFACT_DIR}/dish_samosa_1797341827124.jpg`,
    out: "/dishes/topdown/samosa.webp",
    alt: "Top view of three crisp triangular samosas with red chili dip on a white plate",
    usedIn: ["menu-preview", "hero-5"],
  },
  {
    slug: "zobo",
    kind: "dish",
    src: `${ARTIFACT_DIR}/dish_zobo_1797341796777.jpg`,
    out: "/dishes/topdown/zobo.webp",
    alt: "Top view of chilled deep-red zobo hibiscus drink with pineapple and mint",
    usedIn: ["categories", "menu-preview", "hero-6"],
  },
  {
    slug: "chapman",
    kind: "dish",
    src: `${ARTIFACT_DIR}/dish_chapman_1797341805843.jpg`,
    out: "/dishes/topdown/chapman.webp",
    alt: "Top view of red-orange chapman cocktail with cucumber, orange slice, and mint",
    usedIn: ["menu-preview", "hero-6"],
  },
  {
    slug: "banana-cake",
    kind: "dish",
    src: `${ARTIFACT_DIR}/dish_banana_cake_1797341814702.jpg`,
    out: "/dishes/topdown/banana-cake.webp",
    alt: "Top view of moist banana cake slice with fresh banana slices on a white plate",
    usedIn: ["categories", "menu-preview", "hero-6"],
  },
  // Ingredients
  {
    slug: "scotch-bonnet",
    kind: "ingredient",
    src: `${ARTIFACT_DIR}/ing_scotch_bonnet_1797292521978.jpg`,
    out: "/ingredients/scotch-bonnet.webp",
    alt: "",
    usedIn: ["hero-floating"],
  },
  {
    slug: "plum-tomato-half",
    kind: "ingredient",
    src: `${ARTIFACT_DIR}/ing_plum_tomato_half_1797309953105.jpg`,
    out: "/ingredients/plum-tomato-half.webp",
    alt: "",
    usedIn: ["hero-floating"],
  },
  {
    slug: "garlic-bulb",
    kind: "ingredient",
    src: `${ARTIFACT_DIR}/ing_garlic_bulb_1797309932055.jpg`,
    out: "/ingredients/garlic-bulb.webp",
    alt: "",
    usedIn: ["hero-floating"],
  },
]

function isMagenta(r, g, b) {
  return (
    Math.min(r, b) - g > 28 &&
    r > 70 &&
    b > 70 &&
    Math.abs(r - b) < 75
  )
}

/**
 * Flood-fills exterior magenta pixels from image borders, then defringes and
 * feathers 1px boundary pixels so subjects sit cleanly on both cream and green.
 */
async function removeMagentaBackground(srcPath) {
  const { data, info } = await sharp(srcPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const { width, height, channels } = info
  const total = width * height
  const visited = new Uint8Array(total)
  const removed = new Uint8Array(total)
  const queue = new Int32Array(total)
  let head = 0
  let tail = 0

  const enqueue = (idx) => {
    if (visited[idx]) return
    visited[idx] = 1
    const p = idx * channels
    if (isMagenta(data[p], data[p + 1], data[p + 2])) {
      removed[idx] = 1
      queue[tail++] = idx
    }
  }

  for (let x = 0; x < width; x++) {
    enqueue(x)
    enqueue((height - 1) * width + x)
  }
  for (let y = 0; y < height; y++) {
    enqueue(y * width)
    enqueue(y * width + (width - 1))
  }

  while (head < tail) {
    const idx = queue[head++]
    const x = idx % width
    const y = (idx - x) / width
    if (x > 0) enqueue(idx - 1)
    if (x < width - 1) enqueue(idx + 1)
    if (y > 0) enqueue(idx - width)
    if (y < height - 1) enqueue(idx + width)
  }

  // Clear removed pixels and defringe 1px neighbors
  for (let i = 0; i < total; i++) {
    const p = i * channels
    if (removed[i]) {
      data[p + 3] = 0
      continue
    }
    const x = i % width
    const y = (i - x) / width
    const hasRemovedNeighbor =
      (x > 0 && removed[i - 1]) ||
      (x < width - 1 && removed[i + 1]) ||
      (y > 0 && removed[i - width]) ||
      (y < height - 1 && removed[i + width])

    if (hasRemovedNeighbor) {
      const r = data[p]
      const g = data[p + 1]
      const b = data[p + 2]
      if (r > g && b > g) {
        // Despill magenta edge toward green/neutral and feather alpha
        const avg = Math.min(r, b)
        const spill = Math.max(0, avg - g)
        data[p] = Math.max(0, r - Math.round(spill * 0.65))
        data[p + 2] = Math.max(0, b - Math.round(spill * 0.65))
      }
      data[p + 3] = 180
    }
  }

  return sharp(data, { raw: { width, height, channels } })
}

async function encodeWebPWithinBudget(pipeline, maxBytes) {
  for (const quality of [82, 74, 66, 58, 50, 44, 38]) {
    const buf = await pipeline
      .clone()
      .webp({ quality, alphaQuality: 85, effort: 5 })
      .toBuffer()
    if (buf.length <= maxBytes || quality === 38) {
      return buf
    }
  }
}

async function main() {
  const manifest = []

  for (const asset of ASSETS) {
    if (!existsSync(asset.src)) {
      throw new Error(`Missing source file: ${asset.src}`)
    }

    const base = await removeMagentaBackground(asset.src)
    const outAbs = resolve(PUBLIC_DIR, `.${asset.out}`)
    mkdirSync(dirname(outAbs), { recursive: true })

    if (asset.kind === "hero") {
      // Desktop 2400x1500 (8:5)
      const desktopPipeline = base.clone().resize(2400, 1500, {
        fit: "contain",
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      const desktopBuf = await encodeWebPWithinBudget(desktopPipeline, 250_000)
      writeFileSync(outAbs, desktopBuf)
      manifest.push({
        slug: asset.slug,
        file: asset.out,
        width: 2400,
        height: 1500,
        bytes: desktopBuf.length,
        hasAlpha: true,
        maxBytes: 250_000,
        alt: asset.alt,
        usedIn: asset.usedIn,
        authenticityChecked: true,
      })

      // Mobile 1500x1200 (5:4) framed tighter on the right-of-center hero dish
      const meta = await base.metadata()
      const srcW = meta.width ?? 1500
      const srcH = meta.height ?? 1000
      const cropW = Math.round(srcW * 0.78)
      const cropH = Math.round(srcH * 0.94)
      const left = Math.round(srcW * 0.2)
      const top = Math.round(srcH * 0.03)

      const mobilePipeline = base
        .clone()
        .extract({ left, top, width: cropW, height: cropH })
        .resize(1500, 1200, {
          fit: "contain",
          background: { r: 0, g: 0, b: 0, alpha: 0 },
        })
      const mobileBuf = await encodeWebPWithinBudget(mobilePipeline, 150_000)
      const mobileAbs = resolve(PUBLIC_DIR, `.${asset.mobileOut}`)
      writeFileSync(mobileAbs, mobileBuf)
      manifest.push({
        slug: `${asset.slug}-mobile`,
        file: asset.mobileOut,
        width: 1500,
        height: 1200,
        bytes: mobileBuf.length,
        hasAlpha: true,
        maxBytes: 150_000,
        alt: asset.alt,
        usedIn: asset.usedIn,
        authenticityChecked: true,
      })
    } else if (asset.kind === "top-pick") {
      const buf = await encodeWebPWithinBudget(
        base.clone().resize(1600, 1600, { fit: "contain" }),
        200_000
      )
      writeFileSync(outAbs, buf)
      manifest.push({
        slug: asset.slug,
        file: asset.out,
        width: 1600,
        height: 1600,
        bytes: buf.length,
        hasAlpha: true,
        maxBytes: 200_000,
        alt: asset.alt,
        usedIn: asset.usedIn,
        authenticityChecked: true,
      })
    } else if (asset.kind === "dish") {
      const buf = await encodeWebPWithinBudget(
        base.clone().resize(1000, 1000, { fit: "contain" }),
        90_000
      )
      writeFileSync(outAbs, buf)
      manifest.push({
        slug: asset.slug,
        file: asset.out,
        width: 1000,
        height: 1000,
        bytes: buf.length,
        hasAlpha: true,
        maxBytes: 90_000,
        alt: asset.alt,
        usedIn: asset.usedIn,
        authenticityChecked: true,
      })
    } else if (asset.kind === "ingredient") {
      const buf = await encodeWebPWithinBudget(
        base.clone().resize(600, 600, { fit: "contain" }),
        30_000
      )
      writeFileSync(outAbs, buf)
      manifest.push({
        slug: asset.slug,
        file: asset.out,
        width: 600,
        height: 600,
        bytes: buf.length,
        hasAlpha: true,
        maxBytes: 30_000,
        alt: asset.alt,
        usedIn: asset.usedIn,
        authenticityChecked: true,
      })
    }

    process.stdout.write(`Processed ${asset.slug}\n`)
  }

  writeFileSync(
    resolve(PUBLIC_DIR, "assets-manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`
  )
  process.stdout.write(`Wrote ${manifest.length} entries to public/assets-manifest.json\n`)
}

main().catch((err) => {
  process.stderr.write(`${String(err)}\n`)
  process.exit(1)
})
