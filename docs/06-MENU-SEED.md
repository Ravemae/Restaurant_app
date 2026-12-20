# Menu Seed (from the "60 Nigerian Food Recipes" collage)

Use these as the initial catalog. Prices are placeholders; the owner must supply real prices and which items are actually sold. Slugs are lowercase-kebab of the name.

| Category (slug) | Dishes |
|---|---|
| Staples and grains (`staples`) | Cassava Flakes (Garri), Jollof Rice, Fried Rice, White Rice, Plantain Rice, Ofada Rice with Ayamase |
| Swallows (`swallows`) | Eba, Pounded Yam, Semovita, Amala, Fufu, Tuwo Shinkafa |
| Soups and stews (`soups`) | Egusi, Ogbono, Okro, Vegetable, Banga, Afang, Oha, Efo Riro, Miyan Taushe |
| Proteins and grills (`grills`) | Nkwobi, Isi Ewu (collage #23), Isiewu (collage #37, see note), Suya, Kilishi, Kebab, Roasted Yam, Bole (roasted plantain) |
| Small chops and snacks (`snacks`) | Shawarma, Small Chops, Burger, Chips, Spring Rolls, Meat Pie, Samosa, Fish Roll, Doughnut, Puff Puff, Akara, Moi Moi, Potato Chips, Yam Chips, Abacha, Popcorn, Groundnuts, Coconut Candy |
| Sides and salads (`sides`) | Yam Porridge, Salad, Fruit Salad |
| Drinks (`drinks`) | Zobo, Chapman, Fresh Juice, Nkwu (collage #51), Palm Wine (collage #53, see note), Kunu, Yoghurt |
| Desserts (`desserts`) | Ice Cream, Banana Cake, Cake |

Notes for the agent:
- The collage has exactly 60 entries and this table keeps all 60. Two pairs look like duplicates: **Isi Ewu (#23) vs Isiewu (#37)** and **Nkwu (#51) vs Palm Wine (#53)** (Nkwu is the Igbo word for palm wine). Seed them as separate rows but flag both pairs to the owner: merge them or give each a clearly different dish (for example a goat-head stew vs a grilled goat plate). Do not guess silently.
- Palm wine is alcoholic: tag it `18+` and require an age confirmation at checkout for such items.
- Prices are placeholders. The owner must supply real prices and say which items are actually sold. Seed with `is_available = false` until prices are confirmed.
- Add realistic option groups: swallow choice for soups, protein choice (beef, chicken, goat, fish, ponmo, assorted), portion size, spice level.
- Write each description in 12-20 words: what it is, one sensory detail, no clichés. See the `menu-content` skill.
- Item `prep_minutes` drives the ETA shown at checkout (max of items plus buffer).
