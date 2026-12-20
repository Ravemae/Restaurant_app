# Image Generation Prompts

Give this file to your AI together with the **60 Nigerian Food Recipes** list image. The AI first **selects** the dishes, then **generates** the photos, then **processes** them into site-ready files.

If your AI agent cannot generate images itself, it must say so, stop, and hand you the prompts from sections 4-6 to run in an image tool (for example GPT Image, Imagen, Midjourney or Flux). It must not substitute the collage image, stock placeholders, or empty circles.

---

You are the art director and photographer for a Nigerian food ordering website. Produce a consistent set of **top-view (flat-lay) food photographs** for the homepage hero carousel, the dish cards, and floating ingredient decoration.

## 1. Brand look
- Warm, appetizing, modern, premium. Real Nigerian food that a Nigerian cook would recognize and approve.
- Palette in the photos: **light yellow and cream** surfaces, **brand green** (`#0fb210` bright, `#0a6b17` deep, `#0a2e14` very dark) in linens and leaves, **golden yellow** (`#f9ce18`) in small touches. Natural food colors stay natural. Do not tint the food.
- The site background is light yellow (`#fffbd1`) and some sections are green, so every cutout must look clean on both.

## 2. Step 1: Select from the 60-dish list
Open the 60-dish image. Choose the dishes by these criteria, in this order:
1. **Looks great from directly above** (clear shape, color, texture).
2. **Color variety** across a platter (never two similar-colored dishes side by side).
3. **Instantly recognizable as Nigerian**.
4. **Coverage** of the six hero themes below.
5. **Photographable in one frame** without needing cutlery, hands, or a drink being poured.
6. Drop weak performers: plain white rice alone, chips, popcorn, groundnuts, plain cake, anything that looks like generic fast food (burger, shawarma) unless it fills a gap.

Write `docs/image-selection.md` containing: the chosen dishes per theme, one line of reasoning each, and the dishes you rejected with a reason. My recommended starting selection is below. Keep it unless you have a better reason; if you change it, say why.

| Theme (hero slide) | Chosen dishes |
|---|---|
| 1. The Spread (welcome) | Jollof Rice, Suya, Fried Plantain (Dodo), Moi Moi, Puff Puff, Egusi with Pounded Yam, Chapman |
| 2. Rice and grains | Jollof Rice (hero dish), Fried Rice, Plantain Rice, Ofada Rice with Ayamase, fried plantain |
| 3. Swallows and soups | Pounded Yam, Eba, Amala, with Egusi, Ogbono, Okro, Efo Riro |
| 4. Grills and suya | Suya, Nkwobi, Kebab, Kilishi, Roasted Yam, Bole (roasted plantain) with pepper sauce |
| 5. Small chops | Puff Puff, Akara, Samosa, Spring Rolls, Meat Pie, Moi Moi |
| 6. Drinks and sweets | Zobo, Chapman, Kunu, Palm Wine (in a calabash), Banana Cake, Fruit Salad |

(The 60-dish list, for reference: Cassava Flakes/Garri, Jollof Rice, Fried Rice, White Rice, Plantain Rice, Eba, Pounded Yam, Semovita, Amala, Fufu, Tuwo Shinkafa, Egusi Soup, Ogbono Soup, Okro Soup, Vegetable Soup, Banga Soup, Afang Soup, Oha Soup, Efo Riro, Miyan Taushe, Ofada Rice with Ayamase, Nkwobi, Isi Ewu, Suya, Shawarma, Small Chops, Burger, Chips, Spring Rolls, Meat Pie, Samosa, Fish Roll, Doughnut, Puff Puff, Akara, Moi Moi, Isiewu, Kilishi, Kebab, Bole, Roasted Yam, Yam Porridge, Potato Chips, Yam Chips, Abacha, Salad, Fruit Salad, Zobo Drink, Chapman, Fresh Juice, Nkwu, Kunu, Palm Wine, Yoghurt, Ice Cream, Popcorn, Groundnuts, Coconut Candy, Banana Cake, Cake.)

## 3. Master style block (paste at the start of EVERY prompt)

```
Professional editorial food photography, perfectly overhead flat-lay at exactly 90 degrees, orthographic view with no perspective distortion and no tilt. Soft diffused natural daylight from the top-left, gentle realistic contact shadows only where objects touch the surface. Rich, natural, appetizing colors, sharp focus across the whole frame, visible food texture (steam-glazed sheen on stews, crisp edges on fried items, grain in rice). Authentic Nigerian presentation and portions. High detail, 8k clarity.
Absolutely no text, no letters, no logos, no watermarks, no labels, no people, no hands, no loose cutlery clutter, no packaging branding. Clean composition with breathing room.
```

**Negative prompt** (use if the tool supports it): `text, letters, watermark, logo, hands, fingers, people, tilted camera, perspective, fisheye, side view, blurry, plastic look, oversaturated, cartoon, illustration, duplicated plates, melted shapes, western substitutes (no pasta, no pizza), messy spills, harsh shadows, cast shadows outside the object`.

## 4. Hero platters (6 images)
Each is **one rotated table seen from above with a themed spread of food on it**.

