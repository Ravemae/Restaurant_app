export type SeedCategory = {
  slug: string
  name: string
  sortOrder: number
  iconKey: string
}

export type SeedTag = {
  slug: string
  label: string
}

export type SeedOptionGroup = {
  name: string
  minSelect: number
  maxSelect: number
  options: { name: string; priceDeltaKobo: number }[]
}

export type SeedDish = {
  categorySlug: string
  slug: string
  name: string
  description: string
  prepMinutes: number
  spiceLevel: 0 | 1 | 2 | 3
  isFeatured?: boolean
  tags: string[]
  optionGroups: string[]
  imageAlt: string
}

export const seedCategories: SeedCategory[] = [
  { slug: "staples", name: "Staples & Grains", sortOrder: 1, iconKey: "rice-bowl" },
  { slug: "swallows", name: "Swallows", sortOrder: 2, iconKey: "bowl" },
  { slug: "soups", name: "Soups & Stews", sortOrder: 3, iconKey: "pot" },
  { slug: "grills", name: "Proteins & Grills", sortOrder: 4, iconKey: "grill" },
  { slug: "snacks", name: "Small Chops & Snacks", sortOrder: 5, iconKey: "snack" },
  { slug: "sides", name: "Sides & Salads", sortOrder: 6, iconKey: "salad" },
  { slug: "drinks", name: "Drinks", sortOrder: 7, iconKey: "drink" },
  { slug: "desserts", name: "Desserts", sortOrder: 8, iconKey: "cake" },
]

export const seedTags: SeedTag[] = [
  { slug: "vegetarian", label: "Vegetarian" },
  { slug: "vegan", label: "Vegan" },
  { slug: "halal", label: "Halal" },
  { slug: "spicy", label: "Spicy" },
  { slug: "contains-nuts", label: "Contains Nuts" },
  { slug: "contains-gluten", label: "Contains Gluten" },
  { slug: "contains-dairy", label: "Contains Dairy" },
  { slug: "contains-egg", label: "Contains Egg" },
  { slug: "18+", label: "18+ Only" },
]

export const seedOptionGroups: SeedOptionGroup[] = [
  {
    name: "Swallow",
    minSelect: 1,
    maxSelect: 1,
    options: [
      { name: "Eba", priceDeltaKobo: 0 },
      { name: "Pounded Yam", priceDeltaKobo: 0 },
      { name: "Semovita", priceDeltaKobo: 0 },
      { name: "Amala", priceDeltaKobo: 0 },
      { name: "Fufu", priceDeltaKobo: 0 },
    ],
  },
  {
    name: "Protein",
    minSelect: 1,
    maxSelect: 2,
    options: [
      { name: "Beef", priceDeltaKobo: 0 },
      { name: "Chicken", priceDeltaKobo: 0 },
      { name: "Goat Meat", priceDeltaKobo: 0 },
      { name: "Grilled Fish", priceDeltaKobo: 0 },
      { name: "Ponmo", priceDeltaKobo: 0 },
      { name: "Assorted Meat", priceDeltaKobo: 0 },
    ],
  },
  {
    name: "Portion",
    minSelect: 1,
    maxSelect: 1,
    options: [
      { name: "Regular", priceDeltaKobo: 0 },
      { name: "Large", priceDeltaKobo: 0 },
    ],
  },
  {
    name: "Extras",
    minSelect: 0,
    maxSelect: 3,
    options: [
      { name: "Fried Plantain", priceDeltaKobo: 0 },
      { name: "Moi Moi", priceDeltaKobo: 0 },
      { name: "Boiled Egg", priceDeltaKobo: 0 },
    ],
  },
  {
    name: "Spice",
    minSelect: 0,
    maxSelect: 1,
    options: [
      { name: "Mild", priceDeltaKobo: 0 },
      { name: "Medium", priceDeltaKobo: 0 },
      { name: "Hot", priceDeltaKobo: 0 },
    ],
  },
]

