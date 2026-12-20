/**
 * Single source of truth for static brand info (name, address, phones,
 * socials, hours) and temporary home-page copy until menu data moves to the DB.
 */

import type { StaticImageData } from "next/image"

import imgExpDine from "@public/images/exp-dine.jpg"
import imgExpDrink from "@public/images/exp-drink.jpg"
import imgMenuBlackRussian from "@public/images/menu-black-russian.jpg"
import imgMenuChickenEscalope from "@public/images/menu-chicken-escalope.jpg"
import imgMenuChickenWings from "@public/images/menu-chicken-wings.jpg"
import imgMenuCocktailRed from "@public/images/menu-cocktail-red.jpg"
import imgMenuFishFingers from "@public/images/menu-fish-fingers.jpg"
import imgMenuMojito from "@public/images/menu-mojito.jpg"
import imgMenuPanFriedSteak from "@public/images/menu-pan-fried-steak.jpg"
import imgMenuSteak from "@public/images/menu-steak.jpg"
import imgMenuTequilaSunrise from "@public/images/menu-tequila-sunrise.jpg"

const brandName = process.env.NEXT_PUBLIC_BRAND_NAME?.trim() || "Nigerian Kitchen"

export const site = {
  name: brandName,
  tagline: "Fresh Nigerian Food, Delivered",
  strapline: "Authentic Dishes. Fast Ordering. Warm Hospitality.",
  location: "City Centre",
  address: {
    line1: "Street Address Line 1",
    line2: "District / Landmark",
    line3: "Plot / Number Placeholder",
    line4: "City, Nigeria",
  },
  mapsUrl: "https://maps.google.com",
  phones: ["0800 000 0000"],
  email: "hello@example.com",
  whatsapp: "2348000000000",
  social: {
    handle: "@restaurantbrand",
    instagram: "https://instagram.com",
    facebookName: brandName,
    facebook: "https://facebook.com",
    tiktok: "https://tiktok.com",
  },
  hours: [
    {
      label: "Kitchen",
      rows: [
        { days: "Mon", time: "11AM – 10PM" },
        { days: "Tue – Sun", time: "10AM – 10PM" },
      ],
    },
  ],
}

const whatsappLink = (message: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`

export const reserveUrl = whatsappLink(
  `Hello ${site.name}! I would like to reserve a table.`
)
export const chatUrl = whatsappLink(`Hello ${site.name}!`)

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Menu", href: "/menu" },
  { label: "About", href: "/#how-it-works" },
  { label: "Reserve", href: "/#visit" },
  { label: "Contact", href: "/#visit" },
]

export type ExperienceCard = {
  title: string
  description: string
  image: StaticImageData
  tone: "photo" | "cream"
  focus?: string
}

export const experiences: ExperienceCard[] = [
  {
    title: "Dine",
    description: "Nigerian classics, grilled specials, and freshly prepared sides.",
    image: imgExpDine,
    tone: "photo",
    focus: "50% 72%",
  },
  {
    title: "Drink",
    description: "Signature cocktails, fresh juices, and chilled refreshments.",
    image: imgExpDrink,
    tone: "cream",
  },
]

export type MenuItem = {
  name: string
  /** Whole Naira. Formatted at render time. */
  price: number
  category: "Kitchen" | "Bar"
  image: StaticImageData | null
}

export const menuHighlights: MenuItem[] = [
  { name: "Imported Steak", price: 47500, category: "Kitchen", image: imgMenuSteak },
  { name: "House Special Burger", price: 19000, category: "Kitchen", image: null },
  { name: "Fish Fingers", price: 8500, category: "Kitchen", image: imgMenuFishFingers },
  { name: "BBQ Wings", price: 12500, category: "Kitchen", image: imgMenuChickenWings },
  { name: "Jolly Rancher", price: 13000, category: "Bar", image: imgMenuCocktailRed },
  { name: "Pan-Fried Steak", price: 19000, category: "Kitchen", image: imgMenuPanFriedSteak },
  { name: "Mojito", price: 12000, category: "Bar", image: imgMenuMojito },
  { name: "Black Russian", price: 12000, category: "Bar", image: imgMenuBlackRussian },
  { name: "Chicken Escalope", price: 21000, category: "Kitchen", image: imgMenuChickenEscalope },
  { name: "Tequila Sunrise", price: 12000, category: "Bar", image: imgMenuTequilaSunrise },
]

export const formatNaira = (value: number) => `₦${value.toLocaleString("en-NG")}`

export const menuUrl = "#menu"

export const testimonials = [
  {
    quote:
      "Amazing food, beautiful ambience and top notch service. Truly a favourite spot.",
    name: "Tunde A.",
    note: "(Sample Review)",
  },
  {
    quote:
      "Great place to unwind with friends. The food, drinks and atmosphere are always on point.",
    name: "Ini E.",
    note: "(Sample Review)",
  },
  {
    quote:
      "Fresh dishes, generous portions and fast service every single time.",
    name: "Kemi R.",
    note: "(Sample Review)",
  },
  {
    quote:
      "We ordered for a family dinner and every single dish arrived hot and well packaged.",
    name: "Daniel O.",
    note: "(Sample Review)",
  },
]