**Technical:** landscape 8:5, generate at least 2400 x 1500. Table is a rectangle rotated about -6 degrees, **fully inside the frame with about 4% margin on all sides** so all four corners are visible (the website positions it and lets it bleed). Background outside the table: **flat solid magenta `#FF00FF`**, nothing else, for clean background removal. No shadow cast onto the background. Food arranged along a **golden spiral**: the biggest dish near the spiral's eye (about 62% across, 38% down), smaller dishes spiraling outward, about 0.3 plate-widths clearance between dishes, 6 to 9 dishes per table, one small accent item (a lime, pepper or sprig) per cluster.

**Master + theme prompt template:**
```
[MASTER STYLE BLOCK]
SUBJECT: A rectangular wooden table seen from directly above, rotated about 6 degrees counter-clockwise, fully inside the frame with a small margin and all four corners visible, on a flat solid magenta (#FF00FF) background. Table dressing: {TABLE}. Arranged on it, in a golden-spiral composition with the largest dish near the right-of-center: {FOOD}. Warm, generous, abundant but uncluttered. Color palette emphasis: light cream and warm yellow surfaces with deep green accents.
```

| # | File | {TABLE} | {FOOD} |
|---|---|---|---|
| 1 | `01-the-spread` | pale ash wood, a deep green and golden-yellow Ankara wax-print runner across the middle | a large round platter of party jollof rice with grilled chicken as the hero dish; a bowl of egusi soup beside a mound of pounded yam; suya skewers with sliced red onion and yaji spice on paper; fried ripe plantain slices; a plate of moi moi; golden puff puff in a small basket; a tall glass of red chapman with orange slice |
| 2 | `02-rice-and-grains` | woven raffia place mats on warm light wood | a large bowl of smoky orange-red party jollof rice (hero dish); a plate of fried rice with green peas, carrot and liver; plantain rice; ofada rice with dark ayamase green pepper stew and assorted meat; golden fried plantain on a side dish; a small dish of fresh coleslaw |
| 3 | `03-swallows-and-soups` | dark walnut wood with a dark green linen cloth | smooth round mounds of pounded yam, eba and amala in separate bowls; beside them deep bowls of egusi soup with leafy greens and meat, ogbono soup, okro soup, and efo riro with assorted meats; a small dish of bitter leaf; everything steaming slightly |
| 4 | `04-grills-and-suya` | charcoal slate board lined with fresh banana leaf | a mound of beef suya skewers dusted in yaji pepper with raw onion rings, tomato and cabbage; a bowl of nkwobi in palm oil sauce with utazi leaf; kebab skewers; strips of kilishi; roasted yam slices with pepper sauce; blackened-edge roasted plantain (bole) with groundnuts |
| 5 | `05-small-chops` | pale ash wood with brown paper and small woven trays | golden puff puff in a basket; akara fritters; samosas; spring rolls; meat pies cut open to show filling; wedges of moi moi with egg; small dipping bowls of pepper sauce and mustard sauce |
| 6 | `06-drinks-and-sweets` | light wood with a pale green linen runner and a few scattered hibiscus petals | tall glass of deep-red zobo with ice and pineapple slice; red chapman with cucumber and orange; creamy kunu in a clay cup; fresh palm wine in a calabash bowl; a slice of banana cake; a bowl of colorful fruit salad; coconut candy pieces |

Variations to also export for each platter: a **mobile crop** at 5:4 (1500 x 1200) framed tighter on the hero dish.

## 5. Top pick image (1)
`top-pick-jollof-chicken` : the best-selling dish alone, **large and detailed**, on a flat magenta background.
```
[MASTER STYLE BLOCK]
SUBJECT: A single large round white-and-green ceramic plate seen from directly above, piled with smoky party jollof rice, a glazed grilled chicken thigh, fried ripe plantain slices, and a spoon of dodo and coleslaw on the side. A thin sprig of thyme and a small whole scotch bonnet pepper as garnish. Nothing else in frame. Flat solid magenta (#FF00FF) background.
```
Size: 1800 x 1800.

## 6. Individual dish cutouts (about 20)
Square 1:1, 1200 x 1200, dish centered with 8% margin, flat magenta background. Used in category chips, dish cards, and promo cards.

**Template:**
```
[MASTER STYLE BLOCK]
SUBJECT: {DISH}, served on {VESSEL}, seen from directly above, centered, nothing else in frame. Flat solid magenta (#FF00FF) background.
```

