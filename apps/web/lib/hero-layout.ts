/**
 * Fibonacci-spiral plate coordinates in scene percentages (13 x 8 aspect box).
 * Hero plate sits at the golden-section eye (62% across, 38% down);
 * subsequent plates arc outward with seeded rotations so SSR and client match.
 */

export type HeroPlate = {
  id: string
  slug: string
  name: string
  /** Horizontal center in scene % */
  x: number
  /** Vertical center in scene % */
  y: number
  /** Diameter in scene width % */
  size: number
  /** Seeded rotation in degrees */
  rotate: number
  /** Stagger delay in seconds */
  delay: number
  /** Only the hero plate is LCP priority */
  priority?: boolean
  /** Subtle idle float after intro settles */
  idle?: boolean
  /** Optional local image until topdown WebP cutouts are supplied */
  image?: string
}

export const HERO_PLATES_DESKTOP: HeroPlate[] = [
  {
    id: "plate-1",
    slug: "jollof-rice",
    name: "Jollof Rice",
    x: 62,
    y: 38,
    size: 32,
    rotate: -4,
    delay: 0.5,
    priority: true,
    idle: true,
    image: "/images/food.png",
  },
  {
    id: "plate-2",
    slug: "suya",
    name: "Suya",
    x: 34,
    y: 28,
    size: 21,
    rotate: 7,
    delay: 0.59,
    idle: true,
    image: "/images/menu-steak.jpg",
  },
  {
    id: "plate-3",
    slug: "pounded-yam",
    name: "Pounded Yam",
    x: 36,
    y: 66,
    size: 21,
    rotate: -6,
    delay: 0.68,
    image: "/images/food1.png",
  },
  {
    id: "plate-4",
    slug: "egusi",
    name: "Egusi",
    x: 64,
    y: 74,
    size: 17,
    rotate: 5,
    delay: 0.77,
    idle: true,
    image: "/images/food2.png",
  },
  {
    id: "plate-5",
    slug: "bole-roasted-plantain",
    name: "Bole (Roasted Plantain)",
    x: 84,
    y: 58,
    size: 16,
    rotate: -9,
    delay: 0.86,
    image: "/images/food3.png",
  },
  {
    id: "plate-6",
    slug: "moi-moi",
    name: "Moi Moi",
    x: 82,
    y: 22,
    size: 14,
    rotate: 8,
    delay: 0.95,
  },
  {
    id: "plate-7",
    slug: "puff-puff",
    name: "Puff Puff",
    x: 52,
    y: 14,
    size: 13,
    rotate: -5,
    delay: 1.04,
    idle: true,
  },
  {
    id: "plate-8",
    slug: "akara",
    name: "Akara",
    x: 18,
    y: 48,
    size: 13,
    rotate: 11,
    delay: 1.13,
  },
  {
    id: "plate-9",
    slug: "fried-rice",
    name: "Fried Rice",
    x: 19,
    y: 78,
    size: 12,
    rotate: -7,
    delay: 1.22,
    image: "/images/menu-chicken-escalope.jpg",
  },
  {
    id: "plate-10",
    slug: "zobo",
    name: "Zobo",
    x: 47,
    y: 84,
    size: 10,
    rotate: 3,
    delay: 1.31,
    image: "/images/menu-cocktail-red.jpg",
  },
  {
    id: "plate-11",
    slug: "chapman",
    name: "Chapman",
    x: 80,
    y: 82,
    size: 10,
    rotate: -4,
    delay: 1.4,
    image: "/images/menu-tequila-sunrise.jpg",
  },
  {
    id: "plate-12",
    slug: "small-chops",
    name: "Small Chops",
    x: 16,
    y: 18,
    size: 11,
    rotate: 9,
    delay: 1.49,
    image: "/images/menu-chicken-wings.jpg",
  },
  {
    id: "plate-13",
    slug: "fish-roll",
    name: "Fish Roll",
    x: 68,
    y: 13,
    size: 10,
    rotate: -8,
    delay: 1.58,
    image: "/images/menu-fish-fingers.jpg",
  },
]

export const HERO_PLATES_MOBILE: HeroPlate[] = HERO_PLATES_DESKTOP.slice(0, 7).map(
  (plate, index) => ({
    ...plate,
    size: index === 0 ? 36 : Math.min(26, plate.size + 4),
    delay: 0.35 + index * 0.055,
  })
)