export const seedDishes: SeedDish[] = [
  // Staples & grains (6)
  {
    categorySlug: "staples",
    slug: "cassava-flakes-garri",
    name: "Cassava Flakes (Garri)",
    description:
      "Crisp roasted cassava granules soaked in chilled water with sugar, roasted groundnuts, and rich evaporated milk.",
    prepMinutes: 10,
    spiceLevel: 0,
    tags: ["vegetarian", "contains-nuts", "contains-dairy"],
    optionGroups: ["Portion"],
    imageAlt: "Bowl of chilled cassava flakes topped with roasted groundnuts and milk",
  },
  {
    categorySlug: "staples",
    slug: "jollof-rice",
    name: "Jollof Rice",
    description:
      "Smoky party-style long-grain rice slow-cooked in a rich pepper-tomato base, served hot with sweet fried plantain.",
    prepMinutes: 25,
    spiceLevel: 1,
    isFeatured: true,
    tags: ["halal"],
    optionGroups: ["Protein", "Portion", "Extras", "Spice"],
    imageAlt: "Plate of smoky orange jollof rice with fried plantain and protein",
  },
  {
    categorySlug: "staples",
    slug: "fried-rice",
    name: "Fried Rice",
    description:
      "Fragrant rice stir-fried with sweetcorn, green peas, carrots, diced liver, and spring onions, served warm.",
    prepMinutes: 25,
    spiceLevel: 1,
    isFeatured: true,
    tags: ["halal"],
    optionGroups: ["Protein", "Portion", "Extras"],
    imageAlt: "Plate of colourful Nigerian fried rice with mixed vegetables",
  },
  {
    categorySlug: "staples",
    slug: "white-rice",
    name: "White Rice",
    description:
      "Steamed fluffy long-grain white rice paired with slow-simmered tomato pepper stew and tender protein.",
    prepMinutes: 20,
    spiceLevel: 1,
    tags: ["halal"],
    optionGroups: ["Protein", "Portion", "Extras", "Spice"],
    imageAlt: "Steamed white rice served with rich red Nigerian tomato stew",
  },
  {
    categorySlug: "staples",
    slug: "plantain-rice",
    name: "Plantain Rice",
    description:
      "Seasoned rice tossed with sweet golden ripe plantain cubes, aromatic herbs, and peppers in one hearty bowl.",
    prepMinutes: 25,
    spiceLevel: 1,
    tags: ["halal"],
    optionGroups: ["Protein", "Portion", "Spice"],
    imageAlt: "Plate of seasoned rice studded with golden fried plantain cubes",
  },
  {
    categorySlug: "staples",
    slug: "ofada-rice-with-ayamase",
    name: "Ofada Rice with Ayamase",
    description:
      "Earthy local brown rice served with green bell-pepper designer stew, locust beans, boiled egg, and assorted meats.",
    prepMinutes: 30,
    spiceLevel: 2,
    isFeatured: true,
    tags: ["halal", "spicy", "contains-egg"],
    optionGroups: ["Portion", "Extras", "Spice"],
    imageAlt: "Local Ofada rice topped with dark green Ayamase stew and boiled egg",
  },

  // Swallows (6)
  {
    categorySlug: "swallows",
    slug: "eba",
    name: "Eba",
    description:
      "Smooth, firm cassava-garri dough kneaded with hot water into a warm swallow ready for rich soup.",
    prepMinutes: 10,
    spiceLevel: 0,
    tags: ["vegan", "vegetarian", "halal"],
    optionGroups: ["Portion"],
    imageAlt: "Smooth golden wrap of Eba served warm on a plate",
  },
  {
    categorySlug: "swallows",
    slug: "pounded-yam",
    name: "Pounded Yam",
    description:
      "Velvety, stretchy boiled yam pounded smooth until light and pillowy, served hot alongside your chosen soup.",
    prepMinutes: 20,
    spiceLevel: 0,
    isFeatured: true,
    tags: ["vegan", "vegetarian", "halal"],
    optionGroups: ["Portion"],
    imageAlt: "Smooth white mound of pounded yam served hot",
  },
  {
    categorySlug: "swallows",
    slug: "semovita",
    name: "Semovita",
    description:
      "Soft, silky semolina wheat swallow whipped to a smooth finish, light on the palate with any soup.",
    prepMinutes: 12,
    spiceLevel: 0,
    tags: ["vegan", "vegetarian", "halal", "contains-gluten"],
    optionGroups: ["Portion"],
    imageAlt: "Smooth pale wrap of Semovita served on a ceramic plate",
  },
  {
    categorySlug: "swallows",
    slug: "amala",
    name: "Amala",
    description:
      "Dark, earthy yam-flour swallow whisked smooth with a gentle smoky aroma, classic with ewedu or gbegiri.",
    prepMinutes: 15,
    spiceLevel: 0,
    tags: ["vegan", "vegetarian", "halal"],
    optionGroups: ["Portion"],
    imageAlt: "Smooth dark brown Amala swallow served hot in a bowl",
  },
  {
    categorySlug: "swallows",
    slug: "fufu",
    name: "Fufu",
    description:
      "Soft, fermented cassava swallow cooked smooth with a subtle tangy note, ideal for hearty Nigerian soups.",
    prepMinutes: 15,
    spiceLevel: 0,
    tags: ["vegan", "vegetarian", "halal"],
    optionGroups: ["Portion"],
    imageAlt: "Smooth white Fufu swallow wrapped neatly for serving",
  },
  {
    categorySlug: "swallows",
    slug: "tuwo-shinkafa",
    name: "Tuwo Shinkafa",
    description:
      "Soft mashed short-grain rice swallow from northern Nigeria, mildly sweet and comforting with miyan taushe.",
    prepMinutes: 20,
    spiceLevel: 0,
    tags: ["vegan", "vegetarian", "halal"],
    optionGroups: ["Portion"],
    imageAlt: "Soft white Tuwo Shinkafa rice swallow served in a bowl",
  },

  // Soups & stews (9)
  {
    categorySlug: "soups",
    slug: "egusi",
    name: "Egusi",
    description:
      "Rich melon-seed soup simmered in red palm oil with leafy greens, crayfish, and tender meats, served hot.",
    prepMinutes: 25,
    spiceLevel: 1,
    isFeatured: true,
    tags: ["halal"],
    optionGroups: ["Swallow", "Protein", "Portion", "Spice"],
    imageAlt: "Bowl of thick golden Egusi melon-seed soup with greens and meat",
  },
  {
    categorySlug: "soups",
    slug: "ogbono",
    name: "Ogbono",
    description:
      "Silky, nutty wild-mango seed draw soup enriched with palm oil, ground crayfish, and tender slow-cooked meat.",
    prepMinutes: 25,
    spiceLevel: 1,
    tags: ["halal"],
    optionGroups: ["Swallow", "Protein", "Portion", "Spice"],
    imageAlt: "Bowl of glossy amber Ogbono draw soup with greens and beef",
  },
  {
    categorySlug: "soups",
    slug: "okro",
    name: "Okro",
    description:
      "Fresh chopped okra simmered lightly in palm oil with seafood, locust beans, and pepper for bright crunch.",
    prepMinutes: 20,
    spiceLevel: 1,
    tags: ["halal"],
    optionGroups: ["Swallow", "Protein", "Portion", "Spice"],
    imageAlt: "Bowl of vibrant green Okro soup with meat and fish",
  },
  {
    categorySlug: "soups",
    slug: "vegetable",
    name: "Vegetable",
    description:
      "Generous pot of waterleaf and fluted pumpkin greens steamed with palm oil, crayfish, and tender assorted meats.",
    prepMinutes: 25,
    spiceLevel: 1,
    tags: ["halal"],
    optionGroups: ["Swallow", "Protein", "Portion", "Spice"],
    imageAlt: "Bowl of rich green Nigerian vegetable soup with assorted meat",
  },
  {
    categorySlug: "soups",
    slug: "banga",
    name: "Banga",
    description:
      "Fragrant palm-fruit extract soup infused with Delta spices, dried fish, and tender meat, served steaming hot.",
    prepMinutes: 30,
    spiceLevel: 1,
    tags: ["halal"],
    optionGroups: ["Swallow", "Protein", "Portion", "Spice"],
    imageAlt: "Bowl of deep red spiced Banga palm-nut soup",
  },
  {
    categorySlug: "soups",
    slug: "afang",
    name: "Afang",
    description:
      "Earthy shredded ukazi and waterleaf greens cooked with periwinkle, stockfish, and palm oil for deep flavour.",
    prepMinutes: 30,
    spiceLevel: 1,
    tags: ["halal"],
    optionGroups: ["Swallow", "Protein", "Portion", "Spice"],
    imageAlt: "Bowl of dark green Afang soup rich with greens and meats",
  },
  {
    categorySlug: "soups",
    slug: "oha",
    name: "Oha",
    description:
      "Velvety cocoyam-thickened soup with tender hand-torn oha leaves, uziza spice, and slow-simmered assorted meats.",
    prepMinutes: 30,
    spiceLevel: 1,
    tags: ["halal"],
    optionGroups: ["Swallow", "Protein", "Portion", "Spice"],
    imageAlt: "Bowl of warm golden Oha soup with tender green leaves",
  },
  {
    categorySlug: "soups",
    slug: "efo-riro",
    name: "Efo Riro",
    description:
      "Yoruba-style spinach stew braised in coarse red peppers, locust beans, and palm oil with assorted meats.",
    prepMinutes: 25,
    spiceLevel: 2,
    isFeatured: true,
    tags: ["halal", "spicy"],
    optionGroups: ["Swallow", "Protein", "Portion", "Spice"],
    imageAlt: "Bowl of bright green and red Efo Riro spinach stew",
  },
  {
    categorySlug: "soups",
    slug: "miyan-taushe",
    name: "Miyan Taushe",
    description:
      "Northern pumpkin and groundnut stew simmered with sorrel leaves, ginger, and tender meat, mildly spiced.",
    prepMinutes: 30,
    spiceLevel: 1,
    tags: ["halal", "contains-nuts"],
    optionGroups: ["Swallow", "Protein", "Portion", "Spice"],
    imageAlt: "Bowl of rich orange Miyan Taushe pumpkin stew",
  },

  // Proteins & grills (8)
  {
    categorySlug: "grills",
    slug: "nkwobi",
    name: "Nkwobi",
    description:
      "Tender spiced cow foot coated in rich palm-oil ugba sauce with utazi leaves and crisp onion rings.",
    prepMinutes: 25,
    spiceLevel: 2,
    isFeatured: true,
    tags: ["halal", "spicy"],
    optionGroups: ["Portion", "Spice"],
    imageAlt: "Wooden mortar bowl of spiced Nkwobi garnished with onion rings",
  },
  {
    categorySlug: "grills",
    slug: "isi-ewu",
    name: "Isi Ewu",
    description:
      "Traditional spiced goat head delicacy tossed in thick palm-oil potash sauce, topped with onions and utazi.",
    prepMinutes: 30,
    spiceLevel: 2,
    tags: ["halal", "spicy"],
    optionGroups: ["Portion", "Spice"],
    imageAlt: "Traditional mortar bowl of spiced Isi Ewu goat head dish",
  },
  {
    categorySlug: "grills",
    slug: "isiewu",
    name: "Isiewu",
    description:
      "Peppery goat-head delicacy simmered in aromatic potash-emulsified palm oil sauce with fresh utazi and onion rings.",
    prepMinutes: 30,
    spiceLevel: 2,
    tags: ["halal", "spicy"],
    optionGroups: ["Portion", "Spice"],
    imageAlt: "Serving of Isiewu garnished with fresh utazi leaves and onions",
  },
  {
    categorySlug: "grills",
    slug: "suya",
    name: "Suya",
    description:
      "Char-grilled beef skewers rubbed in smoky groundnut yaji spice, sliced thin with red onions and cabbage.",
    prepMinutes: 20,
    spiceLevel: 2,
    isFeatured: true,
    tags: ["halal", "spicy", "contains-nuts"],
    optionGroups: ["Portion", "Spice"],
    imageAlt: "Sliced char-grilled beef Suya dusted with yaji spice and onions",
  },
  {
    categorySlug: "grills",
    slug: "kilishi",
    name: "Kilishi",
    description:
      "Thin sun-dried beef jerky coated in spiced groundnut paste and toasted crisp for bold smoky flavour.",
    prepMinutes: 10,
    spiceLevel: 2,
    tags: ["halal", "spicy", "contains-nuts"],
    optionGroups: ["Portion"],
    imageAlt: "Crisp reddish-brown strips of spiced Nigerian Kilishi beef",
  },
  {
    categorySlug: "grills",
    slug: "kebab",
    name: "Kebab",
    description:
      "Flame-grilled marinated meat skewers threaded with sweet bell peppers and onions, served sizzling hot.",
    prepMinutes: 20,
    spiceLevel: 1,
    tags: ["halal"],
    optionGroups: ["Portion", "Spice"],
    imageAlt: "Grilled meat kebab skewers with charred peppers and onions",
  },
  {
    categorySlug: "grills",
    slug: "roasted-yam",
    name: "Roasted Yam",
    description:
      "Thick yam slices roasted over open coals until crisp outside and floury inside, served with pepper sauce.",
    prepMinutes: 25,
    spiceLevel: 2,
    tags: ["vegan", "vegetarian", "halal", "spicy"],
    optionGroups: ["Portion", "Spice"],
    imageAlt: "Charcoal-roasted yam slices with spicy red palm-oil sauce",
  },
  {
    categorySlug: "grills",
    slug: "bole-roasted-plantain",
    name: "Bole (Roasted Plantain)",
    description:
      "Sweet ripe plantains flame-roasted until caramelised and smoky, served hot with spicy palm-oil pepper sauce.",
    prepMinutes: 20,
    spiceLevel: 2,
    tags: ["vegan", "vegetarian", "halal", "spicy"],
    optionGroups: ["Portion", "Extras", "Spice"],
    imageAlt: "Charcoal-roasted ripe plantains served with red pepper sauce",
  },

  // Small chops & snacks (18)
  {
    categorySlug: "snacks",
    slug: "shawarma",
    name: "Shawarma",
    description:
      "Warm flatbread wrapped tight around spiced grilled strips, crisp cabbage, creamy sauce, and juicy sausage.",
    prepMinutes: 15,
    spiceLevel: 1,
    tags: ["halal", "contains-gluten", "contains-egg"],
    optionGroups: ["Portion", "Spice"],
    imageAlt: "Toasted Nigerian shawarma wrap sliced in half showing filling",
  },
  {
    categorySlug: "snacks",
    slug: "small-chops",
    name: "Small Chops",
    description:
      "Party platter of golden puff puff, crisp samosas, spring rolls, peppered gizzard, and mosa bites.",
    prepMinutes: 20,
    spiceLevel: 1,
    isFeatured: true,
    tags: ["halal", "contains-gluten"],
    optionGroups: ["Portion", "Spice"],
    imageAlt: "Platter of Nigerian small chops with puff puff, samosa, and spring rolls",
  },
  {
    categorySlug: "snacks",
    slug: "burger",
    name: "Burger",
    description:
      "Juicy grilled beef patty layered with crisp lettuce, tomato, melted cheese, and house sauce in a bun.",
    prepMinutes: 18,
    spiceLevel: 1,
    tags: ["halal", "contains-gluten", "contains-dairy"],
    optionGroups: ["Portion", "Extras"],
    imageAlt: "Toasted brioche burger stacked with grilled patty, lettuce, and cheese",
  },
  {
    categorySlug: "snacks",
    slug: "chips",
    name: "Chips",
    description:
      "Crisp golden potato fries lightly salted and served hot with ketchup or pepper sauce on the side.",
    prepMinutes: 12,
    spiceLevel: 0,
    tags: ["vegan", "vegetarian", "halal"],
    optionGroups: ["Portion", "Spice"],
    imageAlt: "Bowl of crisp golden French fries lightly dusted with salt",
  },
  {
    categorySlug: "snacks",
    slug: "spring-rolls",
    name: "Spring Rolls",
    description:
      "Thin crisp pastry rolls stuffed with seasoned shredded cabbage, carrots, and herbs, fried golden.",
    prepMinutes: 15,
    spiceLevel: 0,
    tags: ["vegetarian", "halal", "contains-gluten"],
    optionGroups: ["Portion"],
    imageAlt: "Golden crisp vegetable spring rolls stacked on a plate",
  },
  {
    categorySlug: "snacks",
    slug: "meat-pie",
    name: "Meat Pie",
    description:
      "Flaky golden shortcrust pastry baked around savoury minced beef, diced potatoes, and carrots.",
    prepMinutes: 10,
    spiceLevel: 0,
    tags: ["halal", "contains-gluten", "contains-dairy", "contains-egg"],
    optionGroups: ["Portion"],
    imageAlt: "Golden baked Nigerian meat pie with crimped pastry edge",
  },
  {
    categorySlug: "snacks",
    slug: "samosa",
    name: "Samosa",
    description:
      "Crisp triangular pastry pockets filled with spiced minced meat, peas, and fragrant curry seasoning.",
    prepMinutes: 15,
    spiceLevel: 1,
    tags: ["halal", "contains-gluten"],
    optionGroups: ["Portion"],
    imageAlt: "Crisp golden triangular samosas served warm",
  },
  {
    categorySlug: "snacks",
    slug: "fish-roll",
    name: "Fish Roll",
    description:
      "Golden fried dough roll wrapped around flaked spiced mackerel filling, crisp outside and soft inside.",
    prepMinutes: 12,
    spiceLevel: 1,
    tags: ["halal", "contains-gluten"],
    optionGroups: ["Portion"],
    imageAlt: "Golden brown Nigerian fish rolls arranged on a plate",
  },
  {
    categorySlug: "snacks",
    slug: "doughnut",
    name: "Doughnut",
    description:
      "Soft, pillowy ring doughnut fried golden and lightly dusted with fine sugar for a warm treat.",
    prepMinutes: 10,
    spiceLevel: 0,
    tags: ["vegetarian", "halal", "contains-gluten", "contains-dairy", "contains-egg"],
    optionGroups: ["Portion"],
    imageAlt: "Soft sugar-dusted ring doughnuts served fresh",
  },
  {
    categorySlug: "snacks",
    slug: "puff-puff",
    name: "Puff Puff",
    description:
      "Airy, golden fried sweet dough balls with a hint of nutmeg, crisp outside and fluffy inside.",
    prepMinutes: 12,
    spiceLevel: 0,
    tags: ["vegan", "vegetarian", "halal", "contains-gluten"],
    optionGroups: ["Portion", "Spice"],
    imageAlt: "Bowl of round golden brown Nigerian puff puff balls",
  },
  {
    categorySlug: "snacks",
    slug: "akara",
    name: "Akara",
    description:
      "Crisp, fluffy black-eyed pea fritters whipped with onions and fresh pepper, fried golden to order.",
    prepMinutes: 15,
    spiceLevel: 1,
    tags: ["vegan", "vegetarian", "halal"],
    optionGroups: ["Portion", "Spice"],
    imageAlt: "Golden fried Nigerian akara bean cakes on a plate",
  },
  {
    categorySlug: "snacks",
    slug: "moi-moi",
    name: "Moi Moi",
    description:
      "Silky steamed bean pudding blended with red peppers, onions, crayfish, and boiled egg in every bite.",
    prepMinutes: 20,
    spiceLevel: 1,
    tags: ["halal", "contains-egg"],
    optionGroups: ["Portion"],
    imageAlt: "Smooth orange steamed Moi Moi bean pudding with sliced egg",
  },
  {
    categorySlug: "snacks",
    slug: "potato-chips",
    name: "Potato Chips",
    description:
      "Thinly sliced sweet or Irish potatoes fried crisp and lightly seasoned with sea salt and herbs.",
    prepMinutes: 12,
    spiceLevel: 0,
    tags: ["vegan", "vegetarian", "halal"],
    optionGroups: ["Portion", "Spice"],
    imageAlt: "Crisp golden round potato chips served in a bowl",
  },
  {
    categorySlug: "snacks",
    slug: "yam-chips",
    name: "Yam Chips",
    description:
      "Thick-cut white yam batons fried crisp outside and tender inside, served hot with spicy tomato dip.",
    prepMinutes: 15,
    spiceLevel: 1,
    tags: ["vegan", "vegetarian", "halal"],
    optionGroups: ["Portion", "Spice"],
    imageAlt: "Golden fried yam chips served with spicy pepper sauce",
  },
  {
    categorySlug: "snacks",
    slug: "abacha",
    name: "Abacha",
    description:
      "African salad of shredded cassava tossed in spiced palm oil with ugba, stockfish, garden egg, and utazi.",
    prepMinutes: 20,
    spiceLevel: 2,
    tags: ["halal", "spicy"],
    optionGroups: ["Portion", "Spice"],
    imageAlt: "Bowl of colourful Abacha African salad with garden egg and fish",
  },
  {
    categorySlug: "snacks",
    slug: "popcorn",
    name: "Popcorn",
    description:
      "Freshly popped light corn kernels tumbled in sweet caramel glaze or lightly salted butter.",
    prepMinutes: 8,
    spiceLevel: 0,
    tags: ["vegetarian", "halal"],
    optionGroups: ["Portion"],
    imageAlt: "Bowl of freshly popped golden popcorn",
  },
  {
    categorySlug: "snacks",
    slug: "groundnuts",
    name: "Groundnuts",
    description:
      "Crunchy oven-roasted Nigerian peanuts lightly salted in small batches for a nutty savoury snack.",
    prepMinutes: 5,
    spiceLevel: 0,
    tags: ["vegan", "vegetarian", "halal", "contains-nuts"],
    optionGroups: ["Portion"],
    imageAlt: "Bowl of crisp roasted Nigerian groundnuts",
  },
  {
    categorySlug: "snacks",
    slug: "coconut-candy",
    name: "Coconut Candy",
    description:
      "Chewy caramelised coconut strips cooked slowly in brown sugar until glossy, fragrant, and crisp-edged.",
    prepMinutes: 10,
    spiceLevel: 0,
    tags: ["vegan", "vegetarian", "halal"],
    optionGroups: ["Portion"],
    imageAlt: "Glossy caramelised coconut candy strips in a small dish",
  },

  // Sides & salads (3)
  {
    categorySlug: "sides",
    slug: "yam-porridge",
    name: "Yam Porridge",
    description:
      "Soft yam cubes simmered in rich palm-oil pepper sauce with dried fish, crayfish, and tender green leaves.",
    prepMinutes: 25,
    spiceLevel: 1,
    tags: ["halal"],
    optionGroups: ["Portion", "Spice"],
    imageAlt: "Bowl of thick golden Nigerian yam porridge with leafy greens",
  },
  {
    categorySlug: "sides",
    slug: "salad",
    name: "Salad",
    description:
      "Crisp shredded cabbage, carrots, cucumber, sweetcorn, and boiled egg dressed in creamy Nigerian coleslaw.",
    prepMinutes: 10,
    spiceLevel: 0,
    tags: ["vegetarian", "halal", "contains-egg", "contains-dairy"],
    optionGroups: ["Portion"],
    imageAlt: "Bowl of creamy Nigerian coleslaw salad with sweetcorn and egg",
  },
  {
    categorySlug: "sides",
    slug: "fruit-salad",
    name: "Fruit Salad",
    description:
      "Chilled medley of fresh pineapple, pawpaw, watermelon, apple, and banana cut daily for bright refreshment.",
    prepMinutes: 10,
    spiceLevel: 0,
    tags: ["vegan", "vegetarian", "halal"],
    optionGroups: ["Portion"],
    imageAlt: "Bowl of chilled diced tropical fruit salad",
  },

  // Drinks (7)
  {
    categorySlug: "drinks",
    slug: "zobo",
    name: "Zobo",
    description:
      "Chilled ruby hibiscus drink brewed with fresh pineapple, ginger, and cloves for a tangy spiced finish.",
    prepMinutes: 5,
    spiceLevel: 0,
    isFeatured: true,
    tags: ["vegan", "vegetarian", "halal"],
    optionGroups: ["Portion"],
    imageAlt: "Tall chilled glass of deep ruby Zobo hibiscus drink",
  },
  {
    categorySlug: "drinks",
    slug: "chapman",
    name: "Chapman",
    description:
      "Sparkling Nigerian citrus mocktail layered with grenadine, aromatic bitters, cucumber, and fresh lemon slices.",
    prepMinutes: 5,
    spiceLevel: 0,
    tags: ["vegan", "vegetarian", "halal"],
    optionGroups: ["Portion"],
    imageAlt: "Chilled glass of red Chapman mocktail garnished with cucumber and lemon",
  },
  {
    categorySlug: "drinks",
    slug: "fresh-juice",
    name: "Fresh Juice",
    description:
      "Cold-pressed seasonal fruit juice blended fresh to order with zero added sugar or artificial preservatives.",
    prepMinutes: 8,
    spiceLevel: 0,
    tags: ["vegan", "vegetarian", "halal"],
    optionGroups: ["Portion"],
    imageAlt: "Glass of bright chilled freshly pressed tropical fruit juice",
  },
  {
    categorySlug: "drinks",
    slug: "nkwu",
    name: "Nkwu",
    description:
      "Traditional chilled palm sap tapped fresh, naturally sweet and lightly effervescent. Strictly 18+ only.",
    prepMinutes: 5,
    spiceLevel: 0,
    tags: ["vegan", "vegetarian", "18+"],
    optionGroups: ["Portion"],
    imageAlt: "Calabash cup of milky chilled Nkwu palm wine",
  },
  {
    categorySlug: "drinks",
    slug: "palm-wine",
    name: "Palm Wine",
    description:
      "Naturally fermented palm sap served chilled in a bottle, mildly sweet with gentle fizz. Strictly 18+ only.",
    prepMinutes: 5,
    spiceLevel: 0,
    tags: ["vegan", "vegetarian", "18+"],
    optionGroups: ["Portion"],
    imageAlt: "Chilled bottle and glass of milky white palm wine",
  },
  {
    categorySlug: "drinks",
    slug: "kunu",
    name: "Kunu",
    description:
      "Smooth, chilled northern millet and ginger drink lightly spiced with cloves and sweet potatoes.",
    prepMinutes: 5,
    spiceLevel: 0,
    tags: ["vegan", "vegetarian", "halal"],
    optionGroups: ["Portion"],
    imageAlt: "Chilled glass of creamy spiced Kunu millet drink",
  },
  {
    categorySlug: "drinks",
    slug: "yoghurt",
    name: "Yoghurt",
    description:
      "Thick, creamy cultured milk drink lightly sweetened and served ice cold for a smooth palate cleanser.",
    prepMinutes: 5,
    spiceLevel: 0,
    tags: ["vegetarian", "halal", "contains-dairy"],
    optionGroups: ["Portion"],
    imageAlt: "Chilled bottle of creamy white drinking yoghurt",
  },

  // Desserts (3)
  {
    categorySlug: "desserts",
    slug: "ice-cream",
    name: "Ice Cream",
    description:
      "Velvety scoops of chilled vanilla, chocolate, or strawberry ice cream served cold in a cup.",
    prepMinutes: 5,
    spiceLevel: 0,
    tags: ["vegetarian", "halal", "contains-dairy"],
    optionGroups: ["Portion"],
    imageAlt: "Cup of smooth scooped vanilla and chocolate ice cream",
  },
  {
    categorySlug: "desserts",
    slug: "banana-cake",
    name: "Banana Cake",
    description:
      "Moist, tender loaf slice baked with ripe sweet bananas, warm vanilla, and a hint of nutmeg.",
    prepMinutes: 8,
    spiceLevel: 0,
    tags: ["vegetarian", "halal", "contains-gluten", "contains-egg", "contains-dairy"],
    optionGroups: ["Portion"],
    imageAlt: "Slice of golden moist banana cake on a plate",
  },
  {
    categorySlug: "desserts",
    slug: "cake",
    name: "Cake",
    description:
      "Light, fluffy sponge cake layered with smooth buttercream frosting, baked fresh for a sweet finish.",
    prepMinutes: 8,
    spiceLevel: 0,
    tags: ["vegetarian", "halal", "contains-gluten", "contains-egg", "contains-dairy"],
    optionGroups: ["Portion"],
    imageAlt: "Slice of layered sponge cake with smooth cream frosting",
  },
]