| File (`public/dishes/topdown/`) | {DISH} | {VESSEL} |
|---|---|---|
| `jollof-rice` | party jollof rice, orange-red, slightly charred edges, garnished with sliced onion and tomato | a wide white ceramic plate |
| `fried-rice` | Nigerian fried rice with green peas, diced carrot, sweet corn, and pieces of liver | a white plate |
| `plantain-rice` | jollof rice mixed with diced fried plantain | a deep green bowl |
| `ofada-ayamase` | brown ofada rice wrapped partly in a leaf, with dark green ayamase stew and assorted meat | a clay bowl |
| `pounded-yam-egusi` | smooth mound of pounded yam beside a bowl of egusi soup with spinach and meat | a deep white bowl and a small plate |
| `eba-okro` | a smooth ball of yellow eba with green okro soup and fish | a white bowl and plate |
| `amala-ogbono` | dark amala mound with ogbono soup and beef | a deep bowl |
| `efo-riro` | rich efo riro vegetable stew with assorted meats | a white bowl |
| `suya` | thin beef suya skewers dusted with yaji spice, with onion rings and tomato slices | a piece of brown paper on a board |
| `nkwobi` | cow foot in thick orange palm-oil sauce with utazi leaf and onion | a small wooden bowl |
| `moi-moi` | two wedges of steamed bean pudding, one cut to show a slice of boiled egg | a green banana leaf |
| `akara` | a pile of golden brown bean fritters | a small woven basket |
| `puff-puff` | golden puff puff balls lightly sugared | a white bowl |
| `meat-pie` | a golden pastry meat pie, one cut open | a white plate |
| `samosa` | three crisp triangular samosas | a plate with a small dip bowl |
| `fried-plantain` | glossy fried ripe plantain slices (dodo) | a white plate |
| `yam-porridge` | orange yam porridge with fish and peppers | a clay bowl |
| `zobo` | deep-red zobo drink with ice, pineapple slice and mint | a tall glass seen from above with a straw (top of glass circle) |
| `chapman` | red-orange chapman cocktail with cucumber, orange slice and mint | a tall glass seen from above |
| `banana-cake` | a thick slice of moist banana cake with a few banana slices | a small white plate |
| `fruit-salad` | colorful fruit salad: pineapple, watermelon, mango, pawpaw, grapes | a glass bowl |
| `isi-ewu` | goat head isi ewu in spicy palm-oil sauce with onion and utazi | a deep bowl |

## 7. Floating ingredients (10)
Each on a flat magenta background, 800 x 800, **one subject, slightly irregular, seen from directly above**, soft shadow only under the object. File folder: `public/ingredients/`.
`scotch-bonnet`, `plum-tomato-half`, `red-onion-slice`, `ripe-plantain-slice`, `thyme-sprig`, `ginger-root`, `garlic-bulb`, `ugu-leaf`, `lime-half`, `dried-chili-flakes-pile`.

Template: `[MASTER STYLE BLOCK] SUBJECT: A single {ITEM}, fresh and vivid, seen from directly above on a flat solid magenta (#FF00FF) background.`

## 8. Consistency rules
- Generate **`02-rice-and-grains` first**, approve it, then use it as the **style reference image** for every other generation (same table wood tone, light direction, color grading, and level of detail).
- Keep the same plates and bowls family across dishes: white ceramic, deep green ceramic, clay, woven, banana leaf.
- Every table contains at least one deep-green element and one pale-yellow or cream element so images match the site palette.
- Authenticity check per image, written in the manifest: does it look like the real dish (color of the stew, shape of the swallow, suya spice, plantain ripeness)? Regenerate if not.
- If the tool returns a glitched dish (melted shapes, wrong item count, gibberish text), regenerate. Do not patch by hand unless it is trivial.

## 9. Processing pipeline (turn generations into site files)
1. Save raw outputs to `assets-raw/` (never commit them, add to `.gitignore`).
2. **Remove the magenta background** with a proper segmentation tool (for example `rembg` with the `isnet-general-use` model) and a chroma-key pass. Defringe magenta spill from edges, feather the alpha by about 1px, and check the result on **both** `#fffbd1` (light yellow) and `#0a6b17` (green) backgrounds. No magenta halos allowed.
3. Hero platters: export WebP with alpha, quality about 82, long edge 2400px (desktop) plus the 1500px mobile crop. Target under **250 KB desktop** and **150 KB mobile**. Platter 1 is the LCP image, so make it the lightest.
4. Dish cutouts: WebP with alpha, 1000px, under 90 KB. Top pick: 1600px, under 200 KB. Ingredients: 600px, under 30 KB.
5. Write `public/assets-manifest.json`, one entry per file:
```json
{ "slug": "jollof-rice", "file": "/dishes/topdown/jollof-rice.webp", "width": 1000, "height": 1000,
  "bytes": 74000, "alt": "Top view of party jollof rice on a white plate", "usedIn": ["categories", "menu-preview", "hero-1"],
  "authenticityChecked": true }
```
6. Alt text describes the food ("Top view of..."). Ingredients and platter decorations use `alt: ""` because they are decorative.
7. Run an image QA script that fails if any file is missing, has no alpha where required, exceeds its size budget, or lacks a manifest entry.

## 10. Deliverables checklist
- [ ] `docs/image-selection.md` (chosen and rejected dishes with reasons)
- [ ] 6 hero platters (desktop and mobile)
- [ ] 1 top-pick image
- [ ] About 20 dish cutouts
- [ ] 10 ingredients
- [ ] `public/assets-manifest.json` complete, `npm run assets:check` passing
- [ ] Screenshot of each platter on light yellow and on green backgrounds, showing clean edges

Finish with a short report: what was generated, what was regenerated and why, anything you could not make, and which dishes you want the owner to review for authenticity.
